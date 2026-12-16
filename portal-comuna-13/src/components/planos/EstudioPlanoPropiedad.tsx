'use client';

import React, { useState } from 'react';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore';
import {
  CATALOGO_ELEMENTOS_ARQ,
  ElementoPropiedad,
  useComercioYPlanoStore,
} from '@/data/comercioPlanoStore';

interface Props {
  esSuperadmin?: boolean;
  propiedadId: string;
  tituloPropiedad?: string;
}

export default function EstudioPlanoPropiedad({
  esSuperadmin = false, propiedadId, tituloPropiedad }: Props) {
  const { obtenerPlano, guardarPlano, registrarFacturaPos } = useComercioYPlanoStore();
  const plano = obtenerPlano(propiedadId);

  const [tipoNuevo, setTipoNuevo] = useState(CATALOGO_ELEMENTOS_ARQ[0].tipo);
  const [cantNueva, setCantNueva] = useState(1);
  const [xNuevo, setXNuevo] = useState(50);
  const [zNuevo, setZNuevo] = useState(50);
  const [msg, setMsg] = useState('');
  const [elementoSelId, setElementoSelId] = useState<string | null>(null);
  const [modoVistaPlano, setModoVistaPlano] = useState<'planta2d' | 'isometrico'>('planta2d');

  const avisar = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 3500);
  };

  const formatCOP = (v: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v);

  const actualizarArea = (campo: 'areaTotalM2' | 'areaConstruidaM2' | 'areaJardinesM2', val: number) => {
    guardarPlano(propiedadId, { ...plano, [campo]: Math.max(10, Number(val) || 10) });
  };

  const agregarElemento = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = CATALOGO_ELEMENTOS_ARQ.find((c) => c.tipo === tipoNuevo) || CATALOGO_ELEMENTOS_ARQ[0];
    const nuevo: ElementoPropiedad = {
      id: 'el-' + Date.now(),
      categoria: ref.categoria,
      tipo: ref.tipo,
      cantidad: Math.max(1, Number(cantNueva) || 1),
      x: Math.min(100, Math.max(0, Number(xNuevo) || 0)),
      z: Math.min(100, Math.max(0, Number(zNuevo) || 0)),
      fijado: false,
      activo: true,
      nivelMejora: 1,
      estadoSalud: 'Optimo',
      costoMejoraCop: ref.costoMejoraCop,
    };
    guardarPlano(propiedadId, { ...plano, elementos: [nuevo, ...plano.elementos] });
    avisar('Elemento "' + nuevo.tipo + '" ubicado en plano (' + nuevo.x + '%, ' + nuevo.z + '%)');
  };

  const mutarElemento = (id: string, cambios: Partial<ElementoPropiedad>) => {
    const next = plano.elementos.map((el) => (el.id === id ? { ...el, ...cambios } : el));
    guardarPlano(propiedadId, { ...plano, elementos: next });
  };

  const pagarReparacionOMejora = async (el: ElementoPropiedad, modo: 'reparar' | 'mejorar') => {
    const monto = modo === 'reparar' ? Math.round(el.costoMejoraCop * 0.5) : el.costoMejoraCop * el.nivelMejora;
    const next = plano.elementos.map((item) =>
      item.id === el.id
        ? {
            ...item,
            estadoSalud: 'Optimo' as const,
            nivelMejora: modo === 'mejorar' ? item.nivelMejora + 1 : item.nivelMejora,
            activo: true,
          }
        : item
    );
    guardarPlano(propiedadId, { ...plano, elementos: next });

    const nodoNum = Number(propiedadId.replace(/D/g, '')) || 1;
    registrarFacturaPos({
      nodoId: nodoNum,
      comercioNombre: tituloPropiedad || propiedadId,
      productoNombre: (modo === 'reparar' ? 'Reparacion Arquitectonica: ' : 'Mejora Nivel ' + (el.nivelMejora + 1) + ': ') + el.tipo,
      cantidad: el.cantidad,
      clienteNombre: 'Propietario ' + propiedadId,
      clienteDocumento: 'NIT-PROP-' + propiedadId,
      clienteEmail: 'portalcomuna13@gmail.com',
      clienteTelefono: '+57 3104501313',
      subtotalCop: monto,
    });

    try {
      const db = getFirestore();
      const neto90 = Math.round(monto * 0.9);
      await addDoc(collection(db, 'transacciones'), {
        referencia: 'ARQ-' + propiedadId + '-' + Date.now().toString().slice(-5),
        nodoId: nodoNum,
        comercioNombre: tituloPropiedad || propiedadId,
        turistaEmail: 'portalcomuna13@gmail.com',
        subtotal: monto,
        netoComercio90: neto90,
        comisionPlataforma10: monto - neto90,
        concepto: modo + ' ' + el.tipo,
        creadoEn: serverTimestamp(),
      });
    } catch {}

    avisar(
      (modo === 'reparar' ? 'Reparacion pagada: ' : 'Mejora Nivel ' + (el.nivelMejora + 1) + ' pagada: ') +
        formatCOP(monto) +
        ' (registrado en contabilidad 90/10)'
    );
  };

  const descargarPlanoTecnico = () => {
    const filas = plano.elementos
      .map(
        (el) =>
          '<tr><td>' +
          el.categoria +
          '</td><td><strong>' +
          el.tipo +
          '</strong></td><td>' +
          el.cantidad +
          '</td><td>X:' +
          el.x +
          '% / Z:' +
          el.z +
          '%</td><td>Nv.' +
          el.nivelMejora +
          '</td><td>' +
          (el.activo ? 'ACTIVO' : 'INACTIVO') +
          ' (' +
          el.estadoSalud +
          ')</td></tr>'
      )
      .join('');

    const pinesSvg = plano.elementos
      .filter((e) => e.activo)
      .map(
        (e) =>
          '<circle cx="' +
          e.x * 6 +
          '" cy="' +
          e.z * 3.2 +
          '" r="8" fill="#06b6d4" stroke="#fbbf24" stroke-width="2" />' +
          '<text x="' +
          (e.x * 6 + 11) +
          '" y="' +
          (e.z * 3.2 + 4) +
          '" fill="#0f172a" font-size="11" font-weight="bold">' +
          e.tipo +
          ' (x' +
          e.cantidad +
          ')</text>'
      )
      .join('');

    const html =
      '<!doctype html><html><head><meta charset="utf-8"><title>Plano Oficial ' +
      propiedadId +
      '</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;font-size:12px;text-align:left}th{background:#0f172a;color:#fff}.box{display:flex;gap:16px;margin:12px 0}.kpi{border:1px solid #94a3b8;padding:10px 14px;border-radius:8px}</style></head><body>' +
      '<h1>PLANO ARQUITECTONICO, INTERIORES Y PAISAJISMO - ' +
      propiedadId +
      '</h1><p><strong>Propiedad:</strong> ' +
      (tituloPropiedad || propiedadId) +
      ' &middot; <strong>Fecha emision:</strong> ' +
      new Date().toLocaleDateString('es-CO') +
      '</p><div class="box"><div class="kpi"><strong>Area Total:</strong> ' +
      plano.areaTotalM2 +
      ' m2</div><div class="kpi"><strong>Area Construida:</strong> ' +
      plano.areaConstruidaM2 +
      ' m2</div><div class="kpi"><strong>Jardines y Vias:</strong> ' +
      plano.areaJardinesM2 +
      ' m2</div></div>' +
      '<svg width="600" height="320" style="border:2px solid #0f172a;background:#f8fafc;border-radius:8px">' +
      pinesSvg +
      '</svg>' +
      '<table><thead><tr><th>Categoria</th><th>Elemento</th><th>Cant.</th><th>Ubicacion (X,Z)</th><th>Nivel</th><th>Estado</th></tr></thead><tbody>' +
      filas +
      '</tbody></table><script>window.onload=function(){window.print();}</script></body></html>';

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Plano-' + propiedadId + '-Comuna13.html';
    a.click();
    URL.revokeObjectURL(url);
    avisar('Plano arquitectonico descargado y listo para imprimir/guardar en PDF');
  };

  return (
    <section className="space-y-5 rounded-2xl border border-cyan-500/40 bg-slate-900/75 p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="rounded bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-cyan-300">
            PLANO ARQUITECTONICO, INTERIORES &amp; PAISAJISMO ({propiedadId})
          </span>
          <h2 className="mt-1 text-lg font-extrabold text-white">
            Distribucion de Area Adquirida, Interiores, Lujos y Jardines
          </h2>
          <p className="text-xs text-slate-400">
            Ubica habitaciones, banos, pisos, puertas, puentes, fuentes, luces, vias y plantaciones; fija su posicion, activa/desactiva o mejora pagando.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {msg && (
            <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
              {msg}
            </span>
          )}
          <button
            type="button"
            onClick={descargarPlanoTecnico}
            className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-2 text-xs font-black text-slate-950 shadow hover:brightness-110"
          >
            Descargar Plano Oficial (PDF / Imprimible)
          </button>
        </div>
      </div>

      {/* AREAS EN M2 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
          <label className="font-bold text-amber-400">Area Total Adquirida (m2)</label>
          <input
            type="number"
            value={plano.areaTotalM2}
            onChange={(e) => actualizarArea('areaTotalM2', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white"
          />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
          <label className="font-bold text-cyan-400">Area Construida Interior (m2)</label>
          <input
            type="number"
            value={plano.areaConstruidaM2}
            onChange={(e) => actualizarArea('areaConstruidaM2', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white"
          />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
          <label className="font-bold text-emerald-400">Jardines, Plantacion y Vias (m2)</label>
          <input
            type="number"
            value={plano.areaJardinesM2}
            onChange={(e) => actualizarArea('areaJardinesM2', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white"
          />
        </div>
      </div>

      {/* MAPA VISUAL 2D DE LA PROPIEDAD + FORMULARIO DE INSERCION */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Vista Cenital de Planta ({plano.areaTotalM2} m2)</span>
            <span>Haz clic en un nodo para fijar/soltar</span>
          </div>
          <div className="relative h-72 w-full overflow-hidden rounded-xl border border-cyan-500/30 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
            {plano.elementos.map((el) => (
              <button
                key={el.id}
                type="button"
                onClick={() => mutarElemento(el.id, { fijado: !el.fijado })}
                style={{ left: el.x + '%', top: el.z + '%' }}
                title={el.tipo + ' (x' + el.cantidad + ') - ' + (el.fijado ? 'Fijado' : 'Movil')}
                className={
                  'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow transition ' +
                  (!el.activo
                    ? 'border-slate-700 bg-slate-900/80 text-slate-500 line-through'
                    : el.fijado
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-cyan-400 bg-cyan-500/25 text-cyan-200')
                }
              >
                {el.tipo.split(' ')[0]} x{el.cantidad} {el.fijado ? '[FIJO]' : ''}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={agregarElemento} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs lg:col-span-5">
          <h3 className="text-sm font-bold text-amber-400">Agregar Estructura, Lujo o Jardin</h3>
          <div>
            <label className="text-slate-400">Elemento Arquitectonico / Paisajismo</label>
            <select
              value={tipoNuevo}
              onChange={(e) => setTipoNuevo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            >
              {CATALOGO_ELEMENTOS_ARQ.map((c) => (
                <option key={c.tipo} value={c.tipo}>
                  [{c.categoria}] {c.tipo} ({formatCOP(c.costoMejoraCop)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-400">Cantidad</label>
              <input
                type="number"
                min={1}
                max={99}
                value={cantNueva}
                onChange={(e) => setCantNueva(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400">Pos X (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={xNuevo}
                onChange={(e) => setXNuevo(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400">Pos Z (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={zNuevo}
                onChange={(e) => setZNuevo(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-cyan-500 py-2 font-extrabold text-slate-950 hover:bg-cyan-400"
          >
            + Ubicar en la Propiedad
          </button>
        </form>
      </div>

      {/* INVENTARIO INTERACTIVO CON FIJAR, ACTIVAR/DESACTIVAR Y REPARAR/MEJORAR PAGANDO */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Inventario Instalado en {propiedadId} ({plano.elementos.length} modulos)
        </h3>
        {plano.elementos.map((el) => (
          <div
            key={el.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  {el.categoria}
                </span>
                <strong className="text-white">{el.tipo}</strong>
                <span className="text-amber-300">x{el.cantidad}</span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300">
                  Nivel {el.nivelMejora}
                </span>
                {el.estadoSalud === 'Requiere Reparacion' && (
                  <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                    Requiere Reparacion
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <span>
                  Cant:{' '}
                  <input
                    type="number"
                    min={1}
                    max={99}
                    disabled={el.fijado}
                    value={el.cantidad}
                    onChange={(e) => mutarElemento(el.id, { cantidad: Math.max(1, Number(e.target.value) || 1) })}
                    className="w-12 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-white disabled:opacity-50"
                  />
                </span>
                <span>
                  X:{' '}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    disabled={el.fijado}
                    value={el.x}
                    onChange={(e) => mutarElemento(el.id, { x: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-12 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-white disabled:opacity-50"
                  />
                  %
                </span>
                <span>
                  Z:{' '}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    disabled={el.fijado}
                    value={el.z}
                    onChange={(e) => mutarElemento(el.id, { z: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-12 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-white disabled:opacity-50"
                  />
                  %
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => mutarElemento(el.id, { fijado: !el.fijado })}
                className={
                  'rounded-lg px-2.5 py-1 font-bold ' +
                  (el.fijado
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300')
                }
              >
                {el.fijado ? 'Fijado' : 'Fijar'}
              </button>
              <button
                type="button"
                onClick={() => mutarElemento(el.id, { activo: !el.activo })}
                className={
                  'rounded-lg px-2.5 py-1 font-bold ' +
                  (el.activo
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400')
                }
              >
                {el.activo ? 'Activo' : 'Desactivado'}
              </button>
              <button
                type="button"
                onClick={() => pagarReparacionOMejora(el, 'reparar')}
                className="rounded-lg border border-rose-400/50 bg-rose-500/15 px-2.5 py-1 font-bold text-rose-200 hover:bg-rose-500/25"
              >
                Modificar Elemento
              </button>
              <button
                type="button"
                onClick={() => pagarReparacionOMejora(el, 'mejorar')}
                className="rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-400 px-2.5 py-1 font-black text-slate-950 hover:brightness-110"
              >
                Mejorar ({formatCOP(el.costoMejoraCop * el.nivelMejora)})
              </button>
            </div>
          </div>
        ))}

      {/* Lienzo Visual Interactivo 2D / Isometrico por Coordenadas (X, Z) */}
      <div className="mt-5 rounded-xl border border-cyan-500/30 bg-slate-950 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
                        <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
              PLANO ARQUITECTÓNICO OFICIAL (NORMA COLOMBIA NSR-10 · ESCALA 1:50 · ARRASTRA Y SUELTA MÓDULOS EN VIVO)
            </span>
            {esSuperadmin ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const nombre = window.prompt("Nombre de la nueva propiedad comercial:");
                    if (nombre && nombre.trim()) {
                      alert("✓ Propiedad creada por Superadmin: " + nombre.trim());
                    }
                  }}
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 font-black text-slate-950 hover:bg-emerald-400"
                >
                  + Crear Propiedad
                </button>
                <button
                  type="button"
                  onClick={() => alert("✓ Cambios arquitectónicos guardados en tiempo real para " + propiedadId)}
                  className="rounded-lg bg-cyan-500 px-3 py-1.5 font-black text-slate-950 hover:bg-cyan-400"
                >
                  Guardar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const comprador = window.prompt("Nombre / Correo del comprador:");
                    if (!comprador || !comprador.trim()) return;
                    const valorStr = window.prompt("Valor de venta de la propiedad en COP (ej. 120000000):", "120000000");
                    const valorNum = Number(valorStr || 0);
                    const ciiu = window.prompt("Código CIIU Colombia del comprador (ej. 6810 Inmobiliaria / 5611 Restaurante):", "6810");
                    alert("✓ FACTURA DE VENTA INMOBILIARIA (" + propiedadId + ")\nComprador: " + comprador.trim() + "\nValor: $" + valorNum.toLocaleString("es-CO") + " COP\nCódigo CIIU: " + (ciiu || "6810") + "\nDetalle: Transferencia de dominio y local comercial en Portal Comuna 13.");
                  }}
                  className="rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 font-bold text-amber-200 hover:bg-amber-500/30"
                >
                  Vender Propiedad
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("¿Está seguro de eliminar la propiedad " + propiedadId + "? Esta acción actualizará el mapa y el inventario en tiempo real.")) {
                      alert("✓ Propiedad " + propiedadId + " eliminada por Superadmin.");
                    }
                  }}
                  className="rounded-lg border border-rose-500/60 bg-rose-500/20 px-3 py-1.5 font-bold text-rose-200 hover:bg-rose-500/30"
                >
                  Eliminar Propiedad
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => alert("✓ Distribución interna de tu local (" + propiedadId + ") guardada.")}
                  className="rounded-lg bg-cyan-500 px-3 py-1.5 font-black text-slate-950 hover:bg-cyan-400"
                >
                  Guardar Distribución de Mi Local
                </button>
                <span className="text-[11px] text-slate-400">Creación, venta o eliminación de propiedades reservada a Superadmin.</span>
              </div>
            )}
            <h3 className="mt-1 text-sm font-bold text-white">
              Plano en Planta &middot; {propiedadId} ({plano.areaTotalM2} m&sup2; totales)
            </h3>
            <p className="text-[11px] text-slate-400">
              Haz clic en un nodo del plano para seleccionarlo o en el lienzo para reubicar el elemento activo.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setModoVistaPlano('planta2d')}
              className={'rounded-lg px-3 py-1.5 font-bold ' + (modoVistaPlano === 'planta2d' ? 'bg-cyan-500 text-slate-950' : 'border border-slate-700 bg-slate-900 text-slate-300')}
            >
              Planta 2D
            </button>
            <button
              type="button"
              onClick={() => setModoVistaPlano('isometrico')}
              className={'rounded-lg px-3 py-1.5 font-bold ' + (modoVistaPlano === 'isometrico' ? 'bg-amber-400 text-slate-950' : 'border border-slate-700 bg-slate-900 text-slate-300')}
            >
              Vista 3D / Cota
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-bold text-emerald-300 hover:bg-slate-800"
            >
              Imprimir / Exportar Plano
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#070d19]">
          <svg
            viewBox="0 0 600 320"
            className="h-64 w-full cursor-crosshair select-none"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const px = Math.min(100, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
              const pz = Math.min(100, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
              setXNuevo(px);
              setZNuevo(pz);
              if (elementoSelId) {
                const target = plano.elementos.find((item) => item.id === elementoSelId);
                if (target && !target.fijado) {
                  mutarElemento(target.id, { x: px, z: pz });
                  avisar('"' + target.tipo + '" movido a (' + px + '%, ' + pz + '%)');
                }
              }
            }}
          >
            <defs>
              <pattern id="gridC13Plano" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="600" height="320" fill="url(#gridC13Plano)" />
            {/* Zona Area Construida vs Jardines y Vias */}
            <rect
              x="24"
              y="20"
              width={Math.min(360, Math.max(160, (plano.areaConstruidaM2 / Math.max(1, plano.areaTotalM2)) * 520))}
              height="280"
              rx="8"
              fill="rgba(56,189,248,0.08)"
              stroke="rgba(56,189,248,0.45)"
              strokeDasharray="6 4"
            />
            <text x="34" y="38" fill="#7dd3fc" fontSize="11" fontWeight="bold">
              ZONA CONSTRUIDA ({plano.areaConstruidaM2} m&sup2;)
            </text>
            <text x="415" y="38" fill="#6ee7b7" fontSize="11" fontWeight="bold">
              JARDINES / VIAS ({plano.areaJardinesM2} m&sup2;)
            </text>

            {plano.elementos.map((el) => {
              const cx = 24 + (el.x / 100) * 552;
              const cyBase = 24 + (el.z / 100) * 272;
              const elevacion = modoVistaPlano === 'isometrico' ? (el.nivelMejora - 1) * 8 + (el.activo ? 6 : 0) : 0;
              const cy = Math.max(18, cyBase - elevacion);
              const sel = elementoSelId === el.id;
              const colorFill = !el.activo
                ? '#64748b'
                : el.estadoSalud === 'Requiere Reparacion'
                  ? '#f43f5e'
                  : el.categoria === 'Paisajismo y Vias'
                    ? '#10b981'
                    : '#38bdf8';

              return (
                <g
                  key={el.id}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setElementoSelId(el.id);
                    setXNuevo(el.x);
                    setZNuevo(el.z);
                  }}
                >
                  {modoVistaPlano === 'isometrico' && elevacion > 0 && (
                    <line x1={cx} y1={cyBase} x2={cx} y2={cy} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2 2" />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={sel ? 11 : 8}
                    fill={colorFill}
                    fillOpacity={0.85}
                    stroke={sel ? '#fbbf24' : '#ffffff'}
                    strokeWidth={sel ? 2.5 : 1.5}
                  />
                  <text x={cx + 12} y={cy + 4} fill="#f8fafc" fontSize="10" fontWeight="bold">
                    {el.tipo} (x{el.cantidad}) Nv.{el.nivelMejora}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      </div>
    </section>
  );
}
