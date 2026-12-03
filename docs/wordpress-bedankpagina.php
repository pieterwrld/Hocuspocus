<?php
/**
 * HOODFASH — na het betalen terug naar de eigen bedankpagina.
 *
 * Zonder dit stukje stuurt WooCommerce de klant na een iDEAL-betaling
 * naar zijn eigen "order-received"-pagina op wp.hoodfash.com. Die werkt
 * prima, maar staat in het oude thema en op de oude domeinnaam. Dit
 * leidt hem naar https://hoodfash.com/bedankt.
 *
 * Er wordt niets aan de betaling zelf veranderd. De bestelling wordt nog
 * steeds door WooCommerce aangemaakt en door de gateway op betaald
 * gezet; alleen het laatste schermpje verhuist.
 *
 * Mee gestuurd worden het bestelnummer en de order key. Die key is het
 * geheim dat WooCommerce zelf voor gastbestellingen gebruikt, en is wat
 * de bedankpagina gebruikt om te bewijzen dat de bezoeker bij deze
 * bestelling hoort.
 *
 * Uitzetten? Zet dit snippet uit. De klant komt dan weer op de
 * WordPress-pagina uit; er gaat niets stuk.
 */

add_filter( 'woocommerce_get_return_url', 'hoodfash_bedankt_url', 20, 2 );
add_filter( 'woocommerce_get_checkout_order_received_url', 'hoodfash_bedankt_url', 20, 2 );

function hoodfash_bedankt_url( $url, $order ) {

	// Zonder bestelling valt er niets door te sturen: laat WooCommerce
	// dan gewoon zijn eigen gang gaan.
	if ( ! $order instanceof WC_Order ) {
		return $url;
	}

	return add_query_arg(
		array(
			'order' => $order->get_id(),
			'key'   => $order->get_order_key(),
		),
		'https://hoodfash.com/bedankt'
	);
}
