export type TipoCorreoC13 =
  | "registro_turista"
  | "reserva"
  | "factura"
  | "registro_comercio"
  | "aprobacion_comercio"
  | "alerta_admin_comercio";

export interface EmailTemplatePayload {
  tipo?: TipoCorreoC13;
  clienteNombre?: string;
  comercioNombre?: string;
  comercioEmail?: string;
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
  accent = "#F59E0B",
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
    ? `<tr><td align="center" style="padding:28px 32px 8px 32px;"><a href="${urlFinal}" target="_blank" style="display:inline-block;background:linear-gradient(135deg,#F59E0B 0%,#D4AF37 50%,#EC4899 100%);color:#090D16;font-size:13px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:10px;">${ctaTexto}</a></td></tr>`
    : "";

  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${titulo}</title></head><body style="margin:0;padding:0;background-color:#030712;font-family:Inter,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#F8FAFC;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#030712;padding:32px 12px;"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0B1120;border:1px solid #1E293B;border-radius:20px;overflow:hidden;"><tr><td style="height:6px;background:linear-gradient(90deg,#38BDF8 0%,#A855F7 28%,#EC4899 52%,#F59E0B 78%,#22C55E 100%);font-size:0;line-height:0;">&nbsp;</td></tr><tr><td style="padding:28px 32px 22px 32px;border-bottom:1px solid #1E293B;background:linear-gradient(180deg,#111827 0%,#0B1120 100%);"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td><span style="display:inline-block;font-size:11px;font-weight:800;letter-spacing:1.8px;text-transform:uppercase;color:${accent};background-color:#172033;border:1px solid ${accent};padding:5px 12px;border-radius:999px;">${badge}</span></td><td align="right" style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#94A3B8;text-transform:uppercase;">MEDELL&Iacute;N &middot; COLOMBIA</td></tr></table><div style="margin-top:18px;font-size:13px;font-weight:900;letter-spacing:2px;text-transform:uppercase;color:#38BDF8;">PORTAL <span style="color:#F59E0B;">COMUNA</span> <span style="color:#22C55E;">13</span></div><h1 style="margin:6px 0 8px 0;font-size:24px;line-height:1.25;font-weight:800;color:#F8FAFC;">${titulo}</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#94A3B8;">${subtitulo}</p></td></tr><tr><td style="padding:26px 32px 8px 32px;">${cuerpoHtml}</td></tr>${botonHtml}<tr><td style="padding:26px 32px 30px 32px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #1E293B;padding-top:18px;"><tr><td style="font-size:12px;line-height:1.65;color:#64748B;"><strong style="color:#E2E8F0;">Portal Comuna 13</strong> &middot; Plataforma Oficial de Turismo &amp; Experiencias<br/>Con el respaldo de <strong style="color:#D4AF37;">Kraken Digital Labs</strong> &middot; <strong style="color:#38BDF8;">RNT 232392</strong><br/>Medell&iacute;n, Antioquia, Colombia &middot; <a href="https://portalcomuna13.krakendigitalabs.com" style="color:#38BDF8;text-decoration:none;">portalcomuna13.krakendigitalabs.com</a></td></tr><tr><td style="padding-top:10px;font-size:11px;color:#475569;">Enviado desde <span style="color:#94A3B8;">reservas@portalcomuna13.krakendigitalabs.com</span>.</td></tr></table></td></tr></table></td></tr></table></body></html>`;
}

