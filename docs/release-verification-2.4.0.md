# Content Explorer for Etch 2.4.0-beta.2 validation

Scope: shared map interactions ported from Bricks 0.9.10, consistent button spacing, isolation guidance, and bounded raw inventory scan caches. Etch template resolution and saved-content indexing remain in place.

- 207 existing WordPress integration checks passed on an isolated WordPress 7.2-beta5 database.
- 15 new cache integration checks passed: warm scans, cursor stability, post/link/hierarchy/title/term edits, deletion, indexing freshness, and permission filtering after cache retrieval.
- 30 existing map DOM regression checks passed, including safe HTML titles and keyboard zoom.
- 36 new map DOM/CSS checks passed: Cmd/Ctrl isolation from buttons and hubs, keyboard isolation, restore/reset, selected entry and visible-member group scope, deduplication, selection priority over hover/search, visibility refresh, matching computed gaps, and stable centered isolation after wheel events and animation frames.
- PHP/JavaScript syntax, updater smoke checks, diff whitespace, and ZIP integrity passed.
- All standard Plugin Check categories ran against the installable package: one expected `plugin_updater_detected` error for the GitHub updater (this is not a WordPress.org package); nine remaining database-query/performance warnings. No new security errors.
- Preview package: `etch-content-hub-sort-2.4.0-beta.2.zip`.
- Installed 2.4.0-beta.2 on localhost:8881 through WordPress Upload Plugin; WordPress confirmed success and Etch displayed the correct installed version.
- Live smoke check confirmed group Cmd-click isolation, repeat-to-restore button states, usage instructions, consistent spacing, and the centered isolated view.

The cache stores raw inventory IDs/term rows, not permission-filtered responses. Permissions and connection details are evaluated per request. Cross-request reuse depends on the site's object-cache implementation; no persistent cache service is installed by this plugin.
