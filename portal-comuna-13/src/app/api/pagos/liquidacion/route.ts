import { NextRequest, NextResponse } from 'next/server';
import {
  generarIntencionPago9010,
  MetodoPagoColombia,
  SolicitudLiquidacion9010,
} from '@/lib/finanzas/pasarelaColombia';

export async function GET() {
  return NextResponse.json({
    ok: true,
    servicio: 'Motor de Liquidacion Split 90/10 - Portal Comuna 13',
    regla: {
      aliadoPorcentaje: 90,
      ecosistemaPorcentaje: 10,
    },
    metodosSoportados: [
      'wompi_checkout',
      'mercadopago_co',
      'nequi_qr',
      'daviplata_qr',
      'nfc_presencial',
    ],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<SolicitudLiquidacion9010>;
    const comprobante = generarIntencionPago9010({
      nodoId: Number(body.nodoId),
      comercioNombre: String(body.comercioNombre || ''),
      aliadoUid: body.aliadoUid ? String(body.aliadoUid) : undefined,
      subtotal: Number(body.subtotal),
      metodo: (body.metodo as MetodoPagoColombia) || 'wompi_checkout',
      turistaEmail: body.turistaEmail ? String(body.turistaEmail) : undefined,
      items: Array.isArray(body.items) ? body.items : undefined,
    });

    return NextResponse.json(
      {
        ok: true,
        comprobante,
      },
      { status: 201 }
    );
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : 'Error procesando liquidacion 90/10.';
    return NextResponse.json({ ok: false, error: mensaje }, { status: 400 });
  }
}
