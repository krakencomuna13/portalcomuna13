"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { DIRECTORIO_33 } from "@/data/directorio33";

export interface ReglaNfcSerial {
  serial: string;
  tipoHardware: "tarjeta_blanca" | "tarjeta_negra_vip" | "llavero_circular";
  nodoId: number;
  modoSala: "solo" | "pareja" | "grupo";
  salaFija?: string;
  activo: boolean;
}

const REGLAS_FALLBACK: Record<string, ReglaNfcSerial> = {
  "C13-001": { serial: "C13-001", tipoHardware: "tarjeta_negra_vip", nodoId: 1, modoSala: "grupo", salaFija: "VIP-KRAKEN", activo: true },
  "C13-VIP-001": { serial: "C13-VIP-001", tipoHardware: "tarjeta_negra_vip", nodoId: 1, modoSala: "grupo", salaFija: "VIP-C13", activo: true },
  "C13-STD-001": { serial: "C13-STD-001", tipoHardware: "tarjeta_blanca", nodoId: 1, modoSala: "solo", activo: true },
};

export default function EnrutadorNfcPage() {
  const params = useParams<{ serial: string }>();
  const router = useRouter();
  const serial = decodeURIComponent(params?.serial || "").trim().toUpperCase();
  const [estado, setEstado] = useState<"validando" | "redirigiendo" | "inactivo" | "error">("validando");
  const [detalle, setDetalle] = useState<string>("Leyendo chip NFC de Portal Comuna 13...");

  useEffect(() => {
    if (!serial) { setEstado("error"); setDetalle("Serial NFC no detectado."); return; }
    let cancelado = false;
    (async () => {
      try {
        let regla: ReglaNfcSerial | null = null;
        try {
          const snap = await getDoc(doc(db, "nfc_seriales", serial));
          if (snap.exists()) regla = { serial, ...(snap.data() as Omit<ReglaNfcSerial, "serial">) };
        } catch {}
        if (!regla && REGLAS_FALLBACK[serial]) regla = REGLAS_FALLBACK[serial];
        if (!regla) {
          const numMatch = serial.match(/(\d+)/);
          const num = numMatch ? Number(numMatch[1]) : 1;
          const hwAuto: ReglaNfcSerial["tipoHardware"] = serial.includes("VIP") || num <= 33 ? "tarjeta_negra_vip" : num <= 66 ? "tarjeta_blanca" : "llavero_circular";
          regla = { serial, tipoHardware: hwAuto, nodoId: DIRECTORIO_33[(Math.max(1, num) - 1) % DIRECTORIO_33.length]?.id ?? 1, modoSala: serial.includes("VIP") ? "pareja" : "solo", activo: true };
        }
        if (cancelado) return;
        if (!regla.activo) { setEstado("inactivo"); setDetalle("Chip " + serial + " inactivo."); return; }
        const nodo = DIRECTORIO_33.find((n) => n.id === regla!.nodoId) || DIRECTORIO_33[0];
        setEstado("redirigiendo");
        setDetalle("Conectando con " + (nodo?.nombre || "Comercio C13") + "...");
        const query = new URLSearchParams({ nodo: String(regla.nodoId), nfc: serial, hw: regla.tipoHardware, modo: regla.modoSala, ...(regla.salaFija ? { sala: regla.salaFija } : {}) });
        setTimeout(() => { if (!cancelado) router.replace("/?" + query.toString()); }, 500);
      } catch {
        if (!cancelado) { setEstado("error"); setDetalle("Error al consultar la regla del chip NFC."); }
      }
    })();
    return () => { cancelado = true; };
  }, [serial, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-6 text-center shadow-2xl">
        <span className="inline-block rounded-full border border-cyan-500/40 bg-cyan-950/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">NFC · {serial || "SIN SERIAL"}</span>
        <h1 className="mt-4 text-lg font-extrabold text-white">{estado === "validando" ? "Validando Llave Fisica" : estado === "redirigiendo" ? "Acceso Autorizado" : estado === "inactivo" ? "Chip Inactivo" : "Lectura Incompleta"}</h1>
        <p className="mt-2 text-sm text-slate-400">{detalle}</p>
        {(estado === "inactivo" || estado === "error") && (
          <button type="button" onClick={() => router.push("/")} className="mt-5 w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400">Ir al Mapa 3D Principal</button>
        )}
      </div>
    </main>
  );
}
