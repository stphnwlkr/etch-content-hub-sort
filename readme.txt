=== Content Explorer for Etch ===
Contributors: stephenwalker
Tags: etch, content hub, search, sort, pagination
Requires at least: 7.1
Tested up to: 7.2
Requires PHP: 8.3
Stable tag: 2.4.1-beta.1
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Browse, edit, and map WordPress content in a dedicated Etch panel.

== Description ==

The Content Explorer sidebar button opens a dedicated panel with List as its default view. List provides search, full-result sorting, pagination, hierarchy browsing, Quick edit, creation, and permission-aware edit actions. The Map accordion offers Site and Current item. Settings is a separate accordion, closed by default. The menu can be collapsed or resized up to 300px. Menu width, collapsed state, and List column visibility are saved per user in the current browser.

Quick edit and Connections share a column immediately after Title. Columns lets you show or hide ID, Slug, Status, Created, and Last Edited, with all enabled initially. Settings controls sorting, action placement, button styling, hierarchy styling, and status colors. Icons use Etch's native SVG renderer and follow custom Etch styling.

Item maps identify the content type, status, public path where available, incoming and outgoing links, shared resources, and reverse usage. Edit with Etch appears only for supported editable documents. Edit with WP opens the WordPress editor. View on site appears only for publicly viewable content. Selecting a Site graph entry offers View connections without changing the document open in Etch. Back to list preserves your list state.

The Site graph includes public content types, their entries, and their taxonomies. Nonpublic custom types and internal patterns, templates, template parts, and navigation resources remain accessible through List and item maps. The Site graph fits on opening. Search hides lines unrelated to matching items. Dynamic URLs, arbitrary runtime query output, third-party field relationships, and unsaved editor changes are not evaluated. Maps reflect saved content. Very large item maps show a notice when their 500 incoming-connection or 100 nested-resource limit is reached.

Taxonomy terms have a browse table with Name, Slug, Description, Count, and Parent where applicable. Search, sorting, and pagination work across all terms. A separate setting chooses the initial taxonomy sort column and direction. Hierarchical taxonomies can be browsed as a tree, and flat search results identify each child's parent. New term and Quick edit let you set the name, slug, description, and parent. Delete permanently removes a term after confirmation. WordPress moves its children up one level. Terms do not have WordPress drafts or Trash.

The Settings transfer tab exports all saved plugin settings to a JSON file and imports a complete export on another site. It includes general preferences, editor choices, sorting defaults, button appearance, hierarchy styling, and status colors. Import replaces the destination site's plugin settings after validating every setting, including color contrast. Export a backup first if needed, then choose the file, confirm replacement, and select Import settings. Reload the builder after importing. Only administrators who can manage site options can transfer settings. Content, credentials, site URLs, and update caches are not included.

The Status colors section has its own settings tab. Set background and text colors separately for Published, Draft, Scheduled, Pending Review, and Private, plus one shared pair for all third-party statuses. The existing colors are the defaults. Each group has a preview and a Use default colors action; click Save to apply changes. Text colors must meet 4.5:1 contrast. Saved colors apply to badges and the status picker.

The Hierarchy section can customize parent and child row backgrounds, text, left borders, carets, and border width. Existing colors remain until custom hierarchy styling is enabled. Row text must meet 4.5:1 contrast, and borders and carets must meet 3:1 contrast against their row backgrounds.

The browse table also has a New item button with Draft or Published status. For hierarchical content types, choose a parent while creating an item. Each existing item has Quick edit for changing its title, slug, date, status, and, for hierarchical types, its parent. If both title and slug were blank, entering a title suggests a slug; WordPress generates the saved slug unless the user edits that suggestion. Date and time use the site's timezone; WordPress schedules published items with future dates. Quick edit offers Published, Scheduled, Private, Pending Review, Draft, and registered custom workflow statuses permitted for the current user. It honors the WordPress quick_edit_statuses filter. The parent picker searches the full content type. WordPress permissions control which actions appear and which changes are accepted.

An Edit with WP button opens editable posts and pages in the WordPress editor in a new tab, including custom fields available there. Settings > Editors shows and controls the active shortcut choice per post type in List and Map. WordPress editor links for taxonomy terms in List follow the Table preference.

Hierarchical content types, such as Pages, open in a parent and child view. Expand a parent to load its children, or use the Open all / Close all control for every branch on the current page. Large branches have a Load more children control. Sorting applies within each level, while the main pagination counts top-level items. The Hierarchy button switches between the tree and flat list. Hierarchy controls appear only in the browse table. Search results appear as a flat list so matches at every depth remain visible; child results name their parent.

