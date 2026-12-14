export type MetodoPagoColombia =
  | 'wompi_checkout'
  | 'mercadopago_co'
  | 'nequi_qr'
  | 'daviplata_qr'
  | 'nfc_presencial';

export interface SolicitudLiquidacion9010 {
  nodoId: number;
  comercioNombre: string;
  aliadoUid?: string;
  subtotal: number;
  metodo: MetodoPagoColombia;
  turistaEmail?: string;
  items?: Array<{ id: string; nombre: string; cantidad: number; precio: number }>;
}

export interface ComprobanteLiquidacion9010 {
  referencia: string;
  nodoId: number;
  comercioNombre: string;
  aliadoUid: string | null;
  subtotal: number;
  netoComercio90: number;
  comisionPlataforma10: number;
  porcentajeAliado: number;
  porcentajePlataforma: number;
  metodo: MetodoPagoColombia;
  estado: 'pendiente_pasarela' | 'pagado';
  urlCheckout: string;
  qrPayload: string;
  turistaEmail: string;
  creadoEn: string;
}

export function calcularSplit9010(subtotal: number): {
  subtotal: number;
  netoComercio90: number;
  comisionPlataforma10: number;
} {
  const monto = Math.round(Number(subtotal) || 0);
  if (monto <= 0) {
    throw new Error('El subtotal debe ser mayor a 0 COP.');
  }
  const netoComercio90 = Math.round(monto * 0.9);
  const comisionPlataforma10 = monto - netoComercio90;
  return {
    subtotal: monto,
    netoComercio90,
    comisionPlataforma10,
  };
}

export function generarIntencionPago9010(
  solicitud: SolicitudLiquidacion9010
): ComprobanteLiquidacion9010 {
  if (!solicitud.nodoId || solicitud.nodoId < 1 || solicitud.nodoId > 33) {
    throw new Error('El nodoId debe corresponder a un comercio valido (1 a 33).');
  }
  if (!solicitud.comercioNombre || !solicitud.comercioNombre.trim()) {
    throw new Error('El nombre del comercio aliado es obligatorio.');
  }

  const split = calcularSplit9010(solicitud.subtotal);
  const marcaTiempo = Date.now().toString(36).toUpperCase();
  const referencia = 'C13-' + String(solicitud.nodoId).padStart(2, '0') + '-' + marcaTiempo;
  const montoCentavos = split.subtotal * 100;

  const wompiPublicKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY || 'pub_test_c13_sandbox';
  const urlCheckout =
    solicitud.metodo === 'mercadopago_co'
      ? 'https://www.mercadopago.com.co/checkout/v1/redirect?pref_id=' + encodeURIComponent(referencia)
      : 'https://checkout.wompi.co/p/?public-key=' +
        encodeURIComponent(wompiPublicKey) +
        '&currency=COP&amount-in-cents=' +
        montoCentavos +
        '&reference=' +
        encodeURIComponent(referencia);

  const qrPayload = JSON.stringify({
    sistema: 'PORTAL_COMUNA_13',
    ref: referencia,
    nodo: solicitud.nodoId,
    totalCOP: split.subtotal,
    aliado90: split.netoComercio90,
    portal10: split.comisionPlataforma10,
  });

  return {
    referencia,
    nodoId: solicitud.nodoId,
    comercioNombre: solicitud.comercioNombre.trim(),
    aliadoUid: solicitud.aliadoUid || null,
    subtotal: split.subtotal,
    netoComercio90: split.netoComercio90,
    comisionPlataforma10: split.comisionPlataforma10,
    porcentajeAliado: 90,
    porcentajePlataforma: 10,
    metodo: solicitud.metodo || 'wompi_checkout',
    estado: 'pendiente_pasarela',
    urlCheckout,
    qrPayload,
    turistaEmail: (solicitud.turistaEmail || 'visitante@portalcomuna13').trim().toLowerCase(),
    creadoEn: new Date().toISOString(),
  };
}
