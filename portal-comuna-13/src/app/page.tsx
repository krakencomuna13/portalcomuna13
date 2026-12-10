import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white py-20 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6">
          El directorio vivo de la Comuna 13, directo con su gente
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Conectamos la oferta local con el mundo. Descubre aliados, productos y servicios auténticos de nuestra comunidad.
        </p>
        <Link 
          href="/aliados/dashboard"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Ir al Panel de Aliados
        </Link>
      </section>

      {/* Métricas Clave */}
      <section className="max-w-5xl mx-auto py-12 px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <h3 className="text-gray-500 uppercase text-sm font-bold">Aliados Activos</h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">150+</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <h3 className="text-gray-500 uppercase text-sm font-bold">Visitas Mensuales</h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">12k+</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <h3 className="text-gray-500 uppercase text-sm font-bold">Impacto Social</h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">80%</p>
        </div>
      </section>
    </main>
  );
}
