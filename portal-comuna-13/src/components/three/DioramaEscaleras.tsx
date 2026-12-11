import React from 'react';

export default function DioramaEscaleras() {
  return (
    <div className="relative w-full h-full bg-slate-900 border-2 border-slate-700 rounded-lg shadow-2xl overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-mono">
        {/* Maqueta Isométrica Conceptual */}
        <div className="relative w-64 h-64 border-4 border-dashed border-slate-600 rotate-45 transform">
          <div className="absolute top-10 left-10 w-8 h-8 bg-blue-500 rounded-full animate-pulse" title="Escaleras Eléctricas" />
          <div className="absolute bottom-10 right-10 w-6 h-6 bg-amber-400 rotate-45" title="Mirador Mano Neón" />
          <div className="absolute top-5 right-5 w-4 h-12 bg-red-500" title="Metrocable" />
        </div>
        <p className="absolute bottom-4 text-xs tracking-widest text-slate-500 uppercase">
          Portal Comuna 13: Diorama Urbano en Vivo
        </p>
      </div>
    </div>
  );
}