Etch must be installed and active. The plugin uses Etch's current builder interface, so a future Etch update may require a compatibility update. Version 2.0 was checked with Etch 1.8.3 on the local test site and with isolated WordPress integration tests. See README.md for map scope and compatibility details.

Only users with appropriate WordPress capabilities can list, manage, or move items to Trash. The Trash action asks for confirmation and moves eligible items to the standard WordPress Trash.

== Installation ==

1. Install and activate Etch.
2. Upload the etch-content-hub-sort ZIP in Plugins > Add New > Upload Plugin, then activate it.
3. Open the Etch builder, then use the Content Explorer button in the left sidebar. List opens by default. Expand Map or Settings for other views and options.

Starting with version 1.7.6, WordPress checks this plugin's public GitHub Releases for updates. New versions appear on the Plugins screen and can be installed there or through WordPress automatic updates. Each release must include the installable, versioned plugin ZIP. Version 1.7.5 and older must be upgraded to 1.7.6 manually once to enable these update checks.

== Frequently Asked Questions ==

= Can I edit an item's content in the browse table? =

Quick edit changes title, slug, date, status, and parent. Use Edit with Etch to edit supported content in Etch, or Edit with WP to reach the WordPress editor and custom fields. Etch's original Content Hub remains available separately.

= What happens when I select Trash? =

The item moves to WordPress Trash after confirmation, subject to the user's delete permission. It can be restored through WordPress while it remains in Trash.

= Can I restore a deleted taxonomy term? =

No. WordPress has no Trash for terms. The Delete button asks for confirmation before permanently removing a term. Child terms move to the deleted term's parent.

== Changelog ==

= 2.4.1-beta.1 =
* Load up to 200 content records or terms per discovery request, while assembling the complete Site map.
* Read one lookahead record to detect completion without an empty follow-up request at exact batch boundaries.
* Keep cursor caches separate by batch size and preserve cross-batch links, hierarchy, and permission filtering.

= 2.4.0 =

* Ignore revision creation, updates, and deletion when deciding whether to restart site discovery. Real destination changes still trigger a rebuild.
* Avoid rewriting unchanged connection indexes, prime batch metadata together, reuse indexed template assignments, and combine bounded discovery batches to reduce request overhead.
* Cmd/Ctrl-click a Site map group button or hub to isolate it; repeat on the same group to restore all groups. Isolation recenters and fits the visible group, with no layout drift.
* Keep selected-item connections active while hovering, and hide unrelated connections.
* Gather and deduplicate connections involving a selected group’s visible members.
* Refresh selected connections when display switches or group visibility change; selection takes precedence over search until cleared.
* Use matching 8px row and column gaps for group buttons and display toggles, with isolation instructions in the Site summary and tooltips.
* Cache bounded content, taxonomy, and indexing inventory scans with automatic freshness checks; apply permissions and connection details on every request.

= 2.3.0 =
* Reduce map filter button column spacing to 8px and add an 8px row gap.
* Add explicit Parent and Children groups to Current item maps for hierarchical content.
* Index classic menu destinations and navigation-link blocks that store a post ID without a URL.
* Follow saved menu links through nested Etch components, navigation posts, and supported templates in both connection directions.
* Include inherited navigation links between public pages in the Site map.
* Refresh menu indexes when menu destinations change and migrate existing indexes automatically.

= 2.2.2 =
* Support safe inline HTML titles in the main List table and Site map connection lists, including title creation and Quick edit.
* Decode numeric and named HTML entities in map titles and taxonomy labels.
* Sort Site map connection lists by title A–Z by default, with Z–A, creation date, and author sorting options.
* Alphabetize Content and Taxonomies separately in the content-type picker, with A–Z, Z–A, and WordPress order options remembered per user in the current browser.

= 2.2.1 =
- Show sidebar tooltips only when the menu is collapsed.
- Normalize wheel and trackpad zoom by scroll distance, with a smaller maximum change per animation frame.
- Make the map focusable with + / - shortcuts and retain native keyboard-operable zoom buttons.
- Add Reset view to clear selection, search and filters, restore display defaults and opening node positions, and fit the full map.
- Increase map labels and details text; give map controls and related-item actions visible button styling.


