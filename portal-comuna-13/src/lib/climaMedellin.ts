export type AmbienteCiudadela = 'madrugada' | 'dia' | 'atardecer' | 'noche';
export type ClimaCiudadela = 'soleado' | 'nublado' | 'lluvia' | 'nieve';

export interface EstadoTiempoMedellin {
  ambiente: AmbienteCiudadela;
  clima: ClimaCiudadela;
  horaTexto: string;
  temperaturaC: number | null;
  etiquetaAmbiente: string;
  etiquetaClima: string;
}

export function obtenerFranjaMedellin(fecha = new Date()): {
  ambiente: AmbienteCiudadela;
  horaTexto: string;
  etiquetaAmbiente: string;
} {
  const formatter = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const horaTexto = formatter.format(fecha);
  const [hStr, mStr] = horaTexto.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const totalMin = h * 60 + m;

  if (totalMin < 360) {
    return { ambiente: 'madrugada', horaTexto, etiquetaAmbiente: 'Madrugada' };
  }
  if (totalMin < 960) {
    return { ambiente: 'dia', horaTexto, etiquetaAmbiente: 'Día' };
  }
  if (totalMin < 1110) {
    return { ambiente: 'atardecer', horaTexto, etiquetaAmbiente: 'Tarde' };
  }
  return { ambiente: 'noche', horaTexto, etiquetaAmbiente: 'Noche' };
}

export function mapearCodigoOpenMeteo(code: number): {
  clima: ClimaCiudadela;
  etiquetaClima: string;
} {
  if (code >= 71 && code <= 77) return { clima: 'nieve', etiquetaClima: 'Nieve' };
  if (code >= 51 || (code >= 80 && code <= 99)) {
    return { clima: 'lluvia', etiquetaClima: 'Lluvia' };
  }
  if (code >= 2 && code <= 48) return { clima: 'nublado', etiquetaClima: 'Nublado' };
  return { clima: 'soleado', etiquetaClima: 'Soleado' };
}

export async function obtenerTiempoRealMedellin(): Promise<EstadoTiempoMedellin> {
  const franja = obtenerFranjaMedellin();
  try {
    const res = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=6.2442&longitude=-75.5812&current=temperature_2m,weather_code&timezone=America%2FBogota',
      { cache: 'no-store' }
    );
    if (!res.ok) throw new Error('Error Open-Meteo');
    const data = await res.json();
    const cur = data?.current ?? {};
    const { clima, etiquetaClima } = mapearCodigoOpenMeteo(Number(cur.weather_code ?? 0));
    return {
      ...franja,
      clima,
      etiquetaClima,
      temperaturaC: typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null,
    };
  } catch {
    return {
      ...franja,
      clima: 'soleado',
      etiquetaClima: 'Despejado',
      temperaturaC: null,
    };
  }
}
