<?php
/** Run only from an explicitly isolated WordPress integration bootstrap. */
if ( ! defined( 'ABSPATH' ) || '1' !== getenv( 'ETCH_HUB_ISOLATED_TEST' ) ) { throw new RuntimeException( 'An isolated WordPress bootstrap is required.' ); }
$posts = array(); $terms = array(); $users = array();
$original_user = get_current_user_id();
$assert = static function ( bool $ok, string $message ): void {
 if ( ! $ok ) { throw new RuntimeException( $message ); }
 echo "PASS: $message\n";
};
$site = static function ( int $after ): array { $r = new WP_REST_Request( 'GET' ); $r->set_param( 'after', $after ); for ( $i = 0; $i < 100; ++$i ) { $data = Etch_Hub_Connections::site( $r )->get_data(); if ( empty( $data['indexing'] ) ) { return $data; } } throw new RuntimeException( 'Indexing did not finish.' ); };
$taxonomy = static function ( int $after ): array { $r = new WP_REST_Request( 'GET' ); $r->set_param( 'after', $after ); return Etch_Hub_Connections::graph_terms( $r )->get_data(); };
$after_post = -1; $after_term = -1; $index_cursor = -1;
$scans = array( 'site' => 0, 'terms' => 0, 'index' => 0 );
$observe = static function ( string $sql ) use ( &$scans, &$after_post, &$after_term, &$index_cursor ): string {
 if ( str_contains( $sql, "WHERE ID > $after_post " ) && str_contains( $sql, "post_status NOT IN ('trash','auto-draft','inherit')" ) ) { ++$scans['site']; }
 if ( str_contains( $sql, "WHERE term_taxonomy_id > $after_term " ) ) { ++$scans['terms']; }
 if ( str_contains( $sql, "WHERE ID > $index_cursor " ) && str_contains( $sql, 'LIMIT 50' ) ) { ++$scans['index']; }
 return $sql;
};
try {
 $a = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Cache A' ) ); $posts[] = $a;
 $b = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Cache B' ) ); $posts[] = $b;
 for ( $i = 0; $i < 100; ++$i ) { if ( empty( $site( 0 )['indexing'] ) ) { break; } }
 $after_post = $a - 1; add_filter( 'query', $observe );
 $first = $site( $after_post ); $second = $site( $after_post );
 $assert( 1 === $scans['site'], 'Repeated site inventory requests reuse the bounded ID scan' );
 $assert( array_column( $first['nodes'], 'id' ) === array_column( $second['nodes'], 'id' ), 'Warm cache preserves cursor results' );
 $c = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Cache C' ) ); $posts[] = $c;
 $next = $site( $after_post );
 $assert( 2 === $scans['site'] && in_array( $c, array_column( $next['nodes'], 'id' ), true ), 'New posts invalidate the inventory cache' );
 wp_update_post( array( 'ID' => $c, 'post_content' => '<a href="' . get_permalink( $a ) . '">A</a>' ) );
 $next = $site( $after_post );
 $assert( (bool) array_filter( $next['edges'], static fn( $e ) => 'link' === $e['kind'] && $e['from'] === $c && $e['to'] === $a ), 'Saved link edits refresh edges after a cached scan' );
 wp_update_post( array( 'ID' => $c, 'post_content' => '' ) ); $next = $site( $after_post );
 $assert( ! array_filter( $next['edges'], static fn( $e ) => 'link' === $e['kind'] && $e['from'] === $c && $e['to'] === $a ), 'Removing a link clears cached-map connections' );
 wp_update_post( array( 'ID' => $c, 'post_parent' => $a, 'post_title' => 'Updated cache C' ) ); $next = $site( $after_post ); $nodes = array_column( $next['nodes'], null, 'id' );
 $assert( $nodes[ $c ]['parent'] === $a && 'Updated cache C' === $nodes[ $c ]['title'], 'Hierarchy and title updates remain fresh' );
 wp_trash_post( $b ); $next = $site( $after_post );
 $assert( ! in_array( $b, array_column( $next['nodes'], 'id' ), true ), 'Trashed posts disappear from the next inventory scan' );
 // The cached rows are shared; permissions must be applied after retrieval for each user.
 $limited = wp_insert_user( array( 'user_login' => 'etch-cache-' . wp_generate_password( 8, false ), 'user_pass' => wp_generate_password(), 'role' => 'author' ) ); $users[] = $limited;
 $site( $after_post ); wp_set_current_user( $limited ); $restricted = $site( $after_post );
 $assert( ! in_array( $a, array_column( $restricted['nodes'], 'id' ), true ) && ! in_array( $c, array_column( $restricted['nodes'], 'id' ), true ), 'Warm inventory caches cannot expose inaccessible records to another user' );
 wp_set_current_user( $original_user );
 $one = wp_insert_term( 'Cache term ' . wp_generate_password( 8, false ), 'category' ); $terms[] = $one['term_id']; $after_term = $one['term_taxonomy_id'] - 1;
 $taxonomy( $after_term ); $taxonomy( $after_term );
 $assert( 1 === $scans['terms'], 'Repeated taxonomy requests reuse the bounded term scan' );
 $two = wp_insert_term( 'Cache term ' . wp_generate_password( 8, false ), 'category' ); $terms[] = $two['term_id']; $next = $taxonomy( $after_term );
 $assert( 2 === $scans['terms'] && in_array( 'term:' . $two['term_id'], array_column( $next['nodes'], 'id' ), true ), 'New terms invalidate cached taxonomy scans' );
 wp_update_term( $two['term_id'], 'category', array( 'name' => 'Renamed cache term' ) ); $next = $taxonomy( $after_term ); $nodes = array_column( $next['nodes'], null, 'id' );
 $assert( 'Renamed cache term' === $nodes[ 'term:' . $two['term_id'] ]['label'], 'Term names refresh after editing' );
 wp_delete_term( $one['term_id'], 'category' ); $next = $taxonomy( $after_term );
 $assert( ! in_array( 'term:' . $one['term_id'], array_column( $next['nodes'], 'id' ), true ), 'Deleted terms disappear from the next cached scan' );
 wp_set_current_user( $limited ); $restricted = $taxonomy( $after_term );
 $assert( empty( $restricted['nodes'] ), 'A warm taxonomy scan still respects the current user’s permissions' );
 wp_set_current_user( $original_user );
 global $wpdb;
 $index_cursor = (int) $wpdb->get_var( "SELECT MAX(ID) FROM {$wpdb->posts}" );
 $batch = new ReflectionMethod( Etch_Hub_Connections::class, 'batch' );
 update_option( 'etch_hub_map_cursor_v1', $index_cursor ); $batch->invoke( null );
 update_option( 'etch_hub_map_cursor_v1', $index_cursor ); $batch->invoke( null );
 $assert( 1 === $scans['index'], 'Repeated indexing cursors reuse an empty ID scan' );
 $d = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Cache D' ) ); $posts[] = $d;
 update_option( 'etch_hub_map_cursor_v1', $index_cursor ); $batch->invoke( null );
 $assert( 2 === $scans['index'], 'Saving content invalidates a previously empty indexing scan' );
} finally {
 remove_filter( 'query', $observe ); wp_set_current_user( $original_user );
 foreach ( $posts as $id ) { wp_delete_post( $id, true ); }
 foreach ( $terms as $id ) { wp_delete_term( $id, 'category' ); }
 require_once ABSPATH . 'wp-admin/includes/user.php';
 foreach ( $users as $id ) { wp_delete_user( $id ); }
 delete_option( 'etch_hub_map_cursor_v1' );
}
