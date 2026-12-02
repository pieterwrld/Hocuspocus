<?php
/**
 * HOODFASH — bij een bankoverschrijving een WhatsApp-knop in de mail.
 *
 * Wie voor bankoverschrijving kiest, kiest dat bijna altijd omdat hij
 * eerst iets wil vragen of omdat iDEAL geen optie is. Die bestelling
 * blijft stil staan tot iemand contact legt. In de bevestigingsmail
 * staan nu alleen de rekeninggegevens, en een rekeningnummer nodigt
 * niemand uit om te reageren.
 *
 * Dit snippet zet boven de bestelgegevens een blok met het bedrag, het
 * bestelnummer als omschrijving, en een knop die WhatsApp opent met het
 * bericht al ingevuld. De klant hoeft zijn bestelnummer dus niet op te
 * zoeken en over te tikken — precies de stap waar die bestellingen
 * anders blijven liggen.
 *
 * Alleen bij bankoverschrijving (bacs) en alleen in mails naar de klant.
 * Aan de bestelling, de betaling en de voorraad verandert niets.
 *
 * Installeren: WPCode → nieuw snippet → PHP Snippet → plakken →
 * "Overal uitvoeren" → activeren.
 *
 * Uitzetten? Snippet uitschakelen. De mail is dan weer zoals hij was.
 */

/** Het nummer waarop de klantenservice antwoordt, zonder + en zonder spaties. */
const HOODFASH_WA_NUMMER = '31644999498';

add_action( 'woocommerce_email_before_order_table', 'hoodfash_bacs_whatsapp_blok', 15, 4 );

function hoodfash_bacs_whatsapp_blok( $order, $sent_to_admin, $plain_text, $email ) {

	// Alleen mails naar de klant. De beheerder heeft hier niets aan.
	if ( $sent_to_admin || ! $order instanceof WC_Order ) {
		return;
	}

	// Alleen bankoverschrijving. iDEAL is al betaald en heeft geen
	// vervolgstap nodig.
	if ( 'bacs' !== $order->get_payment_method() ) {
		return;
	}

	// Al betaald? Dan is het blok niet meer waar, en een mail die iets
	// onwaars zegt kost meer vertrouwen dan hij oplevert.
	if ( $order->is_paid() ) {
		return;
	}

	$nummer = $order->get_order_number();
	$bedrag = wp_strip_all_tags( wc_price( $order->get_total(), array( 'currency' => $order->get_currency() ) ) );

	$bericht = sprintf(
		'Hoi! Ik heb bestelling #%s geplaatst en wil betalen via bankoverschrijving.',
		$nummer
	);

	$link = 'https://wa.me/' . HOODFASH_WA_NUMMER . '?text=' . rawurlencode( $bericht );

	// De platte-tekstversie van de mail kan geen knop tonen.
	if ( $plain_text ) {
		echo "\n";
		echo "VRAGEN OVER JE BETALING?\n";
		echo "App ons op +" . HOODFASH_WA_NUMMER . " of via " . esc_url_raw( $link ) . "\n";
		echo "Bedrag: " . $bedrag . " — omschrijving: #" . $nummer . "\n\n";
		return;
	}

	// Opmaak met tabellen en inline stijlen, want e-mailprogramma's
	// negeren stylesheets en moderne opmaak.
	?>
	<table cellspacing="0" cellpadding="0" border="0" width="100%" style="margin:0 0 28px;">
		<tr>
			<td style="background:#f6f4f0;border:1px solid #0d1b2a;padding:22px 24px;font-family:Helvetica,Arial,sans-serif;">
				<p style="margin:0 0 10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#5a6472;font-weight:bold;">
					Zo rond je het af
				</p>
				<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#0d1b2a;">
					Maak <strong><?php echo esc_html( $bedrag ); ?></strong> over naar de rekening hieronder,
					met <strong>#<?php echo esc_html( $nummer ); ?></strong> als omschrijving.
					Zodra het bedrag binnen is gaat je pakket de deur uit.
				</p>
				<p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#5a6472;">
					Liever de gegevens via WhatsApp, of eerst even overleggen? Stuur ons een bericht.
					Je bestelnummer staat er al in.
				</p>
				<a href="<?php echo esc_url( $link ); ?>"
				   style="display:inline-block;background:#25d366;color:#0d1b2a;text-decoration:none;padding:13px 24px;font-size:14px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;">
					App ons over #<?php echo esc_html( $nummer ); ?>
				</a>
			</td>
		</tr>
	</table>
	<?php
}
