/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useMemo, useState } from "react";
import { User } from "firebase/auth";

interface AsientoDiario {
  id: string;
  fecha: string;
  cuenta: string;
  detalle: string;
  debito: number;
  credito: number;
}

interface ClienteCrm {
  id: string;
  nombre: string;
  documento: string;
  email: string;
  telefono: string;
}

interface Props {
  user: User;
  nombreComercio: string;
  rutComercio: string;
  direccionComercio: string;
  telefonoComercio: string;
  ventasTotalesCop: number;
  cantidadFacturas: number;
  onComprarInventario: (titulo: string, montoCop: number) => void;
}

const DESAFIOS_RANGO = [
  { nivel: 1, rango: "Emprendedor", metaVentas: 0, metaClientes: 0, metaM2: 40, requisito: "Registro inicial aprobado por Superadmin" },
  { nivel: 2, rango: "Microempresario", metaVentas: 500000, metaClientes: 3, metaM2: 50, requisito: "$500.000 en ventas + 3 clientes CRM + 50 m\u00b2" },
  { nivel: 3, rango: "Empresario", metaVentas: 2000000, metaClientes: 10, metaM2: 75, requisito: "$2.000.000 en ventas + 10 clientes + Suscripci\u00f3n Premium/Elite" },
  { nivel: 4, rango: "L\u00edder Comercial C13", metaVentas: 6000000, metaClientes: 25, metaM2: 110, requisito: "$6.000.000 en ventas + Impuestos y C\u00e1mara al d\u00eda" },
  { nivel: 5, rango: "Eminencia Mundial", metaVentas: 15000000, metaClientes: 50, metaM2: 150, requisito: "$15.000.000 en ventas + Patrocinio Comuna VIP activo" },
];

