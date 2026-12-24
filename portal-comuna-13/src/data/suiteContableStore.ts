"use client";

import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export interface SuiteContableSnapshot {
  metrosCuadrados: number;
  impuestosPagados: number;
  camaraComercioAlDia: boolean;
  // TODO: Migrar asientos y clientes a subcolecciones si superan los 500 registros
  asientos: Record<string, unknown>[];
  clientes: Record<string, unknown>[];
}

export function suscribirSuiteContable(
  comercioId: string | null | undefined,
  onData: (data: Partial<SuiteContableSnapshot>) => void
) {
  if (!comercioId || !comercioId.includes("@")) return () => {};
  const id = comercioId.trim().toLowerCase();
  const ref = doc(db, "comercios_c13", id, "suite", "contable");

  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as Partial<SuiteContableSnapshot>);
      }
    },
    (err) => console.error("Error leyendo suite contable:", err)
  );
}

export async function guardarSuiteContable(
  comercioId: string | null | undefined,
  payload: Partial<SuiteContableSnapshot>
) {
  if (!comercioId || !comercioId.includes("@")) return;
  const id = comercioId.trim().toLowerCase();
  const ref = doc(db, "comercios_c13", id, "suite", "contable");

  await setDoc(
    ref,
    {
      ...payload,
      actualizadoEn: serverTimestamp(),
    },
    { merge: true }
  );
}
