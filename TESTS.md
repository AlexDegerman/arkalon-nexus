# 🧪 Test Suite

Focused Vitest unit and integration suite (**159 tests across 18 suites**) covering `BigInt` number formatting and tier styling to `10^1000`, the shared stats contract, collection status and failure handling, hourly and daily snapshot views, the pulse feed, milestone detection, small-group privacy masking, registry integrity and background music state.

---

## ⚙️ Numbers, Formatting & Charts

The formatting and chart layers are tested in a Node environment to verify exact `BigInt` handling across the full range, tier ladder boundaries and SVG geometry. Server components are rendered with `renderToStaticMarkup`.

- **Formatting (`tests/format.test.ts`, 19 tests)**: Validates `parseBigInt` decimal stripping and 1001-digit precision, `formatExact` thousands grouping, `formatCount` grouped digits below `1M` vs. compact from `1M`, `formatCompact` one-decimal values under 100x a unit (`1.5K`, `12.3M`), dropped zero tenths (`2K`), whole values from 100x (`100K`, `999T`), the top `No` suffix at `10^30`, the scientific switch at `10^33` (`1.00e33`) and mantissa carry (`10^34 - 1` to `1.00e34`), `bigIntLog10` hex-slice precision at `10^1000`, `getAmountColor` on both ladders (`1000n` to `g-k1`, `10n` to `g-k1`, `2500n` to `g-b2`, `10^162` and `100M` to `g-tqgs`), and UTC `formatUtcClock` / `formatUtcShortDate` / `formatUtcMonthYear` labels.
- **Tier Ladders (`tests/tiers.test.ts`, 6 tests)**: Verifies `TIER_THRESHOLDS` and `COUNT_TIERS` are strictly descending, the count ladder spans `10` to `100M`, Labs class names are unique, every `COUNT_TIERS` class reuses a Labs class, and every tier class is defined in `app/globals.css` so no number silently renders plain.
- **Chart Geometry (`tests/chartScale.test.ts`, 9 tests)**: Tests `areaPaths` flat-series midlines, min/max inset mapping, full-width spacing, single-value `NaN` safety and closed area paths, and `barRects` tallest-bar height (`height - 2`), all-zero series, `slot * (1 - gap)` sizing with centering, and bottom anchoring.
- **Rendered Values (`tests/bigValue.test.tsx`, 7 tests)**: Renders `BigValue` to verify plain values below `10`, the count ladder for counts, the Labs ladder for `bigint` currencies, exact-value `title` only from `1M` to `10^33`, scientific notation without a title from `10^33`, raw `decimal` values without tiers, and the `h` suffix for `seconds`.

---

## 📡 Collection, Contract & Security

Collection and route tests mock the `pg` pool, `fetch`, environment variables and `Date.now` latency to verify every status path without touching a database or network.

- **Stats Contract (`tests/statsSchema.test.ts`, 13 tests)**: Validates `statsPayloadSchema` strict-object rejection of unknown keys, `schemaVersion: 1` only, known app slugs, non-negative integer player counts with nullable windows, decimal-string metrics (no letters, exponents or signs, `1200`-character limit), lowercase `snake_case` keys, `32`-character bucket keys, integer `activeSeconds`, ISO `trackedSince` dates and `generatedAt` timestamps.
- **Collector (`tests/collector.test.ts`, 16 tests)**: Tests `runCollection` `online` results with `app_status` upserts and hourly plus daily `stat_snapshots` inserts, the `x-internal-secret` header and `NEXUS_URL_<SLUG>` overrides, `degraded` at `3000 ms` with payloads still stored, `offline` `http_<status>` / `timeout` / `network` results that keep the last good payload, `invalid_payload` for bad JSON, schema failures and an app reporting under another slug, `oversize` by `content-length` and by body size over `256 KB`, per-app write failure isolation, the single-run lock returning `null` and its release after failures, and `recordMilestones` followed by `clearView` after each run.
- **Collect Route (`tests/collectRoute.test.ts`, 5 tests)**: Verifies `POST /api/internal/collect` returns `503` when the secret is not configured, `401` for missing or wrong secrets, `409` while a run is active, `200` with the run summary, and `500` when collection throws.
- **Internal Secret (`tests/secret.test.ts`, 5 tests)**: Tests `isValidInternalSecret` SHA-256 `timingSafeEqual` comparison for null, empty, wrong and different-length secrets without throwing, exact matches, and the thrown error when `INTERNAL_SERVICE_SECRET` is unset.
- **Environment (`tests/env.test.ts`, 4 tests)**: Validates `requireEnv` error messages, `DATABASE_SSL` disabled only by the exact string `'false'`, and `getAppInternalUrl` registry defaults vs. `NEXUS_URL_<SLUG>` overrides.

