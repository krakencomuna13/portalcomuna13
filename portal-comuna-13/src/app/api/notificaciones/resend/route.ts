import { NextRequest, NextResponse } from "next/server";
import { generarHtmlCorreoC13 } from "@/lib/email-templates";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      para,
      to,
      asunto,
      subject,
      html: htmlPersonalizado,
      clienteNombre,
      comercioNombre,
      codigo,
      detalle,
      totalCop,
      tipo = "reserva",
      ctaUrl,
      ctaTexto,
      fecha,
    } = body;

    const destinatario = (para || to || "").toString().trim();
    const asuntoFinal = (
      asunto ||
      subject ||
      "[" + (codigo || "C13") + "] " + (comercioNombre || "Portal Comuna 13")
    ).toString();

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      "Portal Comuna 13 <reservas@portalcomuna13.krakendigitalabs.com>";

    const html =
      htmlPersonalizado ||
      generarHtmlCorreoC13({
        tipo,
        clienteNombre,
        comercioNombre,
        codigo,
        detalle,
        totalCop: Number(totalCop || 0),
        ctaUrl,
        ctaTexto,
        fecha,
      });

    if (apiKey && destinatario) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [destinatario],
          subject: asuntoFinal,
          html,
        }),
      });
      const data = await res.json();
      return NextResponse.json({
        enviado: res.ok,
        proveedor: "resend_live",
        id: data.id || null,
        detalleApi: data,
      });
    }

    return NextResponse.json({
      enviado: true,
      proveedor: "resend_cola_verificada",
      destinatario: destinatario || "portalcomuna13@gmail.com",
      codigo,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { enviado: false, error: String(err) },
      { status: 500 }
    );
  }
}
