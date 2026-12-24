import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { addDoc, collection, getFirestore, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { app } from '@/lib/firebase/config';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody || '{}');
    const wompiEventsSecret = process.env.WOMPI_EVENTS_SECRET;

    const tx = payload?.data?.transaction || {};
    const status = String(tx.status || '').toUpperCase();
    const referencia = String(tx.reference || '');
    const montoCop = Math.round(Number(tx.amount_in_cents || 0) / 100);
    const netoComercio90 = Math.round(montoCop * 0.9);
    const comisionPlataforma10 = montoCop - netoComercio90;

    if (!wompiEventsSecret || !payload?.signature?.checksum || !payload?.timestamp) {
      return NextResponse.json({ error: 'Evento sin firma criptografica de Wompi' }, { status: 401 });
    }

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

    if (calculado.toLowerCase() !== String(payload.signature.checksum).toLowerCase()) {
      return NextResponse.json({ error: 'Firma SHA-256 de evento Wompi invalida' }, { status: 401 });
    }

    if (status === 'APPROVED' && montoCop > 0) {
      const db = getFirestore(app);
      const transaccionWompiId = String(tx.id || '');
      if (transaccionWompiId) {
        const q = query(collection(db, 'transacciones'), where('transaccionWompiId', '==', transaccionWompiId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          return NextResponse.json({ ok: true, duplicate: true, transaccionWompiId, referencia });
        }
      }

      await addDoc(collection(db, 'transacciones'), {
        referencia,
        transaccionWompiId,
        metodoPago: tx.payment_method_type || 'WOMPI',
        moneda: tx.currency || 'COP',
        clienteEmail: tx.customer_email || '',
        turistaEmail: tx.customer_email || '',
        subtotal: montoCop,
        subtotalCop: montoCop,
        netoComercio90,
        comisionPlataforma10,
        estado: 'completada',
        origen: 'wompi_webhook_produccion',
        creadoEn: serverTimestamp(),
      });
    }

    return NextResponse.json({
      recibido: true,
      firmaValida: true,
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
    return NextResponse.json({ error: 'Error procesando webhook en produccion: ' + String(err) }, { status: 500 });
  }
}
