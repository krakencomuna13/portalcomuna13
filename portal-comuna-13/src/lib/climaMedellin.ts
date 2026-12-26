export type AmbienteCiudadela = 'madrugada' | 'dia' | 'atardecer' | 'noche';
export type ClimaCiudadela = 'soleado' | 'nublado' | 'lluvia' | 'nieve';

export interface EstadoTiempoMedellin {
  ambiente: AmbienteCiudadela;
  clima: ClimaCiudadela;
  fechaTexto: string;
  horaTexto: string;
  temperaturaC: number | null;
  dolarCop: number | null;
  etiquetaAmbiente: string;
  etiquetaClima: string;
}

export function obtenerFranjaMedellin(fecha = new Date()): {
  ambiente: AmbienteCiudadela;
  fechaTexto: string;
  horaTexto: string;
  etiquetaAmbiente: string;
} {
  const fechaTexto = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(fecha);

  const horaTexto = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(fecha);

  const [hStr, mStr] = horaTexto.split(':');
  const totalMin = Number(hStr) * 60 + Number(mStr);

  if (totalMin < 360) return { ambiente: 'madrugada', fechaTexto, horaTexto, etiquetaAmbiente: 'Madrugada' };
  if (totalMin < 960) return { ambiente: 'dia', fechaTexto, horaTexto, etiquetaAmbiente: 'Día' };
  if (totalMin < 1110) return { ambiente: 'atardecer', fechaTexto, horaTexto, etiquetaAmbiente: 'Tarde' };
  return { ambiente: 'noche', fechaTexto, horaTexto, etiquetaAmbiente: 'Noche' };
}

export function mapearCodigoOpenMeteo(code: number): {
  clima: ClimaCiudadela;
  etiquetaClima: string;
} {
  if (code >= 71 && code <= 77) return { clima: 'nieve', etiquetaClima: 'Nieve' };
  if (code >= 51 || (code >= 80 && code <= 99)) return { clima: 'lluvia', etiquetaClima: 'Lluvia' };
  if (code >= 2 && code <= 48) return { clima: 'nublado', etiquetaClima: 'Nublado' };
  return { clima: 'soleado', etiquetaClima: 'Soleado' };
}

export async function obtenerTiempoRealMedellin(): Promise<EstadoTiempoMedellin> {
  const franja = obtenerFranjaMedellin();
  let temperaturaC: number | null = null;
  let clima: ClimaCiudadela = 'soleado';
  let etiquetaClima = 'Despejado';
  let dolarCop: number | null = null;

  try {
    const [resClima, resDolar] = await Promise.allSettled([
      fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=6.2442&longitude=-75.5812&current=temperature_2m,weather_code&timezone=America%2FBogota',
        { cache: 'no-store' }
      ),
      fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }),
    ]);

    if (resClima.status === 'fulfilled' && resClima.value.ok) {
      const data = await resClima.value.json();
      const cur = data?.current ?? {};
      const mapped = mapearCodigoOpenMeteo(Number(cur.weather_code ?? 0));
      clima = mapped.clima;
      etiquetaClima = mapped.etiquetaClima;
      if (typeof cur.temperature_2m === 'number') temperaturaC = Math.round(cur.temperature_2m);
    }

    if (resDolar.status === 'fulfilled' && resDolar.value.ok) {
      const fx = await resDolar.value.json();
      const rate = fx?.rates?.COP;
      if (typeof rate === 'number' && rate > 0) dolarCop = Math.round(rate);
    }
  } catch {
    // Mantiene valores por defecto seguros
  }

  return {
    ...franja,
    clima,
    etiquetaClima,
    temperaturaC,
    dolarCop,
  };
}
