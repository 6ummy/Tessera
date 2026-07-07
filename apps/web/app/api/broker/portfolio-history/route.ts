// GET /api/broker/portfolio-history — the signed-in user's real Alpaca PAPER
// account equity curve (for the "Alpaca · Live" line on the account chart).
// Gated on FEATURE_BROKER_CONNECT. Edge.

import { NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/lib/firebase/verify-token";
import { accountHistory, accountSummary, loadAlpacaKeys } from "@/lib/broker-mirror";

// Alpaca's intraday portfolio-history sometimes reports CASH-ONLY equity for
// the current day (positions unmarked → e.g. $27.7K on a $98.5K account,
// 2026-07-07) — the failure mode only ever UNDER-reports, so points below
// half of the live /v2/account equity are bogus by construction. /v2/account
// is the authoritative source (it's what the Total-value tile shows).
const SANITY_FLOOR = 0.5;

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (process.env.FEATURE_BROKER_CONNECT !== "true") {
    return NextResponse.json({ error: "broker connect disabled" }, { status: 403 });
  }
  const authz = req.headers.get("authorization") ?? "";
  const token = authz.toLowerCase().startsWith("bearer ") ? authz.slice(7).trim() : "";
  let uid: string;
  try {
    uid = (await verifyFirebaseToken(token)).uid;
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }
  const keys = await loadAlpacaKeys(uid);
  if (!keys) return NextResponse.json({ error: "no Alpaca account connected" }, { status: 400 });

  try {
    const [points, summary] = await Promise.all([
      accountHistory(keys),
      accountSummary(keys),
    ]);
    // The Alpaca curve should start when the user SYNCED, not from account
    // creation — drop pre-sync equity (by exact timestamp now that the points
    // are intraday) so the line reflects the mirrored period only.
    // Trim by exact timestamp; if connected_at can't be parsed (Postgres text
    // offset format), fall back to a date-string compare so we never silently
    // drop everything.
    const cStr = keys.connectedAt ?? "";
    const cMs = cStr ? Date.parse(cStr.replace(" ", "T")) : NaN;
    const cDate = cStr.slice(0, 10);
    const trimmed = cStr
      ? points.filter((p) => (Number.isFinite(cMs) ? p.t >= cMs : p.date >= cDate))
      : points;
    // Sanity: drop cash-only history points (see SANITY_FLOOR above), then
    // splice the live equity as the final point so the chart's "now" always
    // matches the Total-value tile, whatever the history endpoint claims.
    const live = summary.equity;
    let sane = trimmed;
    if (live > 0) {
      sane = trimmed.filter((p) => p.equity >= live * SANITY_FLOOR);
      if (sane.length < trimmed.length) {
        console.warn("broker_portfolio_history.dropped_bogus_points", {
          dropped: trimmed.length - sane.length, live,
        });
      }
      const now = Date.now();
      if (!sane.length || (sane[sane.length - 1].t ?? 0) < now) {
        sane = [...sane, { date: new Date(now).toISOString().slice(0, 10), t: now, equity: live }];
      }
    }
    return NextResponse.json({ points: sane });
  } catch (err) {
    console.error("broker_portfolio_history.failed", err);
    return NextResponse.json({ error: "could not load history" }, { status: 502 });
  }
}
