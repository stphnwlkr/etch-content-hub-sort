## Content Explorer for Etch 2.4.0

- Ignore revision creation, updates, and deletion when deciding whether to restart site discovery. Real destination changes still trigger a rebuild.
- Avoid rewriting unchanged connection indexes, prime batch metadata together, reuse indexed template assignments, and combine bounded discovery batches to reduce request overhead.
- Cmd/Ctrl-click a Site map group button or hub to isolate it; repeat on the same group to restore all groups. Isolation recenters and fits the visible group, with no layout drift.
- Keep selected-item connections active while hovering, and hide unrelated connections.
- Gather and deduplicate connections involving a selected group’s visible members.
- Refresh selected connections when display switches or group visibility change; selection takes precedence over search until cleared.
- Use matching 8px row and column gaps for group buttons and display toggles, with isolation instructions in the Site summary and tooltips.
- Cache bounded content, taxonomy, and indexing inventory scans with automatic freshness checks; apply permissions and connection details on every request.

Validated on localhost:8881, with isolated WordPress integration, map interaction, discovery performance, and permission regression checks.