= 2.2.0 =
* Show saved ACF and Meta Box post relationships in Current item maps, including reverse connections and field names.
* Require WordPress 7.1 and PHP 8.3.

= 2.1.2 =
* Prevent SureRank's logo and SEO status indicator from replacing the Content Explorer icon during Etch startup.

= 2.1.1 =
* Identify Content Explorer shortcuts reliably when multiple extensions add Etch sidebar buttons together.

= 2.1.0 =

* Choose Etch, WordPress, or both per post type under Settings > Editors. List and Map use those preferences, and shared patterns, components, and templates keep both editors.
* Add a browser-local text size control from 100% to 200%.
* Show Settings in a floating panel and keep sidebar icons available when the menu collapses, with tooltips on hover and keyboard focus.
* Batch Site map taxonomy lookups and load posts and terms in parallel.
* Keep the Site map’s current item marker steady and prevent nodes passing under the pointer from dimming the whole graph.

= 2.0.1 =

* Keep large item-map connection groups compact with five-card paging, independent search, and full relationship totals.
* Place shared resources directly beneath the mapped item so it stays visible alongside its connections.
* Add View connections to selected item-map cards, opening their maps without changing the document active in Etch.
* Add Previous item navigation and preserve each group's search and paging position when returning.
* Distinguish the selected map item from the current editor item in the map legend.

= 2.0.0 =

* Rename the plugin to Content Explorer for Etch, with a compass shortcut in the upper Etch sidebar. Keep the existing plugin folder, settings, and update identity.
* Replace the Content Hub overlay with a dedicated panel. List always opens first; Map and Settings use locally bundled Web Awesome accordions.
* Add a collapsible, resizable left menu with a 300px maximum. Remember menu layout and column choices per user in the current browser.
* Add Current item and Site maps adapted from Delta, including links, shared resources, template assignments, reverse usage, taxonomy relationships, and permission-aware details.
* Add graph search, filters, display controls, dragging, zoom, and Fit. Fit the Site graph on opening and hide unrelated connection lines during search.
* Open a selected Site entry's connections without changing the document being edited. Keep a separate Current item connections shortcut and Back to list navigation.
* Show content type, path, status, and available Edit with Etch, Edit with WP, and View on site actions throughout maps. Exclude inaccessible items and unsupported editor actions.
* Put Quick edit and Connections in a dedicated column after Title. Add visibility controls for ID, Slug, Status, Created, and Last Edited, all enabled initially.
* Keep pagination visible while the List table scrolls. Preserve search, sorting, hierarchy, creation, quick editing, taxonomy tools, status colors, and settings transfer.
* Match Etch's sidebar styling, active states, and click-to-close behavior. Add an option to hide the native Content Hub shortcut.
* Bundle open-licensed UI icons and complete third-party notices. Show a limit notice for large item maps and migrate the saved-content index automatically.
* Changed: the old Etch-table/default-view and hide-plugin-shortcut choices no longer control the panel. List is always the default and the plugin shortcuts remain available. Older settings exports still import; browser-local layout choices are not transferred.

= 1.7.18 =

* Add a Settings transfer tab to export all saved plugin settings and import them on another site.
* Validate the complete import before changing settings, including color contrast, supported values, and administrator permissions.
* Show the installed plugin version in a pill centered at the bottom of the settings sidebar.

= 1.7.15 =

* Use WordPress display labels for post statuses, including translated and customized labels.
* Expand Quick edit to Scheduled, Private, Pending Review, and registered third-party statuses, honoring WordPress's quick_edit_statuses filter and publishing permissions.
* Keep scheduled, pending, private, and custom-status items visible in the table while respecting private-content access, and let WordPress handle scheduling.
* Add colored badges and a grouped status picker, with purple for third-party statuses.
* Add a separate Status colors settings tab with background and text controls for each WordPress status and one shared third-party group. Preserve existing colors as defaults, with previews, resets, and 4.5:1 contrast validation.

= 1.7.9 =

* Add a default-on Edit in WordPress button with the outline Dashicons WordPress icon beside the Etch editor action, with links for editable taxonomy terms too.
* Add a Table setting to show or hide the button and an individual button appearance setting.

= 1.7.8 =

* Align hierarchy color labels and pickers, and show each selected color value.
* Turn on custom hierarchy styling when a color or border width is changed.
* Identify colors that miss the contrast requirement, while keeping Save available to explain and focus the issue.

= 1.7.7 =

* Place Initial taxonomy sorting in the Table settings group, beside post sorting.

= 1.7.6 =

