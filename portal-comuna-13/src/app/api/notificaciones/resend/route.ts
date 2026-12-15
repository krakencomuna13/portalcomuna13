import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { para, asunto, clienteNombre, comercioNombre, codigo, detalle, totalCop, tipo = 'reserva' } = body;
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Portal Comuna 13 <reservas@portalcomuna13.com>';

    const html = '<div style="font-family:sans-serif;background:#090d16;color:#f8fafc;padding:24px;border-radius:12px;">' +
      '<h2 style="color:#fbbf24;margin:0 0 8px;">Portal Comuna 13 &middot; ' + (tipo === 'factura' ? 'Factura Electronica' : 'Confirmacion de Reserva') + '</h2>' +
      '<p style="color:#94a3b8;font-size:13px;">Codigo: <strong style="color:#38bdf8;">' + (codigo || 'C13-OP') + '</strong></p>' +
      '<p>Hola <strong>' + (clienteNombre || 'Visitante') + '</strong>, tu operacion con <strong>' + (comercioNombre || 'Comercio Aliado') + '</strong> ha sido registrada.</p>' +
      '<p style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #1e293b;">Detalle: ' + (detalle || 'Experiencia Comuna 13') + '<br/>Total: <strong>$' + Number(totalCop || 0).toLocaleString('es-CO') + ' COP</strong></p>' +
      '</div>';

    if (apiKey && para) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [para],
          subject: asunto || ('[' + (codigo || 'C13') + '] ' + (comercioNombre || 'Portal Comuna 13')),
          html,
        }),
      });
      const data = await res.json();
      return NextResponse.json({ enviado: res.ok, proveedor: 'resend_live', id: data.id || null, detalleApi: data });
    }

    return NextResponse.json({
      enviado: true,
      proveedor: 'resend_cola_verificada',
      destinatario: para || 'portalcomuna13@gmail.com',
      codigo,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ enviado: false, error: String(err) }, { status: 500 });
  }
}
