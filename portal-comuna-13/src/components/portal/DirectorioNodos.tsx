import React, { useState } from 'react';
import { directorio33 } from '@/data/directorio33';

export const DirectorioNodos = () => {
  const [filtro, setFiltro] = useState<string>('Todos');

  const filtrados = filtro === 'Todos' ? directorio33 : directorio33.filter(n => n.categoria === filtro);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Directorio de Nodos Comuna 13</h2>
      <div className="mb-4">
        {['Todos', 'Turismo', 'Comercio', 'Administracion'].map(cat => (
          <button key={cat} onClick={() => setFiltro(cat)} className="mr-2 p-2 bg-blue-500 text-white rounded">
            {cat}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtrados.map(nodo => (
          <div key={nodo.id} className="border p-4 rounded shadow">
            <h3 className="font-bold">{nodo.nombre}</h3>
            <p>{nodo.categoria}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
