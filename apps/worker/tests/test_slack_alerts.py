"""Spend-alert threshold logic + Slack push behavior (no DB, httpx mocked)."""

from __future__ import annotations

from unittest.mock import MagicMock, patch

from tessera_worker.notify.slack import (
    SPEND_ALERT_THRESHOLDS_USD,
    post_spend_alert,
    thresholds_crossed,
)


class TestThresholdsCrossed:
    def test_no_crossing_below_first_threshold(self) -> None:
        assert thresholds_crossed(1.0, 4.99) == []

    def test_single_crossing(self) -> None:
        assert thresholds_crossed(4.9, 5.1) == [5.0]

    def test_exact_landing_on_threshold_fires(self) -> None:
        assert thresholds_crossed(4.9, 5.0) == [5.0]

    def test_starting_at_threshold_does_not_refire(self) -> None:
        # The call that crossed already alerted; the next call starts AT 5.0.
        assert thresholds_crossed(5.0, 5.2) == []

    def test_one_big_call_crosses_multiple(self) -> None:
        assert thresholds_crossed(4.0, 21.0) == [5.0, 10.0, 20.0]

    def test_zero_increment_never_fires(self) -> None:
        assert thresholds_crossed(7.0, 7.0) == []

    def test_default_thresholds_are_plan_s9(self) -> None:
        assert SPEND_ALERT_THRESHOLDS_USD == (5.0, 10.0, 20.0)


class TestPostSpendAlert:
    def test_blank_webhook_is_noop(self) -> None:
        with patch("tessera_worker.notify.slack.get_settings") as gs:
            gs.return_value = MagicMock(slack_webhook_url="")
            with patch("tessera_worker.notify.slack.httpx.post") as post:
                assert post_spend_alert(5.1, 5.0) is False
                post.assert_not_called()

    def test_posts_and_reports_success(self) -> None:
        with patch("tessera_worker.notify.slack.get_settings") as gs:
            gs.return_value = MagicMock(
                slack_webhook_url="https://hooks.slack.example/x",
                llm_max_daily_cost_usd=20.0,
            )
            with patch("tessera_worker.notify.slack.httpx.post") as post:
                post.return_value = MagicMock(status_code=200)
                assert post_spend_alert(5.1, 5.0) is True
                assert post.call_args.kwargs["json"]["text"].startswith(":moneybag:")

    def test_http_failure_returns_false_never_raises(self) -> None:
        import httpx

        with patch("tessera_worker.notify.slack.get_settings") as gs:
            gs.return_value = MagicMock(
                slack_webhook_url="https://hooks.slack.example/x",
                llm_max_daily_cost_usd=20.0,
            )
            with patch(
                "tessera_worker.notify.slack.httpx.post",
                side_effect=httpx.ConnectError("down"),
            ):
                assert post_spend_alert(5.1, 5.0) is False
