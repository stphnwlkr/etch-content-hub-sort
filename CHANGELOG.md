# Changelog

## 2.4.1-beta.1

- Load up to 200 content records or terms per discovery request, while assembling the complete Site map.
- Read one lookahead record to detect completion without an empty follow-up request at exact batch boundaries.
- Keep cursor caches separate by batch size and preserve cross-batch links, hierarchy, and permission filtering.

## 2.4.0

- Ignore revision creation, updates, and deletion when deciding whether to restart site discovery. Real destination changes still trigger a rebuild.
- Avoid rewriting unchanged connection indexes, prime batch metadata together, reuse indexed template assignments, and combine bounded discovery batches to reduce request overhead.
- Cmd/Ctrl-click a Site map group button or hub to isolate it; repeat on the same group to restore all groups. Isolation recenters and fits the visible group, with no layout drift.
- Keep selected-item connections active while hovering, and hide unrelated connections.
- Gather and deduplicate connections involving a selected group’s visible members.
- Refresh selected connections when display switches or group visibility change; selection takes precedence over search until cleared.
- Use matching 8px row and column gaps for group buttons and display toggles, with isolation instructions in the Site summary and tooltips.
- Cache bounded content, taxonomy, and indexing inventory scans with automatic freshness checks; apply permissions and connection details on every request.

## 2.3.0

- Reduce map filter button column spacing to 8px and add an 8px row gap.

- Add explicit Parent and Children groups to Current item maps for hierarchical content.
- Index classic menu destinations and navigation-link blocks that store a post ID without a URL.
- Follow saved menu links through nested Etch components, navigation posts, and supported templates in both connection directions.
- Include inherited navigation links between public pages in the Site map.
- Refresh menu indexes when menu destinations change and migrate existing indexes automatically.

## 2.2.2

- Support safe inline HTML titles in the main List table and Site map connection lists, including title creation and Quick edit.
- Decode numeric and named HTML entities in map titles and taxonomy labels.
- Sort Site map connection lists by title A–Z by default, with Z–A, creation date, and author sorting options.
- Alphabetize Content and Taxonomies separately in the content-type picker, with A–Z, Z–A, and WordPress order options remembered per user in the current browser.

## 2.2.1

- Show sidebar tooltips only when the menu is collapsed.
- Normalize wheel and trackpad zoom by scroll distance, with a smaller maximum change per animation frame.
- Make the map focusable with + / - shortcuts and retain native keyboard-operable zoom buttons.
- Add Reset view to clear selection, search and filters, restore display defaults and opening node positions, and fit the full map.
- Increase map labels and details text; give map controls and related-item actions visible button styling.

## 2.2.0

- Show related posts in both directions in the Current item map, with field and relationship labels. Supports ACF Relationship and Post Object fields, Meta Box Post fields, and MB Relationships.
- Raise the minimum requirements to WordPress 7.1 and PHP 8.3.

## 2.1.2

- Keep the Content Explorer icon separate from the SureRank logo and SEO status indicator when Etch loads both shortcuts together.

## 2.1.1

- Keep Content Explorer and Current item shortcuts attached to their own buttons when several Etch extensions render controls together.

## 2.1.0

- Add per-post-type editor choices for List and maps. Saved patterns, Etch components, templates, and template parts keep both editor shortcuts where available.
- Include editor preferences in settings transfer and keep older exports compatible.
- Open Settings in a floating panel beside the navigation. Keep sidebar icons available when collapsed and show tooltips on hover or keyboard focus.
- Add a browser-local text size control from 100% to 200%.
- Batch Site map taxonomy lookups, load posts and terms in parallel, and keep graph highlighting steady during pointer movement.

## 2.0.1

- Keep large item-map connection groups compact with five-card paging, independent search, and full relationship totals.
- Place shared resources directly beneath the mapped item so it stays visible alongside its connections.
- Add View connections to selected item-map cards, opening their maps without changing the document active in Etch.
- Add Previous item navigation and preserve each group's search and paging position when returning.
- Distinguish the selected map item from the current editor item in the map legend.

## 2.0.0

- Rename the plugin to Content Explorer for Etch, with a compass shortcut in the upper Etch sidebar. Keep the existing plugin folder, settings, and update identity.
- Replace the Content Hub overlay with a dedicated panel. List always opens first; Map and Settings use locally bundled Web Awesome accordions.
- Add a collapsible, resizable left menu with a 300px maximum. Remember menu layout and column choices per user in the current browser.
- Add Current item and Site maps adapted from Delta, including links, shared resources, template assignments, reverse usage, taxonomy relationships, and permission-aware details.
- Add graph search, filters, display controls, dragging, zoom, and Fit. Fit the Site graph on opening and hide unrelated connection lines during search.
- Open a selected Site entry's connections without changing the document being edited. Keep a separate Current item connections shortcut and Back to list navigation.
- Show content type, path, status, and available Edit with Etch, Edit with WP, and View on site actions throughout maps. Exclude inaccessible items and unsupported editor actions.
- Put Quick edit and Connections in a dedicated column after Title. Add visibility controls for ID, Slug, Status, Created, and Last Edited, all enabled initially.
- Keep pagination visible while the List table scrolls. Preserve search, sorting, hierarchy, creation, quick editing, taxonomy tools, status colors, and settings transfer.
- Match Etch's sidebar styling, active states, and click-to-close behavior. Add an option to hide the native Content Hub shortcut.
- Bundle open-licensed UI icons and complete third-party notices. Show a limit notice for large item maps and migrate the saved-content index automatically.
- Changed: the old Etch-table/default-view and hide-plugin-shortcut choices no longer control the panel. List is always the default and the plugin shortcuts remain available. Older settings exports still import; browser-local layout choices are not transferred.

