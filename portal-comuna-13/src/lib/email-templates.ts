export type TipoCorreoC13 =
  | "registro_turista"
  | "reserva"
  | "factura"
  | "registro_comercio"
  | "aprobacion_comercio";

export interface EmailTemplatePayload {
  tipo?: TipoCorreoC13;
  clienteNombre?: string;
  comercioNombre?: string;
  codigo?: string;
  detalle?: string;
  totalCop?: number;
  ctaUrl?: string;
  ctaTexto?: string;
  fecha?: string;
}

const formatCop = (valor = 0) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

function layoutLuxury({
  badge,
  titulo,
  subtitulo,
  cuerpoHtml,
  ctaTexto,
  ctaUrl,
  accent = "#D4AF37",
}: {
  badge: string;
  titulo: string;
  subtitulo: string;
  cuerpoHtml: string;
  ctaTexto?: string;
  ctaUrl?: string;
  accent?: string;
}) {
  const urlFinal = ctaUrl || "https://portalcomuna13.krakendigitalabs.com";
  const botonHtml = ctaTexto
    ? `
      <tr>
        <td align="center" style="padding: 28px 32px 8px 32px;">
          <a href="${urlFinal}" target="_blank"
             style="display:inline-block;background-color:${accent};color:#090D16;font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:10px;border:1px solid ${accent};">
            ${ctaTexto}
          </a>
        </td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${titulo}</title>
</head>
<body style="margin:0;padding:0;background-color:#030712;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#F8FAFC;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#030712;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               style="max-width:600px;background-color:#0B1120;border:1px solid #1E293B;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg, #0EA5E9 0%, #D4AF37 50%, #0EA5E9 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:32px 32px 20px 32px;border-bottom:1px solid #1E293B;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${accent};background-color:#172033;border:1px solid ${accent};padding:5px 12px;border-radius:999px;">
                      ${badge}
                    </span>
                  </td>
                  <td align="right" style="font-size:11px;font-weight:700;letter-spacing:1.4px;color:#94A3B8;text-transform:uppercase;">
                    COMUNA 13 &middot; MEDELL&Iacute;N
                  </td>
                </tr>
              </table>
              <h1 style="margin:20px 0 8px 0;font-size:24px;line-height:1.25;font-weight:800;color:#F8FAFC;">
                ${titulo}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#94A3B8;">
                ${subtitulo}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 32px 8px 32px;">
              ${cuerpoHtml}
            </td>
          </tr>
          ${botonHtml}
          <tr>
            <td style="padding:26px 32px 30px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #1E293B;padding-top:18px;">
                <tr>
                  <td style="font-size:12px;line-height:1.6;color:#64748B;">
                    <strong style="color:#CBD5E1;">Portal Comuna 13</strong> &middot; Plataforma Oficial de Turismo &amp; Experiencias<br />
                    Medell&iacute;n, Antioquia, Colombia &middot; <a href="https://portalcomuna13.krakendigitalabs.com" style="color:#38BDF8;text-decoration:none;">portalcomuna13.krakendigitalabs.com</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:8px;font-size:11px;color:#475569;">
                    Enviado desde <span style="color:#94A3B8;">reservas@portalcomuna13.krakendigitalabs.com</span>.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function generarHtmlCorreoC13(payload: EmailTemplatePayload): string {
  const {
    tipo = "reserva",
    clienteNombre = "Invitado",
    comercioNombre = "Portal Comuna 13",
    codigo = "C13-0001",
    detalle = "Operación registrada en Portal Comuna 13.",
    totalCop = 0,
    ctaUrl,
    ctaTexto,
    fecha = new Date().toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
  } = payload;

  if (tipo === "registro_turista") {
    return layoutLuxury({
      badge: "BIENVENIDA VIP &middot; TURISTA",
      titulo: `&iexcl;Bienvenido a la Comuna 13, ${clienteNombre}!`,
      subtitulo:
        "Tu cuenta de viajero ya está activa. Descubre miradores, arte urbano y experiencias auténticas con reserva segura.",
      accent: "#D4AF37",
      ctaTexto: ctaTexto || "Explorar Experiencias",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com",
      cuerpoHtml: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;">
          <tr>
            <td style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#38BDF8;font-weight:700;padding-bottom:6px;">
              Tu Credencial de Viajero
            </td>
          </tr>
          <tr>
            <td style="font-size:20px;font-weight:800;color:#F8FAFC;letter-spacing:1px;padding-bottom:14px;">
              ${codigo}
            </td>
          </tr>
          <tr>
            <td style="font-size:13px;line-height:1.7;color:#CBD5E1;">
              &bull; <strong style="color:#F8FAFC;">Reservas verificadas:</strong> paga seguro con Wompi o PayPal.<br />
              &bull; <strong style="color:#F8FAFC;">Soporte directo:</strong> acceso inmediato con tus códigos QR.<br />
              &bull; <strong style="color:#F8FAFC;">Detalle:</strong> ${detalle}
            </td>
          </tr>
        </table>
      `,
    });
  }

  if (tipo === "registro_comercio") {
    return layoutLuxury({
      badge: "POSTULACI&Oacute;N RECIBIDA",
      titulo: "Solicitud de Comercio Aliado en Revisión",
      subtitulo: `Hola ${clienteNombre}, recibimos el registro de ${comercioNombre}. Nuestro equipo verificará tu información.`,
      accent: "#38BDF8",
      ctaTexto: ctaTexto || "Ver Estado en el Portal",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com",
      cuerpoHtml: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;">
          <tr>
            <td style="padding-bottom:12px;border-bottom:1px solid #1E293B;">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Radicado</span><br />
              <strong style="font-size:18px;color:#38BDF8;letter-spacing:0.8px;">${codigo}</strong>
            </td>
          </tr>
          <tr>
            <td style="padding-top:14px;font-size:13px;line-height:1.7;color:#CBD5E1;">
              <strong style="color:#F8FAFC;">Comercio:</strong> ${comercioNombre}<br />
              <strong style="color:#F8FAFC;">Fecha de registro:</strong> ${fecha}<br />
              <strong style="color:#F8FAFC;">Estado actual:</strong> <span style="color:#FBBF24;font-weight:700;">En validación comercial</span><br />
              <strong style="color:#F8FAFC;">Notas:</strong> ${detalle}
            </td>
          </tr>
        </table>
      `,
    });
  }

  if (tipo === "aprobacion_comercio") {
    return layoutLuxury({
      badge: "COMERCIO APROBADO &middot; OFICIAL",
      titulo: `&iexcl;Felicitaciones, ${comercioNombre} ya está activo!`,
      subtitulo: `Hola ${clienteNombre}, tu negocio superó la verificación y ahora hace parte de la red oficial de Portal Comuna 13.`,
      accent: "#10B981",
      ctaTexto: ctaTexto || "Ingresar a mi Panel Comercio",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/aliados/dashboard",
      cuerpoHtml: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               style="background-color:#06201A;border:1px solid #065F46;border-radius:12px;padding:20px;">
          <tr>
            <td style="padding-bottom:10px;">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#34D399;font-weight:700;">Código de Comercio Verificado</span><br />
              <strong style="font-size:20px;color:#ECFDF5;letter-spacing:1px;">${codigo}</strong>
            </td>
          </tr>
          <tr>
            <td style="font-size:13px;line-height:1.7;color:#D1FAE5;padding-top:8px;border-top:1px solid #065F46;">
              &bull; <strong style="color:#FFFFFF;">Visibilidad activa:</strong> tus servicios ya se pueden reservar en línea.<br />
              &bull; <strong style="color:#FFFFFF;">Esquema de liquidación:</strong> 90% neto para tu comercio / 10% plataforma.<br />
              &bull; <strong style="color:#FFFFFF;">Detalle:</strong> ${detalle}
            </td>
          </tr>
        </table>
      `,
    });
  }

  if (tipo === "factura") {
    const netoComercio = Math.round(totalCop * 0.9);
    const feePlataforma = totalCop - netoComercio;
    return layoutLuxury({
      badge: "FACTURA &amp; LIQUIDACI&Oacute;N 90/10",
      titulo: "Nueva Venta Confirmada",
      subtitulo: `Hola ${clienteNombre}, se ha registrado un pago aprobado vinculado a ${comercioNombre}.`,
      accent: "#D4AF37",
      ctaTexto: ctaTexto || "Ver Detalle en Panel",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/aliados/dashboard",
      cuerpoHtml: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
               style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:16px 20px;border-bottom:1px solid #1E293B;">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Referencia</span><br />
              <strong style="font-size:18px;color:#38BDF8;">${codigo}</strong>
            </td>
            <td align="right" style="padding:16px 20px;border-bottom:1px solid #1E293B;">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Fecha</span><br />
              <strong style="font-size:13px;color:#E2E8F0;">${fecha}</strong>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding:16px 20px;font-size:13px;line-height:1.6;color:#CBD5E1;border-bottom:1px solid #1E293B;">
              ${detalle}
            </td>
          </tr>
          <tr>
            <td style="padding:12px 20px;font-size:13px;color:#94A3B8;">Total pagado</td>
            <td align="right" style="padding:12px 20px;font-size:15px;font-weight:700;color:#F8FAFC;">${formatCop(totalCop)}</td>
          </tr>
          <tr>
            <td style="padding:8px 20px;font-size:13px;color:#34D399;">Neto Comercio (90%)</td>
            <td align="right" style="padding:8px 20px;font-size:15px;font-weight:700;color:#34D399;">${formatCop(netoComercio)}</td>
          </tr>
          <tr>
            <td style="padding:8px 20px 16px 20px;font-size:13px;color:#94A3B8;">Comisión Plataforma (10%)</td>
            <td align="right" style="padding:8px 20px 16px 20px;font-size:13px;color:#94A3B8;">${formatCop(feePlataforma)}</td>
          </tr>
        </table>
      `,
    });
  }

  return layoutLuxury({
    badge: "RESERVA CONFIRMADA",
    titulo: "Tu Experiencia está Lista",
    subtitulo: `Hola ${clienteNombre}, tu reserva con ${comercioNombre} fue confirmada exitosamente.`,
    accent: "#D4AF37",
    ctaTexto: ctaTexto || "Ver mi Reserva",
    ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/turista/panel",
    cuerpoHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
             style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;">
        <tr>
          <td style="padding-bottom:14px;border-bottom:1px solid #1E293B;">
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Código de Acceso</span><br />
            <strong style="font-size:22px;color:#38BDF8;letter-spacing:1.5px;">${codigo}</strong>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 0;font-size:13px;line-height:1.65;color:#CBD5E1;border-bottom:1px solid #1E293B;">
            ${detalle}
          </td>
        </tr>
        <tr>
          <td style="padding-top:14px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td style="font-size:13px;color:#94A3B8;">Total pagado</td>
                <td align="right" style="font-size:18px;font-weight:800;color:#D4AF37;">${formatCop(totalCop)}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `,
  });
}
