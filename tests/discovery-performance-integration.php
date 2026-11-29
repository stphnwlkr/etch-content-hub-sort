<?php
/** Regression checks for discovery work; run only on a disposable WordPress database. */
if ( ! defined( 'ABSPATH' ) || '1' !== getenv( 'ETCH_HUB_ISOLATED_TEST' ) ) { throw new RuntimeException( 'An isolated WordPress bootstrap is required.' ); }
$ids = array();
$assert = static function ( bool $ok, string $message ): void { if ( ! $ok ) { throw new RuntimeException( $message ); } echo "PASS: $message\n"; };
$create = static function ( string $title, string $content = '' ) use ( &$ids ): int { $id = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $title, 'post_content' => wp_slash( $content ) ) ); $ids[] = $id; return $id; };
$site = static function ( int $after ): array { $r = new WP_REST_Request( 'GET' ); $r->set_param( 'after', $after ); return Etch_Hub_Connections::site( $r )->get_data(); };
$writes = 0; $scans = 0; $template_lookups = 0;
$observe = static function ( string $sql ) use ( &$writes, &$scans, &$template_lookups ): string {
 if ( preg_match( '/^(INSERT|DELETE|UPDATE)/i', trim( $sql ) ) && str_contains( $sql, '_etch_hub_map_' ) && str_contains( $sql, 'postmeta' ) ) { ++$writes; }
 if ( str_contains( $sql, 'WHERE ID >' ) && str_contains( $sql, 'LIMIT 50' ) ) { ++$scans; }
 if ( str_contains( $sql, "post_name = 'page-" ) && str_contains( $sql, "'wp_template'" ) ) { ++$template_lookups; }
 return $sql;
};
try {
 $a = $create( 'Discovery destination A' ); $b = $create( 'Discovery destination B' );
 $source = $create( 'Discovery source', '<a href="' . get_permalink( $a ) . '">A</a>' );
 add_filter( 'query', $observe );
 $changed = wp_cache_get_last_changed( 'posts' );
 Etch_Hub_Connections::index( $source ); Etch_Hub_Connections::index( $source );
 $assert( 0 === $writes, 'Reindexing unchanged connections performs no metadata writes' );
 $assert( $changed === wp_cache_get_last_changed( 'posts' ), 'Unchanged indexing preserves WordPress query-cache freshness' );
 $saved = array_map( 'intval', get_post_meta( $source, '_etch_hub_map_link' ) );
 $assert( array( $a ) === $saved, 'Unchanged indexing retains the saved link without duplicates' );
 wp_update_post( array( 'ID' => $source, 'post_content' => '<a href="' . get_permalink( $b ) . '">B</a>' ) );
 $assert( array( $b ) === array_map( 'intval', get_post_meta( $source, '_etch_hub_map_link' ) ), 'A real edit replaces the saved destination immediately' );
 $writes = 0; Etch_Hub_Connections::index( $source );
 $assert( 0 === $writes, 'The next discovery pass does not rewrite the newly updated connection' );
 update_option( 'etch_hub_map_cursor_v1', -1 ); $template_lookups = 0; $scans = 0;
 $d = $site( $a - 1 );
 $assert( empty( $d['indexing'] ) && 0 === $scans, 'Completed discovery does not repeat the index backfill' );
 $assert( 0 === $template_lookups, 'Site inventory uses indexed templates without resolving every page template again' );
 $assert( (bool) array_filter( $d['edges'], static fn( $e ) => $e['from'] === $source && $e['to'] === $b && 'link' === $e['kind'] ), 'Optimized discovery still returns the updated page connection' );
 remove_filter( 'query', $observe );
 update_option( 'etch_hub_map_cursor_v1', -1 );
 $revision = wp_insert_post( array( 'post_type' => 'revision', 'post_parent' => $source, 'post_status' => 'inherit', 'post_title' => 'Discovery revision', 'post_name' => $source . '-revision-fixture' ) ); $ids[] = $revision;
 $assert( -1 === (int) get_option( 'etch_hub_map_cursor_v1' ), 'Creating a revision does not restart discovery' );
 wp_update_post( array( 'ID' => $revision, 'post_name' => $source . '-revision-renamed' ) );
 $assert( -1 === (int) get_option( 'etch_hub_map_cursor_v1' ), 'Updating a revision does not restart discovery' );
 wp_delete_post( $revision, true );
 $assert( -1 === (int) get_option( 'etch_hub_map_cursor_v1' ), 'Deleting a revision does not restart discovery' );
 wp_update_post( array( 'ID' => $source, 'post_name' => 'discovery-real-identity-edit' ) );
 $assert( false === get_option( 'etch_hub_map_cursor_v1' ), 'A real page URL change still invalidates discovery' );
 update_option( 'etch_hub_map_cursor_v1', -1 ); wp_update_post( array( 'ID' => $source, 'post_status' => 'draft' ) );
 $assert( false === get_option( 'etch_hub_map_cursor_v1' ), 'A real page status change still invalidates discovery' );
 update_option( 'etch_hub_map_cursor_v1', -1 ); wp_delete_post( $b, true );
 $assert( false === get_option( 'etch_hub_map_cursor_v1' ), 'Deleting a mapped destination still invalidates discovery' );
 $first = $create( 'Discovery bounded first' );
 for ( $i = 0; $i < 104; ++$i ) { $create( 'Discovery bounded ' . $i ); }
 update_option( 'etch_hub_map_cursor_v1', $first - 1 );
 $scans = 0; add_filter( 'query', $observe ); $site( $first - 1 );
 $cursor = (int) get_option( 'etch_hub_map_cursor_v1' );
 $assert( $scans >= 1 && $scans <= 4 && ( -1 === $cursor || $cursor >= $first ), 'One discovery request makes progress with at most four bounded index batches' );
 delete_option( 'etch_hub_map_lock' ); update_option( 'etch_hub_map_cursor_v1', $first - 1 ); add_option( 'etch_hub_map_lock', time(), '', false );
 $scans = 0; $locked = $site( $first - 1 );
 $assert( ! empty( $locked['indexing'] ) && 0 === $scans && $first - 1 === (int) get_option( 'etch_hub_map_cursor_v1' ), 'A request respects another indexer’s lock without scanning or spinning' );
} finally {
 remove_filter( 'query', $observe ); delete_option( 'etch_hub_map_lock' );
 foreach ( array_reverse( $ids ) as $id ) { wp_delete_post( $id, true ); }
 delete_option( 'etch_hub_map_cursor_v1' );
}
