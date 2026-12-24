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

    // 2B. Integracion PayPal Live (Turistas Internacionales en USD)
    const paypalClientId = process.env.PAYPAL_CLIENT_ID;
    const paypalSecret = process.env.PAYPAL_CLIENT_SECRET;
    if (pasarela === 'paypal' && paypalClientId && paypalSecret) {
      const basePaypal = process.env.PAYPAL_ENV === 'sandbox'
        ? 'https://api-m.sandbox.paypal.com'
        : 'https://api-m.paypal.com';
      const tasaCopUsd = Number(process.env.NEXT_PUBLIC_COP_PER_USD || 4200);
      const montoUsd = Math.max(1, Number((monto / tasaCopUsd).toFixed(2)));
      const origin = process.env.NEXT_PUBLIC_APP_URL || 'https://portalcomuna13.krakendigitalabs.com';

      const authBasic = Buffer.from(paypalClientId + ':' + paypalSecret).toString('base64');
      const tokenRes = await fetch(basePaypal + '/v1/oauth2/token', {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + authBasic,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
      });
      const tokenData = await tokenRes.json();

      if (tokenData?.access_token) {
        const orderRes = await fetch(basePaypal + '/v2/checkout/orders', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + tokenData.access_token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            intent: 'CAPTURE',
            purchase_units: [
              {
                reference_id: referencia,
                custom_id: String(nodoId || 1),
                description: (experiencia || 'Experiencia Portal Comuna 13') + ' - ' + (comercioNombre || 'Nodo #' + nodoId),
                amount: {
                  currency_code: 'USD',
                  value: montoUsd.toFixed(2),
                },
              },
            ],
            application_context: {
              brand_name: 'Portal Comuna 13',
              landing_page: 'NO_PREFERENCE',
              user_action: 'PAY_NOW',
              return_url: origin + '/turista/panel?pago=ok&pasarela=paypal&ref=' + encodeURIComponent(referencia),
              cancel_url: origin + '/?nodo=' + encodeURIComponent(String(nodoId || 1)) + '&pago=cancelado',
            },
          }),
        });
        const orderData = await orderRes.json();
        const approveLink = Array.isArray(orderData?.links)
          ? orderData.links.find((l: { rel?: string; href?: string }) => l.rel === 'approve')?.href
          : null;

        if (approveLink) {
          return NextResponse.json({
            modo: 'paypal_live',
            referencia,
            orderId: orderData.id,
            montoUsd,
            checkoutUrl: approveLink,
            split: { subtotal: monto, netoComercio90, comisionPlataforma10 },
          });
        }
      }
    }

    // 3. Sin pasarela activa en entorno: rechazar sin simular pagos ficticios
    return NextResponse.json(
      {
        error: 'Pasarela de pago no configurada en servidor. Verifica NEXT_PUBLIC_WOMPI_PUBLIC_KEY / WOMPI_INTEGRITY_SECRET o PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET.',
        pasarelaSolicitada: pasarela,
      },
      { status: 503 }
    );
  } catch (err) {
    return NextResponse.json({ error: 'Error procesando checkout: ' + String(err) }, { status: 500 });
  }
}
