'use client';

import { useState, useEffect } from 'react';
import { getProveedores } from '@/lib/firebase/firestore';
import { InventarioItem } from '@/types/inventario';

export default function DashboardPage() {
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadInventario = async () => {
      try {
        const data = await getProveedores();
        if (isMounted) {
          setInventario(data);
        }
      } catch (err) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Error al cargar el inventario';
          setError(message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadInventario();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) return <div className="p-8">Cargando dashboard...</div>;

  if (error) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-red-50 text-red-700 p-4 rounded border border-red-200" role="alert">
          No se pudo cargar el inventario: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Dashboard de Aliado</h1>
      <div className="bg-white text-gray-900 p-6 rounded shadow">
        <h2 className="text-xl mb-4">Inventario Actual</h2>
        {inventario.length === 0 ? (
          <p className="text-gray-500">No hay elementos registrados en el inventario.</p>
        ) : (
          <ul className="space-y-2">
            {inventario.map((item) => (
              <li key={item.id} className="border-b py-2">
                {item.nombre} - {item.stock ?? 0} unidades
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
