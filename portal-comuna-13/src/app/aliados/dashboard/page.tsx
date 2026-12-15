'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAuth, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { DIRECTORIO_33 } from '@/data/directorio33';
import PanelLedCanal247 from '@/components/multimedia/PanelLedCanal247';

interface ProductoAliado {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
}

const INICIALES: ProductoAliado[] = [
  { id: 'prod-1', nombre: 'Crema de Mango Biche Artesanal', precio: 12000, stock: 45 },
  { id: 'prod-2', nombre: 'Tour Guiado Escaleras & Murales (2h)', precio: 60000, stock: 12 },
];

export default function AliadosDashboardPage() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const router = useRouter();
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user) router.push('/acceso');
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/acceso');
        return;
      }
      setUsuario(user);
      setVerificandoSesion(false);
    });
    return () => unsub();
  }, [router]);

  const [nodoId, setNodoId] = useState<number>(8);
  const [items, setItems] = useState<ProductoAliado[]>(INICIALES);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');

  const nodoActual = DIRECTORIO_33.find((n) => n.id === nodoId) ?? DIRECTORIO_33[0];
  const ventasBrutasMes = 2450000;
  const netoComercio90 = Math.round(ventasBrutasMes * 0.9);
  const comisionPortal10 = Math.round(ventasBrutasMes * 0.1);

  // Pestañas (mock)
  const [activeTab, setActiveTab] = useState('vitrina');

  const agregarItem = (e: React.FormEvent) => {
    e.preventDefault();
    const precioNum = Number(precio);
    const stockNum = Number(stock);
    if (!nombre.trim() || precioNum <= 0) return;
    setItems((prev) => [
      ...prev,
      {
        id: `prod-${Date.now()}`,
        nombre: nombre.trim(),
        precio: precioNum,
        stock: stockNum > 0 ? stockNum : 1,
      },
    ]);
    setNombre('');
    setPrecio('');
    setStock('');
  };

  const eliminarItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Panel Comercio Aliado · 90 / 10</h1>
          <p className="text-xs text-slate-400">
            Gestión de vitrina, inventario y liquidación directa · {nodoActual.nombre}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <Link
            href="/perfil/servicios"
            className="rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3.5 py-2 font-semibold text-cyan-200 hover:bg-cyan-900/50"
          >
            Mis Servicios y Membresía
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-200 hover:bg-slate-900"
          >
            Portal 3D
          </Link>
          <Link
            href="/acceso"
            className="rounded-lg bg-amber-500 px-3.5 py-2 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Cambiar Rol
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex gap-2">
            {['vitrina', 'inventario', 'finanzas', 'pedidos', 'configuracion'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                  activeTab === tab ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">Ventas Procesadas (Mes)</p>
            <p className="mt-2 text-2xl font-bold text-white">
              ${ventasBrutasMes.toLocaleString('es-CO')} COP
            </p>
            <p className="mt-1 text-xs text-slate-400">Pagos en línea, billetera digital y NFC</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5">
            <p className="text-xs uppercase tracking-wider text-emerald-400">
              Ingreso Neto Comercio (90%)
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-300">
              ${netoComercio90.toLocaleString('es-CO')} COP
            </p>
            <p className="mt-1 text-xs text-slate-400">Dispersión directa a cuenta del aliado</p>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-5">
            <p className="text-xs uppercase tracking-wider text-amber-400">
              Comisión Portal Comuna 13 (10%)
            </p>
            <p className="mt-2 text-2xl font-bold text-amber-300">
              ${comisionPortal10.toLocaleString('es-CO')} COP
            </p>
            <p className="mt-1 text-xs text-slate-400">Soporte 3D, visibilidad y pasarela</p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={agregarItem}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
          >
            <h2 className="text-base font-semibold">Agregar Producto o Experiencia</h2>
            <p className="mt-1 text-xs text-slate-400">
              Se publica en tu vitrina exterior del mapa 3D.
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Nombre del producto o tour"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="Precio (COP)"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="Cupos / Stock disponible"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                Publicar en Vitrina
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <h2 className="text-base font-semibold">Inventario y Ofertas Activas ({items.length})</h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => {
                const netoItem = Math.round(item.precio * 0.9);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{item.nombre}</p>
                      <p className="text-xs text-slate-400">
                        PVP: ${item.precio.toLocaleString('es-CO')} · Recibes (90%):{' '}
                        <span className="text-emerald-400">
                          ${netoItem.toLocaleString('es-CO')}
                        </span>{' '}
                        · Stock: {item.stock}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => eliminarItem(item.id)}
                      className="rounded-lg border border-rose-500/40 px-3 py-1 text-xs text-rose-300 hover:bg-rose-950/40"
                    >
                      Quitar
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
          <PanelLedCanal247 />
    </main>
  );
}
