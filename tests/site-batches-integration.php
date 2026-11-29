<?php
/** Full-map batching boundaries on an explicitly disposable WordPress database. */
if ( ! defined( 'ABSPATH' ) || '1' !== getenv( 'ETCH_HUB_ISOLATED_TEST' ) ) { throw new RuntimeException( 'An isolated WordPress bootstrap is required.' ); }
$posts = array(); $terms = array();
$assert = static function ( bool $ok, string $message ): void { if ( ! $ok ) { throw new RuntimeException( $message ); } echo "PASS: $message\n"; };
$site = static function ( int $after ): array { $r = new WP_REST_Request( 'GET' ); $r->set_param( 'after', $after ); return Etch_Hub_Connections::site( $r )->get_data(); };
$taxonomy = static function ( int $after ): array { $r = new WP_REST_Request( 'GET' ); $r->set_param( 'after', $after ); return Etch_Hub_Connections::graph_terms( $r )->get_data(); };
try {
 for ( $i = 0; $i < 400; ++$i ) { $posts[] = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Batch fixture ' . $i ) ); }
 $first_id = $posts[0]; $last_id = end( $posts );
 wp_update_post( array( 'ID' => $first_id, 'post_content' => '<a href="' . get_permalink( $last_id ) . '">Across chunks</a>' ) );
 wp_update_post( array( 'ID' => $last_id, 'post_parent' => $first_id ) );
 update_option( 'etch_hub_map_cursor_v1', -1 );
 $first = $site( $first_id - 1 ); $second = $site( $first['next_cursor'] );
 $assert( 200 === count( $first['nodes'] ) && ! $first['done'], 'Site discovery returns 200 records while more remain' );
 $assert( $first['next_cursor'] === $posts[199], 'The lookahead record is not consumed by the current cursor' );
 $assert( 200 === count( $second['nodes'] ) && $second['done'], 'An exact 400-record inventory completes in two requests without an empty third request' );
 $all = array_merge( array_column( $first['nodes'], 'id' ), array_column( $second['nodes'], 'id' ) );
 $assert( $all === $posts && count( array_unique( $all ) ) === 400, 'All records are returned exactly once across internal batches' );
 $assert( (bool) array_filter( $first['edges'], static fn( $e ) => $e['from'] === $first_id && $e['to'] === $last_id && 'link' === $e['kind'] ), 'Connections to records in later batches remain present' );
 $second_nodes = array_column( $second['nodes'], null, 'id' );
 $assert( $first_id === $second_nodes[ $last_id ]['parent'], 'Parent-child references survive across internal batches' );
 $extra = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Batch fixture extra' ) ); $posts[] = $extra;
 update_option( 'etch_hub_map_cursor_v1', -1 );
 $next = $site( $second['next_cursor'] );
 $assert( array( $extra ) === array_column( $next['nodes'], 'id' ) && $next['done'], 'A saved record beyond the last cursor is not lost' );
 $empty = $site( $next['next_cursor'] );
 $assert( ! $empty['nodes'] && $empty['done'] && $empty['next_cursor'] === $next['next_cursor'], 'An empty tail retains a stable cursor and completion flag' );
 for ( $i = 0; $i < 200; ++$i ) { $term = wp_insert_term( 'Batch term ' . wp_generate_password( 8, false ), 'category' ); $terms[] = $term; }
 $after = $terms[0]['term_taxonomy_id'] - 1;
 $first_terms = $taxonomy( $after );
 $assert( 200 === count( $first_terms['nodes'] ) && $first_terms['done'], 'Exactly 200 terms complete in one request without an empty follow-up' );
 $extra_term = wp_insert_term( 'Batch term extra ' . wp_generate_password( 8, false ), 'category' ); $terms[] = $extra_term;
 $first_terms = $taxonomy( $after ); $second_terms = $taxonomy( $first_terms['next_cursor'] );
 $assert( 200 === count( $first_terms['nodes'] ) && ! $first_terms['done'], 'A 201st term correctly signals a remaining chunk' );
 $assert( array( 'term:' . $extra_term['term_id'] ) === array_column( $second_terms['nodes'], 'id' ) && $second_terms['done'], 'The taxonomy lookahead record appears in the next chunk exactly once' );
 $all_terms = array_merge( array_column( $first_terms['nodes'], 'id' ), array_column( $second_terms['nodes'], 'id' ) );
 $assert( count( array_unique( $all_terms ) ) === 201, 'The complete taxonomy inventory is preserved without duplicates' );
} finally {
 foreach ( array_reverse( $posts ) as $id ) { wp_delete_post( $id, true ); }
 foreach ( $terms as $term ) { wp_delete_term( $term['term_id'], 'category' ); }
 delete_option( 'etch_hub_map_cursor_v1' );
}
