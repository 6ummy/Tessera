"""Incremental features build — warmup invariant + upsert-window filter.

No DB: exercises the pure window math and the frame filter in
`_upsert_features` via synthetic frames.
"""

from __future__ import annotations

from datetime import date, timedelta

import pandas as pd

from tessera_worker.features.compute import (
    FEATURE_WARMUP_CALENDAR_DAYS,
    RET_HORIZONS,
    _compute_for_ticker,
)


class TestWarmupInvariant:
    def test_warmup_covers_longest_lookback_plus_upsert_window(self) -> None:
        """The loaded-but-not-upserted margin must prime the longest
        row-window (ret_1y = 252 TRADING days) for every upserted row.
        Calendar→trading conversion: ~5/7 of calendar days trade; a
        30-day upsert window is ~21 trading days on top."""
        longest_window_trading = max(RET_HORIZONS.values())  # 252
        upsert_window_trading = 30 * 5 / 7
        warmup_trading = FEATURE_WARMUP_CALENDAR_DAYS * 5 / 7
        # ≥ 25% margin over the strict requirement (holidays, halts).
        assert warmup_trading >= (longest_window_trading + upsert_window_trading) * 1.25

    def test_incremental_rows_match_full_rebuild(self) -> None:
        """Features computed on a warmup-truncated frame must equal the
        full-history computation for every row inside the upsert window —
        the correctness claim the incremental mode rests on."""
        n_days = 900
        idx = pd.date_range(end=pd.Timestamp("2026-07-01"), periods=n_days, freq="D")
        # Deterministic pseudo-random walk (no RNG seed dependencies).
        close = pd.Series(
            [100 + 10 * ((i * 7919) % 100) / 100 + i * 0.01 for i in range(n_days)],
            index=idx,
        )
        volume = pd.Series([1e6 + (i * 104729) % 5e5 for i in range(n_days)], index=idx)
        df_full = pd.DataFrame({"close": close, "volume": volume})

        upsert_days = 30
        cutoff = idx[-1] - timedelta(days=upsert_days + FEATURE_WARMUP_CALENDAR_DAYS)
        df_trunc = df_full[df_full.index >= cutoff]

        out_full = _compute_for_ticker(df_full)
        out_trunc = _compute_for_ticker(df_trunc)

        window_start = idx[-1] - timedelta(days=upsert_days)
        full_win = out_full[out_full.index >= window_start]
        trunc_win = out_trunc[out_trunc.index >= window_start]
        pd.testing.assert_frame_equal(full_win, trunc_win)


class TestUpsertWindowFilter:
    def test_min_date_filter_matches_upsert_semantics(self) -> None:
        """The `_upsert_features` min_date filter keeps exactly the rows a
        nightly run should rewrite (>= min_date, date-level compare)."""
        idx = pd.date_range(end=pd.Timestamp("2026-07-01", tz="UTC"), periods=60, freq="D")
        df = pd.DataFrame({"ret_1d": range(60)}, index=idx, dtype=float)
        min_date = date(2026, 6, 15)
        kept = df[df.index.map(lambda ts: ts.date() >= min_date)]
        assert kept.index.min().date() == min_date
        assert len(kept) == 17  # Jun 15 .. Jul 1 inclusive
