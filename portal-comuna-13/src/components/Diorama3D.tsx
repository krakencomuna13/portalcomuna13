import React from 'react';

export default function Diorama3D({ nodos }: { nodos: any[] }) {
  return (
    <div className="w-full h-96 bg-gray-800 rounded-xl flex items-center justify-center text-white">
      Diorama Urbano Escaleras Eléctricas - {nodos.length} Nodos
    </div>
  );
}
