# Content Explorer for Etch 2.4.1-beta.1 validation

Baseline: flyingw.press 2.4.0, complete Site map: 385 public entries, 135 terms, 386 content links. Sanitized browser timing capture measured seven REST requests and 10.702 seconds for discovery, with approximately 99.81% of request time waiting for responses. A fresh-page repeat finished at approximately 11.1 seconds. No backfill responses were present.

Change: 200-record content and term chunks, 201-row lookahead, and batch-size-aware raw scan cache keys. The existing client assembles all chunks automatically, without map pagination.

- Existing WordPress suites passed: menu/hierarchy 23, connections 59, map options 13, security 37, settings transfer 18, statuses 28, status colors 24 assertions. Fewer per-response assertions reflect fewer internal batches.
- All 15 cache and 16 discovery performance assertions passed.
- Twelve new full-map batching assertions passed: exact boundaries, 400 complete records across two chunks, cross-chunk links and hierarchy, new tail records, stable empty tails, exact 200 terms and a 201st lookahead term.
- Both DOM/CSS map suites passed (66 assertions), as did syntax, updater smoke, whitespace, and ZIP integrity checks.
- All standard Plugin Check categories ran on the preview package: the existing GitHub-updater notice and nine database-query/performance warnings remain.
- Installed and verified 2.4.1-beta.1 on localhost:8881, retaining the full 414-entry, 85-term, 41-link map.
- Live upload was rejected by automatic approval review, which interpreted the earlier localhost:8881 installation instruction as limiting installation authorization. The preview was not uploaded or installed on flyingw.press. Explicit live-site installation approval is pending, so no after-change live timing is claimed.
