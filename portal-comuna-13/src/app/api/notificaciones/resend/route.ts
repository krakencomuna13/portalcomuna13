import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const destinatario = body.para || body.to;
    const asuntoFinal =
      body.asunto ||
      body.subject ||
      '[' + (body.codigo || 'C13') + '] ' + (body.comercioNombre || 'Portal Comuna 13');
    const htmlPersonalizado = body.html;
    const {
      clienteNombre,
      comercioNombre,
      codigo,
      detalle,
      totalCop,
      tipo = 'reserva',
    } = body;

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      'Portal Comuna 13 <reservas@portalcomuna13.krakendigitalabs.com>';

    const html =
      htmlPersonalizado ||
      '<div style="font-family:sans-serif;background:#090d16;color:#f8fafc;padding:24px;border-radius:12px;">' +
        '<h2 style="color:#fbbf24;margin:0 0 8px;">Portal Comuna 13 &middot; ' +
        (tipo === 'factura' ? 'Factura Electrónica' : 'Notificación Oficial') +
        '</h2>' +
        '<p style="color:#94a3b8;font-size:13px;">Código: <strong style="color:#38bdf8;">' +
        (codigo || 'C13-OP') +
        '</strong></p>' +
        '<p>Hola <strong>' +
        (clienteNombre || 'Visitante') +
        '</strong>, tu operación con <strong>' +
        (comercioNombre || 'Portal Comuna 13') +
        '</strong> ha sido registrada.</p>' +
        '<p style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #1e293b;">Detalle: ' +
        (detalle || 'Experiencia Comuna 13') +
        '<br/>Total: <strong>$' +
        Number(totalCop || 0).toLocaleString('es-CO') +
        ' COP</strong></p>' +
        '</div>';

    if (apiKey && destinatario) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: Array.isArray(destinatario) ? destinatario : [destinatario],
          subject: asuntoFinal,
          html,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        console.error('[RESEND_ERROR]', res.status, data);
      }
      return NextResponse.json(
        {
          enviado: res.ok,
          proveedor: 'resend_live',
          status: res.status,
          id: data.id || null,
          detalleApi: data,
        },
        { status: res.ok ? 200 : 502 }
      );
    }

    return NextResponse.json(
      {
        enviado: false,
        proveedor: 'faltan_datos_o_apikey',
        tieneApiKey: Boolean(apiKey),
        tieneDestinatario: Boolean(destinatario),
      },
      { status: 400 }
    );
  } catch (err) {
    console.error('[RESEND_EXCEPTION]', err);
    return NextResponse.json(
      { enviado: false, error: String(err) },
      { status: 500 }
    );
  }
}
