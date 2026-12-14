export interface ConfiguracionAltaGama {
  incluirVias: boolean;
  incluirJardines: boolean;
  incluirTecnologia: boolean;
  cantidadVehiculos: number;
  tipoVehiculo: 'buggy_electrico' | 'van_vip' | 'moto_cargo' | 'dron_logistico';
}

export interface CotizacionZonaAzulCOP {
  anchoM: number;
  fondoM: number;
  areaM2: number;
  valorSueloCOP: number;
  valorViasCOP: number;
  valorJardinesCOP: number;
  valorTecnologiaCOP: number;
  valorVehiculosCOP: number;
  totalInversionCOP: number;
  montoHipotecaMaxCOP: number;
}

export const TARIFAS_ALTA_GAMA_MEDELLIN = {
  sueloExpansionM2COP: 3900000,
  viasUrbanismoM2COP: 850000,
  jardinesPaisajismoM2COP: 450000,
  paqueteTecnologiaSmartCOP: 18500000,
  vehiculosUnitarioCOP: {
    buggy_electrico: 34000000,
    van_vip: 125000000,
    moto_cargo: 14500000,
    dron_logistico: 22000000,
  },
};

export function cotizarEspacioZonaAzul(
  anchoM: number,
  fondoM: number,
  config: ConfiguracionAltaGama
): CotizacionZonaAzulCOP {
  const ancho = Math.max(2, Math.round(anchoM));
  const fondo = Math.max(2, Math.round(fondoM));
  const areaM2 = ancho * fondo;

  const valorSueloCOP = areaM2 * TARIFAS_ALTA_GAMA_MEDELLIN.sueloExpansionM2COP;
  const valorViasCOP = config.incluirVias
    ? areaM2 * TARIFAS_ALTA_GAMA_MEDELLIN.viasUrbanismoM2COP
    : 0;
  const valorJardinesCOP = config.incluirJardines
    ? areaM2 * TARIFAS_ALTA_GAMA_MEDELLIN.jardinesPaisajismoM2COP
    : 0;
  const valorTecnologiaCOP = config.incluirTecnologia
    ? TARIFAS_ALTA_GAMA_MEDELLIN.paqueteTecnologiaSmartCOP
    : 0;
  const cantVeh = Math.max(0, Math.round(config.cantidadVehiculos));
  const valorVehiculosCOP =
    cantVeh * TARIFAS_ALTA_GAMA_MEDELLIN.vehiculosUnitarioCOP[config.tipoVehiculo];

  const totalInversionCOP =
    valorSueloCOP +
    valorViasCOP +
    valorJardinesCOP +
    valorTecnologiaCOP +
    valorVehiculosCOP;

  return {
    anchoM: ancho,
    fondoM: fondo,
    areaM2,
    valorSueloCOP,
    valorViasCOP,
    valorJardinesCOP,
    valorTecnologiaCOP,
    valorVehiculosCOP,
    totalInversionCOP,
    montoHipotecaMaxCOP: Math.round(totalInversionCOP * 0.7),
  };
}
