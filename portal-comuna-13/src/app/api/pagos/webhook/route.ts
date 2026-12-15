import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody || '{}');
    const wompiEventsSecret = process.env.WOMPI_EVENTS_SECRET;

    if (wompiEventsSecret && payload?.signature?.checksum && payload?.timestamp) {
      const tx = payload?.data?.transaction || {};
      const props = (payload.signature.properties || [])
        .map((prop: string) => prop.split('.').reduce((acc: Record<string, unknown>, k: string) => (acc && typeof acc === 'object' ? (acc[k] as Record<string, unknown>) : {}), payload.data))
        .join('');
      const calc = crypto.createHash('sha256').update(props + payload.timestamp + wompiEventsSecret).digest('hex');
      if (calc !== payload.signature.checksum) {
        return NextResponse.json({ error: 'Firma webhook invalida' }, { status: 401 });
      }
      return NextResponse.json({ recibido: true, estado: tx.status, referencia: tx.reference });
    }

    return NextResponse.json({
      recibido: true,
      modo: 'webhook_activo',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error en webhook: ' + String(err) }, { status: 500 });
  }
}
