# Content Explorer for Etch 2.4.1-beta.1 validation

Baseline: flyingw.press 2.4.0, complete Site map: 385 public entries, 135 terms, 386 content links. Sanitized browser timing capture measured seven REST requests and 10.702 seconds for discovery, with approximately 99.81% of request time waiting for responses. A fresh-page repeat finished at approximately 11.1 seconds. No backfill responses were present.

Change: 200-record content and term chunks, 201-row lookahead, and batch-size-aware raw scan cache keys. The existing client assembles all chunks automatically, without map pagination.

- Existing WordPress suites passed: menu/hierarchy 23, connections 59, map options 13, security 37, settings transfer 18, statuses 28, status colors 24 assertions. Fewer per-response assertions reflect fewer internal batches.
- All 15 cache and 16 discovery performance assertions passed.
- Twelve new full-map batching assertions passed: exact boundaries, 400 complete records across two chunks, cross-chunk links and hierarchy, new tail records, stable empty tails, exact 200 terms and a 201st lookahead term.
- Both DOM/CSS map suites passed (66 assertions), as did syntax, updater smoke, whitespace, and ZIP integrity checks.
- All standard Plugin Check categories ran on the preview package: the existing GitHub-updater notice and nine database-query/performance warnings remain.
- Installed and verified 2.4.1-beta.1 on localhost:8881, retaining the full 414-entry, 85-term, 41-link map.
- Automatic approval review initially blocked live upload; the user subsequently explicitly approved replacing the flyingw.press plugin with the preview. WordPress confirmed successful installation and Etch displayed 2.4.1-beta.1.
- Live graph totals are unchanged: 385 public entries, 135 terms, 386 content links.
- The first post-upload run included an index rebuild and is excluded from the already-indexed baseline comparison.
- First isolated already-indexed run, measured from browser Resource Timing after clearing the resource buffer: site after=0 start 160411ms/end 164952ms (4541ms), terms after=0 start 160411ms/end 162038ms (1627ms), site after=151007 start 164954ms/end 168345ms (3391ms), site after=151329 start 168346ms/end 170022ms (1676ms). Critical path: 9611ms; four discovery requests versus seven in 2.4.0.
- This first comparison is approximately 10% faster than the 10.702-second baseline; it is a modest live improvement, not the much larger isolated plugin-execution gain. Server waiting remains dominant. Second isolated warm run: site after=0 start 219383ms/end 223320ms (3937ms), terms after=0 start 219383ms/end 220760ms (1377ms), site after=151007 start 223321ms/end 226542ms (3221ms), site after=151329 start 226544ms/end 228339ms (1794ms). Critical path: 8956ms, again four requests. The two warm preview runs were 9.0–9.6 seconds versus the 10.7–11.1-second baseline. No stronger hosting-versus-application attribution is claimed without a server profiler. Diagnostics were closed and the complete live map remained visible.

## Stable release checks

All 311 regression assertions passed after stable version promotion: 202 existing WordPress assertions, 12 batching, 15 cache, 16 discovery, and 66 map DOM/CSS assertions. Syntax, updater smoke, whitespace, package-root/version validation, and ZIP integrity passed. Plugin Check returned only the existing GitHub-updater notice and nine known database-query/performance warnings.
