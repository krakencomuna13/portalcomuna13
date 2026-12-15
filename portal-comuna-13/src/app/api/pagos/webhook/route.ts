import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody || '{}');
    const wompiEventsSecret = process.env.WOMPI_EVENTS_SECRET;

    const tx = payload?.data?.transaction || {};
    const status = String(tx.status || payload?.status || 'PENDING').toUpperCase();
    const referencia = String(tx.reference || payload?.reference || '');
    const montoCop = Math.round(Number(tx.amount_in_cents || 0) / 100) || Number(payload?.subtotalCop || 0);
    const netoComercio90 = Math.round(montoCop * 0.9);
    const comisionPlataforma10 = montoCop - netoComercio90;

    let firmaValida = false;
    if (wompiEventsSecret && payload?.signature?.checksum && payload?.timestamp) {
      const props = (payload.signature.properties || [])
        .map((prop: string) =>
          prop
            .split('.')
            .reduce(
              (acc: unknown, k: string) =>
                acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : '',
              payload.data
            )
        )
        .join('');
      const cadena = String(props) + String(payload.timestamp) + wompiEventsSecret;
      const calculado = crypto.createHash('sha256').update(cadena).digest('hex');
      firmaValida = calculado.toLowerCase() === String(payload.signature.checksum).toLowerCase();

      if (!firmaValida) {
        return NextResponse.json({ error: 'Firma de evento Wompi invalida' }, { status: 401 });
      }
    }

    return NextResponse.json({
      recibido: true,
      modo: wompiEventsSecret ? 'wompi_webhook_verificado' : 'webhook_sandbox',
      firmaValida,
      evento: payload?.event || 'transaction.updated',
      transaccionId: tx.id || null,
      referencia,
      estado: status,
      aprobado: status === 'APPROVED',
      split: {
        subtotalCop: montoCop,
        netoComercio90,
        comisionPlataforma10,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error en webhook: ' + String(err) }, { status: 500 });
  }
}