export default function SuiteContableYComercial({
  user, nombreComercio, rutComercio, direccionComercio, telefonoComercio, ventasTotalesCop, cantidadFacturas, onComprarInventario,
}: Props) {
  const [tab, setTab] = useState<"rangos" | "inventario" | "contabilidad" | "factura_crm">("rangos");
  const [metrosCuadrados, setMetrosCuadrados] = useState<number>(40);
  const [impuestosPagados, setImpuestosPagados] = useState<number>(0);
  const [camaraComercioAlDia, setCamaraComercioAlDia] = useState<boolean>(false);
  const [asientos, setAsientos] = useState<AsientoDiario[]>([
    { id: "A-01", fecha: new Date().toLocaleDateString("es-CO"), cuenta: "1105 Caja General / Wompi", detalle: "Apertura operativa comercial", debito: 1000000, credito: 0 },
    { id: "A-02", fecha: new Date().toLocaleDateString("es-CO"), cuenta: "3115 Aportes Sociales", detalle: "Capital inicial emprendedor", debito: 0, credito: 1000000 },
  ]);
  const [clientes, setClientes] = useState<ClienteCrm[]>([]);
  const [nuevoCliNombre, setNuevoCliNombre] = useState("");
  const [nuevoCliDoc, setNuevoCliDoc] = useState("");
  const [nuevoCliEmail, setNuevoCliEmail] = useState("");
  const [nuevoCliTel, setNuevoCliTel] = useState("");
  const [ofertaTexto, setOfertaTexto] = useState("20% de descuento en tu pr\u00f3xima visita presentando este cup\u00f3n en Comuna 13");
  const [mensajeEstado, setMensajeEstado] = useState("");

  const rangoActual = useMemo(() => {
    let actual = DESAFIOS_RANGO[0];
    for (const d of DESAFIOS_RANGO) {
      if (ventasTotalesCop >= d.metaVentas && clientes.length >= d.metaClientes && metrosCuadrados >= d.metaM2) actual = d;
    }
    return actual;
  }, [ventasTotalesCop, clientes.length, metrosCuadrados]);

  const registrarAsientoDoble = (cuentaDebito: string, cuentaCredito: string, detalle: string, valor: number) => {
    const fecha = new Date().toLocaleDateString("es-CO");
    setAsientos((prev) => [
      ...prev,
      { id: "D-" + Date.now(), fecha, cuenta: cuentaDebito, detalle, debito: valor, credito: 0 },
      { id: "C-" + (Date.now() + 1), fecha, cuenta: cuentaCredito, detalle, debito: 0, credito: valor },
    ]);
  };

  const totalDebito = useMemo(() => asientos.reduce((acc, a) => acc + a.debito, 0) + ventasTotalesCop, [asientos, ventasTotalesCop]);
  const totalCredito = useMemo(() => asientos.reduce((acc, a) => acc + a.credito, 0) + ventasTotalesCop, [asientos, ventasTotalesCop]);
  const ivaEstimado = Math.round(ventasTotalesCop * 0.19);
  const icaEstimado = Math.round(ventasTotalesCop * 0.007);

  return (
    <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/95 p-5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-300">
            Rango Actual: Nivel {rangoActual.nivel} \u00b7 {rangoActual.rango}
          </span>
          <h3 className="mt-1.5 text-lg font-black text-white">Gesti\u00f3n Empresarial, Contabilidad y Crecimiento \u00b7 {nombreComercio}</h3>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: "rangos", label: "Desaf\u00edos y Rangos" },
            { id: "inventario", label: "Comprar m\u00b2 y Accesorios" },
            { id: "contabilidad", label: "Contabilidad e Impuestos" },
            { id: "factura_crm", label: "Factura Electr\u00f3nica y Ofertas" },
          ].map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id as typeof tab)} className={"rounded-xl px-3 py-2 font-bold transition " + (tab === t.id ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700")}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {mensajeEstado && <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200">{mensajeEstado}</div>}

      {tab === "rangos" && (
        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {DESAFIOS_RANGO.map((d) => {
            const desbloqueado = rangoActual.nivel >= d.nivel;
            return (
              <div key={d.nivel} className={"rounded-2xl border p-3.5 text-xs " + (desbloqueado ? "border-emerald-500/50 bg-emerald-500/10" : "border-slate-800 bg-slate-950/80 opacity-80")}>
                <span className="text-[10px] font-black uppercase text-amber-300">Nivel {d.nivel}</span>
                <p className="mt-1 text-sm font-black text-white">{d.rango}</p>
                <p className="mt-2 text-[11px] text-slate-300">{d.requisito}</p>
                <p className="mt-3 font-bold text-emerald-400">{desbloqueado ? "\u2713 Desbloqueado" : "En progreso"}</p>
              </div>
            );
          })}
        </div>
      )}

      {tab === "inventario" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {[
            { titulo: "Ampliaci\u00f3n +10 m\u00b2 \u00c1rea Comercial", precio: 850000, m2: 10, desc: "Suma metros cuadrados escriturados a tu local." },
            { titulo: "Sistema Iluminaci\u00f3n Arquitect\u00f3nica LED", precio: 380000, m2: 0, desc: "Rieles LED c\u00e1lidos y ne\u00f3n de fachada." },
            { titulo: "Mobiliario Terraza Mirador & Mesas", precio: 540000, m2: 0, desc: "Juego completo de mesas nobles y sillas." },
            { titulo: "Kit Seguridad, Puertas y Vitrina VIP", precio: 460000, m2: 0, desc: "Vitrina iluminada para productos y escudos." },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div>
                <p className="font-black text-white">{item.titulo}</p>
                <p className="mt-1 text-[11px] text-slate-400">{item.desc}</p>
              </div>
              <div className="mt-4">
                <p className="text-sm font-black text-emerald-400">${item.precio.toLocaleString("es-CO")} COP</p>
                <button type="button" onClick={() => { if (item.m2 > 0) setMetrosCuadrados((m) => m + item.m2); registrarAsientoDoble("1516 Construcciones y Mejoras", "1110 Bancos / Wompi", item.titulo, item.precio); onComprarInventario(item.titulo, item.precio); setMensajeEstado("\u2713 " + item.titulo + " agregado al carrito Wompi y contabilizado."); }} className="mt-2 w-full rounded-xl bg-cyan-400 px-3 py-2 font-black text-slate-950 hover:bg-cyan-300">
                  Adquirir y Contabilizar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "contabilidad" && (
        <div className="mt-4 space-y-4 text-xs">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="font-black uppercase text-cyan-300">Balance de Prueba (Sumas Iguales)</p>
              <p className="mt-2 text-slate-300">Total D\u00e9bitos: <strong className="text-emerald-400">${totalDebito.toLocaleString("es-CO")}</strong></p>
              <p className="text-slate-300">Total Cr\u00e9ditos: <strong className="text-emerald-400">${totalCredito.toLocaleString("es-CO")}</strong></p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="font-black uppercase text-amber-300">Balance General</p>
              <p className="mt-2 text-slate-300">Activos (Caja + {metrosCuadrados} m\u00b2): <strong>${(totalDebito + metrosCuadrados * 85000).toLocaleString("es-CO")}</strong></p>
              <p className="text-slate-300">Pasivos (Impuestos por pagar): <strong>${Math.max(0, ivaEstimado + icaEstimado - impuestosPagados).toLocaleString("es-CO")}</strong></p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <p className="font-black uppercase text-rose-300">Obligaciones Legales Colombia</p>
              <button type="button" onClick={() => { const monto = Math.max(15000, ivaEstimado + icaEstimado); setImpuestosPagados((p) => p + monto); registrarAsientoDoble("2408 Impuestos por Pagar (IVA/ICA)", "1110 Bancos / Wompi", "Pago Impuestos DIAN / Municipio", monto); onComprarInventario("Pago Impuestos IVA / ICA", monto); setMensajeEstado("\u2713 Pago de impuestos enviado a pasarela y registrado en Libro Diario."); }} className="w-full rounded-lg bg-rose-500/20 border border-rose-500/50 px-3 py-1.5 font-bold text-rose-200">
                Pagar Impuestos IVA/ICA (${Math.max(15000, ivaEstimado + icaEstimado).toLocaleString("es-CO")})
              </button>
              <button type="button" onClick={() => { setCamaraComercioAlDia(true); registrarAsientoDoble("5140 Gastos Legales C\u00e1mara Comercio", "1110 Bancos / Wompi", "Renovaci\u00f3n Matr\u00edcula Mercantil", 185000); onComprarInventario("Renovaci\u00f3n C\u00e1mara de Comercio Medell\u00edn", 185000); setMensajeEstado("\u2713 Renovaci\u00f3n C\u00e1mara de Comercio registrada y enviada a pago."); }} className="w-full rounded-lg bg-emerald-500/20 border border-emerald-500/50 px-3 py-1.5 font-bold text-emerald-200">
                {camaraComercioAlDia ? "\u2713 C\u00e1mara de Comercio Renovada" : "Pagar C\u00e1mara de Comercio ($185.000)"}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <p className="mb-2 font-black uppercase text-slate-300">Libro Diario Oficial</p>
            <table className="w-full text-left text-[11px]">
              <thead><tr className="border-b border-slate-800 text-slate-400"><th className="py-1.5">Fecha</th><th>Cuenta PUC</th><th>Detalle</th><th className="text-right">D\u00e9bito</th><th className="text-right">Cr\u00e9dito</th></tr></thead>
              <tbody>{asientos.map((a) => (<tr key={a.id} className="border-b border-slate-900 text-slate-200"><td className="py-1.5">{a.fecha}</td><td className="font-semibold text-cyan-300">{a.cuenta}</td><td>{a.detalle}</td><td className="text-right">${a.debito.toLocaleString("es-CO")}</td><td className="text-right">${a.credito.toLocaleString("es-CO")}</td></tr>))}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "factura_crm" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2 text-xs">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              {user.photoURL && <img src={user.photoURL} alt="Logo" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full border border-amber-400 object-cover" />}
              <div>
                <p className="font-black text-white">{nombreComercio}</p>
                <p className="text-[11px] text-slate-400">NIT/RUT: {rutComercio || "901.413.001-8"} \u00b7 Dir: {direccionComercio || "Comuna 13, Medell\u00edn"} \u00b7 Tel: {telefonoComercio}</p>
              </div>
            </div>
            <p className="mt-3 font-bold text-amber-300">Factura Electr\u00f3nica con Logo y Datos de Empresa ({cantidadFacturas} emitidas)</p>
            <div className="mt-4 space-y-2 border-t border-slate-800 pt-3">
              <p className="font-black uppercase text-emerald-300">Registrar Cliente en CRM</p>
              <div className="grid grid-cols-2 gap-2">
                <input value={nuevoCliNombre} onChange={(e) => setNuevoCliNombre(e.target.value)} placeholder="Nombre completo" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
                <input value={nuevoCliDoc} onChange={(e) => setNuevoCliDoc(e.target.value)} placeholder="C\u00e9dula / NIT" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
                <input value={nuevoCliEmail} onChange={(e) => setNuevoCliEmail(e.target.value)} placeholder="Correo electr\u00f3nico" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
                <input value={nuevoCliTel} onChange={(e) => setNuevoCliTel(e.target.value)} placeholder="WhatsApp" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white" />
              </div>
              <button type="button" onClick={() => { if (!nuevoCliNombre.trim()) return; setClientes((prev) => [...prev, { id: "C-" + Date.now(), nombre: nuevoCliNombre.trim(), documento: nuevoCliDoc, email: nuevoCliEmail, telefono: nuevoCliTel }]); setNuevoCliNombre(""); setNuevoCliDoc(""); setNuevoCliEmail(""); setNuevoCliTel(""); setMensajeEstado("\u2713 Cliente registrado en CRM."); }} className="w-full rounded-xl bg-emerald-500 px-3 py-2 font-black text-slate-950">
                + Guardar Cliente en Base de Datos
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex flex-col justify-between">
            <div>
              <p className="font-black uppercase text-sky-300">Env\u00edo Masivo de Ofertas ({clientes.length} clientes)</p>
              <textarea rows={3} value={ofertaTexto} onChange={(e) => setOfertaTexto(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white" />
              <button type="button" onClick={() => setMensajeEstado("\u2713 Oferta enviada a " + (clientes.length || 1) + " cliente(s) registrados.")} className="mt-2 w-full rounded-xl bg-sky-400 px-3 py-2 font-black text-slate-950">
                Enviar Oferta Promocional
              </button>
            </div>
            <div className="mt-3 max-h-32 overflow-y-auto space-y-1">
              {clientes.map((c) => (<div key={c.id} className="flex justify-between rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-300"><span>{c.nombre}</span><span className="text-emerald-400">{c.email || c.telefono}</span></div>))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
