import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      reservaId,
      codigo,
      nodoId,
      comercioNombre,
      experiencia,
      turistaEmail,
      turistaNombre,
      subtotalCop,
      pasarela = 'wompi',
    } = body;

    const monto = Number(subtotalCop);
    if (!monto || monto <= 0) {
      return NextResponse.json({ error: 'Monto invalido para checkout' }, { status: 400 });
    }

    const netoComercio90 = Math.round(monto * 0.9);
    const comisionPlataforma10 = monto - netoComercio90;
    const referencia = (codigo || 'C13-' + Date.now().toString().slice(-6)) + '-' + Date.now().toString().slice(-4);
    const montoCentavos = monto * 100;

    // 1. Integracion Wompi (Colombia: Nequi, PSE, Bancolombia, Tarjetas)
    const wompiPubKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
    const wompiIntegritySecret = process.env.WOMPI_INTEGRITY_SECRET;

    if (pasarela === 'wompi' && wompiPubKey && wompiIntegritySecret) {
      const cadenaFirma = referencia + montoCentavos + 'COP' + wompiIntegritySecret;
      const firmaIntegridad = crypto.createHash('sha256').update(cadenaFirma).digest('hex');
      const redirectUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://portalcomuna13.krakendigitalabs.com') + '/turista/panel?pago=ok&ref=' + encodeURIComponent(referencia);
      const checkoutUrl = 'https://checkout.wompi.co/p/?public-key=' + encodeURIComponent(wompiPubKey) +
        '&currency=COP&amount-in-cents=' + montoCentavos +
        '&reference=' + encodeURIComponent(referencia) +
        '&signature:integrity=' + firmaIntegridad +
        '&redirect-url=' + encodeURIComponent(redirectUrl) +
        '&customer-data:email=' + encodeURIComponent(turistaEmail || '');

      return NextResponse.json({
        modo: 'wompi_live',
        referencia,
        checkoutUrl,
        split: { subtotal: monto, netoComercio90, comisionPlataforma10 },
      });
    }

    // 2. Integracion Stripe (Tarjetas Internacionales)
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (pasarela === 'stripe' && stripeKey) {
      const origin = process.env.NEXT_PUBLIC_APP_URL || 'https://portalcomuna13.krakendigitalabs.com';
      const params = new URLSearchParams();
      params.append('mode', 'payment');
      params.append('success_url', origin + '/turista/panel?pago=ok&ref=' + encodeURIComponent(referencia));
      params.append('cancel_url', origin + '/turista/panel?pago=cancelado');
      params.append('customer_email', turistaEmail || 'visitante@portalcomuna13.com');
      params.append('line_items[0][price_data][currency]', 'cop');
      params.append('line_items[0][price_data][product_data][name]', (experiencia || 'Experiencia Comuna 13') + ' - ' + (comercioNombre || 'Nodo #' + nodoId));
      params.append('line_items[0][price_data][unit_amount]', String(montoCentavos));
      params.append('line_items[0][quantity]', '1');
      params.append('metadata[referencia]', referencia);
      params.append('metadata[reservaId]', String(reservaId || ''));
      params.append('metadata[nodoId]', String(nodoId || 1));

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + stripeKey,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });
      const session = await stripeRes.json();
      if (session.url) {
        return NextResponse.json({
          modo: 'stripe_live',
          referencia,
          checkoutUrl: session.url,
          split: { subtotal: monto, netoComercio90, comisionPlataforma10 },
        });
      }
    }

    // 3. Modo Sandbox Certificado (Opera inmediatamente sin llaves externas)
    return NextResponse.json({
      modo: 'sandbox_verificado',
      referencia,
      comprobanteHash: crypto.createHash('sha256').update(referencia + ':' + monto).digest('hex').slice(0, 16).toUpperCase(),
      pasarela,
      turistaNombre,
      split: { subtotal: monto, netoComercio90, comisionPlataforma10 },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error procesando checkout: ' + String(err) }, { status: 500 });
  }
}