---

## 📊 Views, Pulse & Milestones

View builders are tested through `getOverview` and `getAppDetail` with a SQL-routed pool mock and fake timers, so staleness, day spans and the view memo are deterministic.

- **Page Views (`tests/queries.test.ts`, 16 tests)**: Validates empty overviews, offline cards without payloads, the `15`-minute stale flag, registry-ordered card metrics that skip missing keys, daily activity from consecutive day snapshots rounded to `0.1 h` and dated by the earlier day, skipped day gaps and negative changes, new-player activity for Network, ecosystem totals (unique players, collective hours, games live, days since `FIRST_LAUNCH_DATE`), the null hero without a portal payload, playtime split shares, the latest `last_checked_at`, `seconds` metrics converted to whole hours, `small` buckets for `1–2` players, average playtime only where enabled, complete definition entries, and ISO milestone dates.
- **Pulse Feed (`tests/pulse.test.ts`, 12 tests)**: Tests `buildPulse` changes between consecutive hourly snapshots only, the `24`-hour window, skipped zero and negative changes, `players` vs. metric sources, missing values, template `prefix` / `suffix` splitting, newest-first ordering across apps, the `20`-line cap, key and `HH:MM UTC` labels, exact changes beyond `Number.MAX_SAFE_INTEGER`, and apps without pulse lines.
- **Milestones (`tests/milestones.test.ts`, 13 tests)**: Verifies the `31`-rung `MILESTONE_LADDER` (`100`, `250`, `500`, then 1x, 2.5x and 5x each power of ten to `10^12`), `computeEcosystem` portal players and summed game playtime, inserts limited to crossed rungs, `backfilled` pre-tracking marking for a metric's first observation, `formatCount` labels (`2.5M`, `2,500`), floored ecosystem hours and decimal metrics, no queries below the first rung, and per-milestone error isolation.
- **View Memo (`tests/viewCache.test.ts`, 5 tests)**: Tests the `30`-second `readView` memo reusing loads per key, reloading after expiry, evicting failed loads so the next request retries, `clearView` after collection, and independent keys.

---

## 🔒 Privacy & Registry Integrity

Privacy and registry tests guard the rules that keep every number anonymous and every displayed value defined.

- **Small-Group Masking (`tests/privacy.test.tsx`, 6 tests)**: Validates `hiddenBucketKeys` hiding nothing without small buckets, hiding a single small bucket together with the smallest non-small bucket so it cannot be recovered by subtracting from the player total, no partner for two or more small buckets, zero-player buckets never used as partners, and `DistributionBars` markup showing `hidden` without ever exposing the masked counts.
- **Metric Registry (`tests/metrics.test.ts`, 8 tests)**: Verifies every card metric, pulse line and app-scoped milestone references a defined metric, `getMetricGroups` lists each metric once, `isSmallPlayerCount` masks only flagged player counts of `1` or `2`, distribution buckets and labels are consistent, every definition is non-empty, and the removed `omega_convergence_players` (which duplicated the T3 bucket) stays removed.
- **Tracking Start (`tests/tracking.test.ts`, 3 tests)**: Tests `isCountedSinceStart` for Network `ai_queries_total` and `nickname_rerolls_total` only, and `TRACKING_START` / `TRACKING_START_LABEL` consistency.

---

## 🎵 Background Music

Music logic is tested without a browser: `Math.random` is controlled and `localStorage` is replaced with an in-memory stub.

- **Track Rotation (`tests/musicQueue.test.ts`, 4 tests)**: Validates `drawTrack` never repeating the track that just finished, playing every track once per round, refilling from all tracks except the last one, and draining the queue by one per draw.
- **Music Settings (`tests/musicSettings.test.ts`, 8 tests)**: Tests default settings (on, `0.4`), stored settings, invalid JSON fallback, per-field type checks and `0–1` volume clamping, `updateMusicSettings` persistence and subscriber notifications, unsubscribing, in-memory updates when `setItem` throws, and server-render defaults.
