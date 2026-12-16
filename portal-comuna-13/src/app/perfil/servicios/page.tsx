"use client";
import EstudioPlanoPropiedad from '@/components/planos/EstudioPlanoPropiedad';

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import "@/lib/firebase/config";
import { useGobernanzaCiudadela } from "@/data/gobernanzaCiudadela";
import { useParcelas3D } from "@/data/parcelas3D";

const SUPERADMIN_EMAIL = "portalcomuna13@gmail.com";

export default function PerfilServiciosAfiliadoPage() {
  const router = useRouter();
  const { parcelas } = useParcelas3D();
  const { estado, actualizarPerfil } = useGobernanzaCiudadela();

  const [user, setUser] = useState<User | null>(null);
  const [verificando, setVerificando] = useState(true);
  const [parcelaAdminId, setParcelaAdminId] = useState<string>("P-01");
  const [solicitudMsg, setSolicitudMsg] = useState<string>("");

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace("/acceso?redirect=/perfil/servicios");
        return;
      }
      setUser(currentUser);
      setVerificando(false);
    });
    return () => unsub();
  }, [router]);

  const esSuperadmin =
    (user?.email || "").toLowerCase() === SUPERADMIN_EMAIL;

  // Cada comercio queda vinculado solo a su propia parcela segun su correo o por defecto P-01
  const parcelaPropiaId = useMemo(() => {
    if (esSuperadmin) return parcelaAdminId;
    const emailUser = (user?.email || "").toLowerCase();
    const match = estado.perfiles.find((p) => {
      const anyP = p as unknown as Record<string, string>;
      return (anyP.email || anyP.correo || "").toLowerCase() === emailUser;
    });
    return match?.parcelaId || "P-01";
  }, [esSuperadmin, parcelaAdminId, estado.perfiles, user]);

  const perfil = useMemo(
    () =>
      estado.perfiles.find((p) => p.parcelaId === parcelaPropiaId) ??
      estado.perfiles[0] ??
      null,
    [estado.perfiles, parcelaPropiaId]
  );

  const parcela = useMemo(
    () => parcelas.find((p) => p.id === perfil?.parcelaId) ?? null,
    [parcelas, perfil]
  );

  const membresia = useMemo(
    () => estado.membresias.find((m) => m.id === perfil?.membresiaId) ?? null,
    [estado.membresias, perfil]
  );

  const formatCOP = (v: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(v);

  const solicitarServicio = (nombreServicio: string) => {
    if (!perfil) return;
    actualizarPerfil(perfil.parcelaId, (prev) => ({
      ...prev,
      notasSuperadmin: "Solicitud del comercio: activar " + nombreServicio,
    }));
    setSolicitudMsg("Solicitud enviada correctamente para activar: " + nombreServicio);
  };

  if (verificando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
        Verificando perfil del comercio...
      </div>
    );
  }

  const pExtra = (perfil || {}) as unknown as Record<string, string>;
  const nombreNegocio =
    pExtra.nombreNegocio ||
    pExtra.titular ||
    parcela?.diseno?.textoNeon || parcela?.id ||
    user?.displayName ||
    "Comercio Aliado Comuna 13";
  const rutNegocio = pExtra.rut || pExtra.nit || "901.413.013-8";
  const whatsappNegocio =
    pExtra.whatsapp || pExtra.telefono || "3137306884";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
              {esSuperadmin ? "VISTA GUARDIAN · PROPIEDADES" : "MI LOCAL · SERVICIOS Y PERFIL"}
            </span>
            <h1 className="mt-1 text-xl font-bold text-white">
              Estado de Servicios e Infraestructura
            </h1>
            <p className="text-xs text-slate-400">
              Informacion privada del establecimiento vinculado
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/aliados/dashboard"
              className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Volver a Panel Comercio
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Mapa 3D
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-6">
        {/* Selector de propiedades VISIBLE SOLO PARA EL GUARDIAN */}
        {esSuperadmin && (
          <section className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4">
            <label className="block text-xs font-bold uppercase text-amber-300">
              Selector de Propiedad (Exclusivo Guardian)
            </label>
            <select
              value={parcelaAdminId}
              onChange={(e) => setParcelaAdminId(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {estado.perfiles.map((p) => (
                <option key={p.parcelaId} value={p.parcelaId}>
                  {p.parcelaId}
                </option>
              ))}
            </select>
          </section>
        )}

        {/* Tarjeta del Comercio: SOLO Nombre, RUT y WhatsApp/Telefono */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase text-amber-400">
                Ficha Privada del Comercio ({perfil?.parcelaId || "P-01"})
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-white">
                {nombreNegocio}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              Conectado en vivo
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <span className="text-[11px] font-bold uppercase text-slate-400">
                Nombre del Comercio
              </span>
              <p className="mt-1 text-sm font-bold text-white">{nombreNegocio}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <span className="text-[11px] font-bold uppercase text-slate-400">
                RUT / NIT
              </span>
              <p className="mt-1 text-sm font-bold text-white">{rutNegocio}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <span className="text-[11px] font-bold uppercase text-slate-400">
                WhatsApp / Telefono
              </span>
              <p className="mt-1 text-sm font-bold text-emerald-400">
                +57 {whatsappNegocio}
              </p>
            </div>
          </div>

          {membresia && (
            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-300">
              Plan vinculado: <strong className="text-white">{membresia.nombre}</strong> · Tarifa mensual:{" "}
              <strong className="text-amber-300">{formatCOP(membresia.precioMensual)}</strong>
            </div>
          )}
        </section>

        {/* Solicitud de servicios adicionales */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h3 className="text-sm font-bold text-white">
            Solicitar Activacion de Servicios para mi Local
          </h3>
          {solicitudMsg && (
            <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-xs font-semibold text-emerald-300">
              {solicitudMsg}
            </div>
          )}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              "Internet Fibra 600 Mbps",
              "Datafono NFC / QR Express",
              "Destacado en Vitrina 3D",
            ].map((srv) => (
              <button
                key={srv}
                type="button"
                onClick={() => solicitarServicio(srv)}
                className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-left text-xs font-semibold text-white transition hover:border-amber-400 hover:bg-slate-900"
              >
                <span className="block text-amber-400">+ Solicitar</span>
                <span className="mt-1 block text-sm">{srv}</span>
              </button>
            ))}
          </div>
        </section>
        <div className="mb-6 rounded-3xl border border-amber-500/40 bg-slate-900/95 p-5 shadow-2xl">
        <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-300">
          Suscripciones B2B · Comisiones y Patrocinios (Portal Comuna 13)
        </span>
        <h2 className="mt-2 text-lg font-black text-white">Planes Comerciales, Medios LED y Patrocinios 6 Meses</h2>
        <p className="text-xs text-slate-400">Comisiones por conversión: 5% por Lead WhatsApp · 10% por Gestión de Reservas en pasarela.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-5 text-xs">
          {[
            { nombre: "Plan Básico", cop: "$30.000 COP / mes", usd: "$7 USD", ben: "Perfil destacado y presencia en buscador." },
            { nombre: "Plan Premium", cop: "$85.000 COP / mes", usd: "$20 USD", ben: "Prioridad en búsquedas, estadísticas y botón directo WhatsApp." },
            { nombre: "Plan Elite", cop: "$150.000 COP / mes", usd: "$35 USD", ben: "Gestión de reservas, CRM, pantallas LED y blog/redes." },
            { nombre: "Patrocinio Experiencia Local", cop: "$600.000 COP / 6 meses", usd: "~$145 USD", ben: "Banner lateral en Tours/Gastronomía/Arte + Newsletter." },
            { nombre: "Patrocinio Comuna VIP", cop: "$1.200.000 COP / 6 meses", usd: "~$285 USD", ben: "Banner principal en Home + 3 artículos clave + Reporte mensual." },
          ].map((plan, idx) => (
            <div key={idx} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-3.5">
              <div>
                <p className="font-black text-amber-300">{plan.nombre}</p>
                <p className="mt-1 text-sm font-black text-white">{plan.cop}</p>
                <p className="text-[11px] text-emerald-400">{plan.usd}</p>
                <p className="mt-2 text-[11px] text-slate-300">{plan.ben}</p>
              </div>
              <button
                type="button"
                onClick={() => setSolicitudMsg("✓ Suscripción seleccionada (" + plan.nombre + " - " + plan.cop + "). Procede al pago Wompi/PayPal para activar medios.")}
                className="mt-3 w-full rounded-xl bg-amber-400 px-3 py-1.5 font-black text-slate-950 hover:bg-amber-300"
              >
                Activar Suscripción
              </button>
            </div>
          ))}
        </div>
      </div>
      <EstudioPlanoPropiedad propiedadId="P-01" tituloPropiedad="Propiedad & Local Comuna 13" />
      </main>
    </div>
  );
}
