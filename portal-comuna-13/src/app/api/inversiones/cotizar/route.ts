import { NextRequest, NextResponse } from 'next/server';
import {
  calcularAvaluoMedellinCOP,
  TipologiaInmobiliaria3D,
  TIPOLOGIAS_MEDELLIN_3D,
} from '@/lib/inmobiliaria/catalogoMedellin3D';
import {
  ConfiguracionAltaGama,
  cotizarEspacioZonaAzul,
} from '@/lib/inmobiliaria/zonaAzulAltaGama';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body?.modo === 'zona_azul') {
      const anchoM = Number(body.anchoM);
      const fondoM = Number(body.fondoM);
      if (!Number.isFinite(anchoM) || anchoM < 2 || !Number.isFinite(fondoM) || fondoM < 2) {
        return NextResponse.json(
          { ok: false, error: 'Dimensiones de Zona Azul invalidas (minimo 2m x 2m).' },
          { status: 400 }
        );
      }

      const config: ConfiguracionAltaGama = {
        incluirVias: Boolean(body.incluirVias),
        incluirJardines: Boolean(body.incluirJardines),
        incluirTecnologia: Boolean(body.incluirTecnologia),
        cantidadVehiculos: Math.max(0, Math.min(50, Number(body.cantidadVehiculos) || 0)),
        tipoVehiculo:
          body.tipoVehiculo === 'van_vip' ||
          body.tipoVehiculo === 'moto_cargo' ||
          body.tipoVehiculo === 'dron_logistico'
            ? body.tipoVehiculo
            : 'buggy_electrico',
      };

      const cotizacion = cotizarEspacioZonaAzul(anchoM, fondoM, config);
      return NextResponse.json({ ok: true, validadoEnServidor: true, cotizacion });
    }

    const tipologia = String(body?.tipologia || 'local_comercial') as TipologiaInmobiliaria3D;
    if (!TIPOLOGIAS_MEDELLIN_3D[tipologia]) {
      return NextResponse.json(
        { ok: false, error: 'Tipologia inmobiliaria no reconocida.' },
        { status: 400 }
      );
    }

    const areaM2 = Number(body?.areaM2);
    if (!Number.isFinite(areaM2) || areaM2 <= 0) {
      return NextResponse.json(
        { ok: false, error: 'El area en m2 debe ser mayor a cero.' },
        { status: 400 }
      );
    }

    const avaluo = calcularAvaluoMedellinCOP(tipologia, areaM2);
    return NextResponse.json({
      ok: true,
      validadoEnServidor: true,
      tipologia,
      avaluo,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Payload invalido en cotizacion de inversion.' },
      { status: 400 }
    );
  }
}
