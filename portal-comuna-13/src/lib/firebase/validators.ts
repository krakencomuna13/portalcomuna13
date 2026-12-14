export interface Parcela3D {
  id: string;
  aliadoUid: string;
  coordenadas: [number, number, number];
  etiqueta: string;
}

export interface Transaccion {
  id: string;
  aliadoUid: string;
  montoTotal: number;
  montoAliado: number;
  montoPlataforma: number;
  turistaUid: string;
}

export interface Reserva {
  id: string;
  turistaUid: string;
  aliadoUid: string;
  fecha: string;
}

export const validarParcela3D = (p: Parcela3D) => {
  return p.id && p.aliadoUid && p.coordenadas.length === 3;
};

export const validarTransaccionSplit = (t: Transaccion) => {
  const esCorrecto = Math.abs(t.montoAliado - (t.montoTotal * 0.9)) < 0.01 &&
                     Math.abs(t.montoPlataforma - (t.montoTotal * 0.1)) < 0.01;
  return esCorrecto && t.aliadoUid && t.turistaUid;
};

export const validarReservaExperiencia = (r: Reserva) => {
  return r.aliadoUid && r.turistaUid && r.fecha;
};
