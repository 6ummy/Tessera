/**
 * /api/prices/[ticker]?range=20y — proxies long-horizon close price
 * series from the Cloud Run worker.
 *
 * Returns a downsampled timeseries (~250 points). Used by the expandable
 * position card to render a 20-year price line.
 *
 * Edge runtime, 5-minute CDN cache — daily OHLCV updates after the
 * 21:30 UTC cron, so we can be generous here.
 */

import { NextResponse } from "next/server";
import { buildWorkerAuthHeader, workerBaseUrl } from "@/lib/gcp-auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const ALLOWED_RANGES = new Set(["1y", "5y", "10y", "20y", "max"]);

export async function GET(
  req: Request,
  { params }: { params: { ticker: string } },
) {
  const { ticker } = params;
  // Allow dash for crypto pairs (SOL-USD). Worker normalizes dash→slash
  // for the universe lookup since slashes can't appear in path segments.
  if (!/^[A-Z./\-]{1,12}$/i.test(ticker)) {
    return NextResponse.json(
      { ok: false, error: `invalid ticker: ${ticker}` },
      { status: 400 },
    );
  }

  const url = new URL(req.url);
  const requested = (url.searchParams.get("range") || "20y").toLowerCase();
  const range = ALLOWED_RANGES.has(requested) ? requested : "20y";

  const base = workerBaseUrl();
  if (!base) {
    return NextResponse.json(
      { ok: false, error: "WORKER_WEBHOOK_URL not configured", ticker, points: [] },
      { status: 503 },
    );
  }

  const target = `${base}/api/prices/${encodeURIComponent(ticker.toUpperCase())}?range=${range}`;
  const authHeader = await buildWorkerAuthHeader(base);

  try {
    const upstream = await fetch(target, {
      headers: { ...authHeader },
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 3600 },
    });
    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "");
      return NextResponse.json(
        { ok: false, status: upstream.status, body: text, ticker, points: [] },
        { status: upstream.status === 404 ? 404 : 502 },
      );
    }
    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: "worker_unreachable",
        detail: err instanceof Error ? err.message : String(err),
        ticker,
        points: [],
      },
      { status: 502 },
    );
  }
}