* Add native WordPress update notices and installation from published GitHub Releases.
* Show GitHub release notes in the WordPress plugin details dialog.

= 1.7.5 =

* Suggest a slug when Quick edit begins with a blank title and slug, and let WordPress generate the saved slug from the new title.

= 1.7.4 =

* Add title, slug, and site-local date to post Quick edit.

= 1.7.3 =

* Keep the selected Etch table or Browse all view across content types and taxonomies for the current builder session. Use the saved default after a reload.

= 1.7.2 =

* Load the selected taxonomy directly in Browse all while Etch prepares its original table.
* Show the selected taxonomy in the loading message and clear the previous taxonomy immediately when switching.

= 1.7.1 =

* Keep dialog headers and Create/Cancel buttons visible while item and term fields scroll; tighten dialog spacing.

= 1.7.0 =

* Create, quick edit, assign parents, and delete taxonomy terms from the browse table.
* Add separate initial sort column and direction settings for taxonomies.
* Validate taxonomy permissions and reject parent cycles before saving.

= 1.6.0 =

* Extend the browse table to visible taxonomies with full-result search, sorting, and pagination.
* Add hierarchy browsing for hierarchical taxonomy terms and identify parents in flat results.
* Keep term editing in Etch's original table until browse table controls are added.

= 1.5.4 =

* Sort complete, single-page result sets in the browser without another posts request.
* Keep server-side sorting for paginated and in-flight results.

= 1.5.3 =

* Show button appearance choices in compact expandable rows.
* Display color pickers only when custom colors are enabled for a button.

= 1.5.2 =

* Keep the button appearance preview within its panel so long icon-and-text labels cannot cover Save.

= 1.5.1 =

* Group Content Hub toolbar controls and widen the search field.
* Arrange settings in compact groups and keep the Enable switch visible.
* Let administrators hide the left settings shortcut while search and sorting is active.
* Use the supplied tree and list icons for Hierarchy and Open all / Close all.

= 1.5.0 =

* Match the browse table's button dimensions and native action icons to Etch's controls.
* Add a separate Hierarchy settings section for parent and child indicators.

= 1.4.3 =

* Match the browse table's button size, spacing, borders, and icon placement to Etch's controls.
* Use Etch's native Trash and Open icons when its table provides them.

= 1.4.2 =

* Add a default Content Hub view setting: Etch table or Search and Sort.
* Use the same Hub icon in the left settings rail and the Browse all switch button.
* Center the settings rail icon and restore the Content Hub after closing settings opened from there.

= 1.4.1 =

* Keep sortable column labels and arrows outside button appearance settings.
* Use Etch's Open and logo icons where available, and the supplied Quick edit icon.
* Use Etch's button colors until custom colors are explicitly enabled.
* Align the settings bar icon and refine the settings panel using Etch Toolkit's layout and tokens.

= 1.4.0 =

* Move settings into a dedicated panel opened from Etch's left settings bar or the browse table.
* Add individual button color and label style options, with icon only as the default.
* Arrange browse table controls in compact button groups.

= 1.3.0 =

* Add initial sort column and direction settings.
* Add active sort heading background and text colors with a 4.5:1 contrast check.

= 1.2.2 =

* Refresh Etch's post list only when switching to its table after a create, Quick edit, or Trash action, avoiding an extra full-list request after every change.

= 1.2.1 =

* Refresh Etch's own post list after New item or Quick edit, and show an updating state when switching to the Etch table before that refresh completes.

= 1.2.0 =

* Add New item with Draft or Publish status and an optional parent for hierarchical post types.
* Add Quick edit for status and parent assignments on existing items.

= 1.1.0 =

* Add an expandable hierarchy view for Pages and hierarchical custom post types, with paginated roots and children.
* Keep search across every level by showing search results as a flat list.
* Add an Actions placement choice with Open first and Trash last.
* Place the hierarchy caret before each parent ID and distinguish parent and child rows with subtle color and a left border.
* Add a single Open all / Close all control for the current page of a hierarchy, and hide hierarchy controls in Etch's original table.
* Identify child items and their parents in flat lists and search results.

= 1.0.2 =

* Add a split Actions layout with Open after Title and Trash last.
* Stack settings vertically in the Hub search and sort panel.

= 1.0.1 =

* Add an Actions-column placement setting and improve the settings-tab label layout.

= 1.0.0 =

* Initial distribution release with Content Hub search, sorting, pagination, setting, and Trash action.