export function generarHtmlCorreoC13(payload: EmailTemplatePayload): string {
  const {
    tipo = "reserva",
    clienteNombre = "Invitado",
    comercioNombre = "Portal Comuna 13",
    comercioEmail = "",
    codigo = "C13-0001",
    detalle = "Operación registrada en Portal Comuna 13.",
    totalCop = 0,
    ctaUrl,
    ctaTexto,
    fecha = new Date().toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" }),
  } = payload;

  if (tipo === "alerta_admin_comercio") {
    return layoutLuxury({
      badge: "ACCI&Oacute;N REQUERIDA &middot; ADMIN",
      titulo: "Nuevo Comercio Pendiente de Aprobación",
      subtitulo: `El comercio ${comercioNombre} intentó ingresar y requiere tu evaluación para aprobar o rechazar su acceso.`,
      accent: "#EC4899",
      ctaTexto: ctaTexto || "Ir al Panel Superadmin",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/acceso",
      cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#1E1326;border:1px solid #831843;border-radius:12px;padding:20px;"><tr><td style="font-size:13px;line-height:1.75;color:#FCE7F3;"><strong style="color:#FFFFFF;">Comercio:</strong> ${comercioNombre}<br/><strong style="color:#FFFFFF;">Correo:</strong> ${comercioEmail || clienteNombre}<br/><strong style="color:#FFFFFF;">Radicado:</strong> <span style="color:#38BDF8;font-weight:700;">${codigo}</span><br/><strong style="color:#FFFFFF;">Fecha:</strong> ${fecha}<br/><strong style="color:#FFFFFF;">Detalle:</strong> ${detalle}</td></tr></table>`,
    });
  }

  if (tipo === "registro_turista") {
    return layoutLuxury({
      badge: "BIENVENIDA VIP &middot; TURISTA",
      titulo: `&iexcl;Bienvenido a la Comuna 13, ${clienteNombre}!`,
      subtitulo: "Tu cuenta de viajero ya está activa. Descubre miradores, escaleras eléctricas, arte urbano y experiencias auténticas con reserva segura.",
      accent: "#D4AF37",
      ctaTexto: ctaTexto || "Explorar Experiencias",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com",
      cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;"><tr><td style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#38BDF8;font-weight:700;padding-bottom:6px;">Tu Credencial de Viajero</td></tr><tr><td style="font-size:20px;font-weight:800;color:#F8FAFC;letter-spacing:1px;padding-bottom:14px;">${codigo}</td></tr><tr><td style="font-size:13px;line-height:1.7;color:#CBD5E1;">&bull; <strong style="color:#F8FAFC;">Reservas verificadas:</strong> paga seguro con Wompi o PayPal.<br/>&bull; <strong style="color:#F8FAFC;">Soporte directo:</strong> acceso inmediato con tus códigos QR.<br/>&bull; <strong style="color:#F8FAFC;">Detalle:</strong> ${detalle}</td></tr></table>`,
    });
  }

  if (tipo === "registro_comercio") {
    return layoutLuxury({
      badge: "EVALUACI&Oacute;N EN PROCESO",
      titulo: "Tu Comercio será Evaluado",
      subtitulo: `Hola ${clienteNombre}, recibimos la solicitud de ${comercioNombre}. Nuestro equipo de Kraken Digital Labs revisará tu perfil antes de habilitar tu panel.`,
      accent: "#38BDF8",
      ctaTexto: ctaTexto || "Ver Estado en el Portal",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/acceso",
      cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;"><tr><td style="padding-bottom:12px;border-bottom:1px solid #1E293B;"><span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Radicado</span><br/><strong style="font-size:18px;color:#38BDF8;letter-spacing:0.8px;">${codigo}</strong></td></tr><tr><td style="padding-top:14px;font-size:13px;line-height:1.7;color:#CBD5E1;"><strong style="color:#F8FAFC;">Comercio:</strong> ${comercioNombre}<br/><strong style="color:#F8FAFC;">Fecha de solicitud:</strong> ${fecha}<br/><strong style="color:#F8FAFC;">Estado actual:</strong> <span style="color:#FBBF24;font-weight:700;">Pendiente de evaluación y aprobación</span><br/><strong style="color:#F8FAFC;">Notas:</strong> ${detalle}</td></tr></table>`,
    });
  }

  if (tipo === "aprobacion_comercio") {
    return layoutLuxury({
      badge: "COMERCIO APROBADO &middot; OFICIAL",
      titulo: `&iexcl;Felicitaciones, ${comercioNombre} ya está activo!`,
      subtitulo: `Hola ${clienteNombre}, tu negocio superó la evaluación y ahora hace parte de la red oficial de Portal Comuna 13.`,
      accent: "#22C55E",
      ctaTexto: ctaTexto || "Ingresar a mi Panel Comercio",
      ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/aliados/dashboard",
      cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#06201A;border:1px solid #065F46;border-radius:12px;padding:20px;"><tr><td style="padding-bottom:10px;"><span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#34D399;font-weight:700;">Código de Comercio Verificado</span><br/><strong style="font-size:20px;color:#ECFDF5;letter-spacing:1px;">${codigo}</strong></td></tr><tr><td style="font-size:13px;line-height:1.7;color:#D1FAE5;padding-top:8px;border-top:1px solid #065F46;">&bull; <strong style="color:#FFFFFF;">Visibilidad activa:</strong> tus servicios ya se pueden reservar en línea.<br/>&bull; <strong style="color:#FFFFFF;">Esquema de liquidación:</strong> 90% neto para tu comercio / 10% plataforma.<br/>&bull; <strong style="color:#FFFFFF;">Detalle:</strong> ${detalle}</td></tr></table>`,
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
      cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;overflow:hidden;"><tr><td style="padding:16px 20px;border-bottom:1px solid #1E293B;"><span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Referencia</span><br/><strong style="font-size:18px;color:#38BDF8;">${codigo}</strong></td><td align="right" style="padding:16px 20px;border-bottom:1px solid #1E293B;"><span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Fecha</span><br/><strong style="font-size:13px;color:#E2E8F0;">${fecha}</strong></td></tr><tr><td colspan="2" style="padding:16px 20px;font-size:13px;line-height:1.6;color:#CBD5E1;border-bottom:1px solid #1E293B;">${detalle}</td></tr><tr><td style="padding:12px 20px;font-size:13px;color:#94A3B8;">Total pagado</td><td align="right" style="padding:12px 20px;font-size:15px;font-weight:700;color:#F8FAFC;">${formatCop(totalCop)}</td></tr><tr><td style="padding:8px 20px;font-size:13px;color:#34D399;">Neto Comercio (90%)</td><td align="right" style="padding:8px 20px;font-size:15px;font-weight:700;color:#34D399;">${formatCop(netoComercio)}</td></tr><tr><td style="padding:8px 20px 16px 20px;font-size:13px;color:#94A3B8;">Comisión Plataforma (10%)</td><td align="right" style="padding:8px 20px 16px 20px;font-size:13px;color:#94A3B8;">${formatCop(feePlataforma)}</td></tr></table>`,
    });
  }

  return layoutLuxury({
    badge: "RESERVA CONFIRMADA",
    titulo: "Tu Experiencia está Lista",
    subtitulo: `Hola ${clienteNombre}, tu reserva con ${comercioNombre} fue confirmada exitosamente.`,
    accent: "#D4AF37",
    ctaTexto: ctaTexto || "Ver mi Reserva",
    ctaUrl: ctaUrl || "https://portalcomuna13.krakendigitalabs.com/turista/panel",
    cuerpoHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:20px;"><tr><td style="padding-bottom:14px;border-bottom:1px solid #1E293B;"><span style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#94A3B8;">Código de Acceso</span><br/><strong style="font-size:22px;color:#38BDF8;letter-spacing:1.5px;">${codigo}</strong></td></tr><tr><td style="padding:14px 0;font-size:13px;line-height:1.65;color:#CBD5E1;border-bottom:1px solid #1E293B;">${detalle}</td></tr><tr><td style="padding-top:14px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="font-size:13px;color:#94A3B8;">Total pagado</td><td align="right" style="font-size:18px;font-weight:800;color:#D4AF37;">${formatCop(totalCop)}</td></tr></table></td></tr></table>`,
  });
}
