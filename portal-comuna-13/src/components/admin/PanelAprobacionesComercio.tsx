"use client";

import React, { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

interface ComercioSolicitud {
  email: string;
  nombre: string;
  estado: "pendiente_aprobacion" | "aprobado" | "suspendido" | "rechazado";
  nivel?: number;
  rango?: string;
}

export default function PanelAprobacionesComercio({
  superadminEmail = "portalcomuna13@gmail.com",
}: {
  superadminEmail?: string;
}) {
  const [solicitudes, setSolicitudes] = useState<ComercioSolicitud[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "comercios_c13"),
      (snap) => {
        const rows: ComercioSolicitud[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            email: (data.email || d.id).toString().toLowerCase(),
            nombre: String(data.nombre || d.id.split("@")[0]),
            estado: (data.estado || "pendiente_aprobacion") as ComercioSolicitud["estado"],
            nivel: Number(data.nivel || 1),
            rango: String(data.rango || "Emprendedor"),
          };
        });
        setSolicitudes(rows);
        setCargando(false);
      },
      () => setCargando(false)
    );
    return () => unsub();
  }, []);

  const notificarComercio = (
    email: string,
    nombre: string,
    accion: "aprobado" | "suspendido" | "eliminado"
  ) => {
    const esAprobado = accion === "aprobado";
    fetch("/api/notificaciones/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        para: email,
        asunto: esAprobado
          ? "¡Tu comercio ha sido aprobado en Portal Comuna 13!"
          : accion === "suspendido"
          ? "Tu comercio ha sido suspendido temporalmente — Portal Comuna 13"
          : "Tu registro de comercio ha sido eliminado — Portal Comuna 13",
        clienteNombre: nombre,
        comercioNombre: nombre,
        comercioEmail: email,
        codigo: esAprobado ? "ALIADO-C13" : accion.toUpperCase(),
        detalle: esAprobado
          ? "Tu comercio ya está activo en Portal Comuna 13. Puedes iniciar sesión en /aliados/dashboard."
          : accion === "suspendido"
          ? "Tu acceso comercial fue suspendido temporalmente por el equipo administrador."
          : "Tu solicitud/registro comercial fue eliminado por el equipo administrador.",
        tipo: esAprobado ? "aprobacion_comercio" : "registro_comercio",
      }),
    }).catch(() => {});
  };

  const cambiarEstado = async (
    s: ComercioSolicitud,
    nuevoEstado: "aprobado" | "suspendido"
  ) => {
    setProcesando(s.email);
    setMensaje("");
    try {
      await updateDoc(doc(db, "comercios_c13", s.email), {
        estado: nuevoEstado,
        actualizadoPor: superadminEmail,
      });
      notificarComercio(s.email, s.nombre, nuevoEstado);
      setMensaje(`✓ ${s.nombre} (${s.email}) ahora está: ${nuevoEstado.toUpperCase()}`);
    } catch {
      setMensaje(`Error actualizando a ${s.email} en Firestore.`);
    } finally {
      setProcesando(null);
    }
  };

  const eliminarComercio = async (s: ComercioSolicitud) => {
    if (
      !window.confirm(
        `¿Seguro que deseas ELIMINAR el comercio ${s.nombre} (${s.email})? Esta acción es irreversible.`
      )
    ) {
      return;
    }
    setProcesando(s.email);
    setMensaje("");
    try {
      await deleteDoc(doc(db, "comercios_c13", s.email));
      notificarComercio(s.email, s.nombre, "eliminado");
      setMensaje(`✓ ${s.nombre} (${s.email}) fue eliminado de Firestore.`);
    } catch {
      setMensaje(`Error eliminando a ${s.email} en Firestore.`);
    } finally {
      setProcesando(null);
    }
  };

  const pendientes = solicitudes.filter((s) => s.estado === "pendiente_aprobacion").length;

  return (
    <section className="mb-6 rounded-3xl border border-amber-500/40 bg-slate-900/95 p-5 text-xs shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[10px] font-black uppercase text-amber-300">
            Firestore en vivo &middot; comercios_c13
          </span>
          <h3 className="mt-1.5 text-base font-black text-white">
            Gestión de Comercios ({pendientes} pendientes / {solicitudes.length} total)
          </h3>
        </div>
      </div>

      {mensaje && (
        <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-200">
          {mensaje}
        </div>
      )}

      {cargando ? (
        <p className="mt-3 text-slate-400">Cargando comercios desde Firestore...</p>
      ) : solicitudes.length === 0 ? (
        <p className="mt-3 text-slate-400">No hay comercios registrados aún.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2">Comercio</th>
                <th>Correo Gmail</th>
                <th>Estado</th>
                <th>Rango</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((s) => (
                <tr key={s.email} className="border-b border-slate-800/70 text-slate-200">
                  <td className="py-2.5 font-bold text-white">{s.nombre}</td>
                  <td className="text-cyan-300">{s.email}</td>
                  <td>
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[10px] font-black uppercase " +
                        (s.estado === "aprobado"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : s.estado === "suspendido"
                          ? "bg-amber-500/20 text-amber-300"
                          : s.estado === "rechazado"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-sky-500/20 text-sky-300")
                      }
                    >
                      {s.estado}
                    </span>
                  </td>
                  <td>Nivel {s.nivel} &middot; {s.rango}</td>
                  <td className="space-x-1.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={procesando === s.email || s.estado === "aprobado"}
                      onClick={() => cambiarEstado(s, "aprobado")}
                      className="rounded-lg bg-emerald-500 px-2.5 py-1 font-black text-slate-950 disabled:opacity-40"
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      disabled={procesando === s.email || s.estado === "suspendido"}
                      onClick={() => cambiarEstado(s, "suspendido")}
                      className="rounded-lg border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 font-bold text-amber-200 disabled:opacity-40"
                    >
                      Suspender
                    </button>
                    <button
                      type="button"
                      disabled={procesando === s.email}
                      onClick={() => eliminarComercio(s)}
                      className="rounded-lg border border-rose-500/60 bg-rose-500/20 px-2.5 py-1 font-bold text-rose-200 disabled:opacity-40"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
