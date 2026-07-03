"""Slack spend alerts — pushed from the worker at budget-threshold crossings.

Why push, not poll: the original $5/$10/$20 spend alerts were Grafana alert
rules evaluating a SQL query against Neon every minute, 24/7. Neon bills
compute by awake-time and autosuspends after 5 idle minutes — a 1-minute
poller means the database never sleeps, so the alerts alone dominated the
Neon bill. The worker already computes today's spend on every LLM call
(`check_daily_budget`), so it can detect a threshold crossing at write time
and push to Slack directly: zero extra polling, and the alert fires seconds
after the spend happens instead of up to a minute later.

Best-effort by design: an alert failure logs loudly but never fails the LLM
call that triggered it.
"""

from __future__ import annotations

import httpx

from tessera_worker.config import get_settings
from tessera_worker.logging import get_logger

log = get_logger(__name__)

# Plan §9 thresholds (USD/day, global namespace): info / warning / page.
SPEND_ALERT_THRESHOLDS_USD: tuple[float, ...] = (5.0, 10.0, 20.0)


def thresholds_crossed(
    spent_before: float,
    spent_after: float,
    thresholds: tuple[float, ...] = SPEND_ALERT_THRESHOLDS_USD,
) -> list[float]:
    """Thresholds strictly crossed by this spend increment.

    A threshold fires exactly once per day: only the call whose increment
    moves the running total from below to at-or-above it reports a crossing.
    """
    return [t for t in thresholds if spent_before < t <= spent_after]


def post_spend_alert(spent_usd: float, threshold_usd: float) -> bool:
    """Post one threshold-crossing alert to the Slack webhook.

    Returns True when Slack accepted the message. Blank webhook → no-op
    (False). Failures log loudly (never silent) but do not raise — the
    triggering LLM call must not fail because Slack is down.
    """
    webhook = get_settings().slack_webhook_url
    if not webhook:
        return False
    text = (
        f":moneybag: LLM spend today crossed ${threshold_usd:.0f} "
        f"(now ${spent_usd:.2f}). Daily cap pauses at "
        f"${get_settings().llm_max_daily_cost_usd:.0f}."
    )
    try:
        r = httpx.post(webhook, json={"text": text}, timeout=5.0)
        if r.status_code >= 300:
            log.error("slack.spend_alert_failed", status=r.status_code, body=r.text[:200])
            return False
        log.info("slack.spend_alert_sent", threshold=threshold_usd, spent=round(spent_usd, 4))
        return True
    except httpx.HTTPError as err:
        log.error("slack.spend_alert_failed", error=str(err))
        return False


def maybe_alert_spend(session: object, cost_usd: float) -> None:
    """Check whether this call's cost crossed a spend threshold and push.

    Called right after `log_llm_call` inserts the row, in the same session,
    so the SUM includes the new row. `spent_before` is derived by
    subtraction — no second query, no race at our call volume.
    """
    if cost_usd <= 0 or not get_settings().slack_webhook_url:
        return
    try:
        from sqlalchemy import text as sql_text

        row = session.execute(  # type: ignore[attr-defined]
            sql_text("""
                SELECT COALESCE(SUM(cost_usd), 0) AS spent
                FROM llm_call_log
                WHERE ts >= CURRENT_DATE
                  AND cost_namespace IS NULL
            """),
        ).mappings().first()
        spent_after = float(row["spent"] if row else 0.0)
    except Exception as err:  # noqa: BLE001 — alerting must never fail the call
        log.error("slack.spend_sum_failed", error=str(err))
        return
    for t in thresholds_crossed(spent_after - cost_usd, spent_after):
        post_spend_alert(spent_after, t)
