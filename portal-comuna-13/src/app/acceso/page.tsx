'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

export default function AccesoPage() {
  const [tab, setTab] = useState<'turista' | 'comercio'>('turista');
  const router = useRouter();

  const handleGoogleLogin = async () => {
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/aliados/dashboard');
    } catch (error) {
      console.error('Login error', error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded shadow">
      <div className="flex border-b mb-6">
        <button className={`flex-1 py-2 ${tab === 'turista' ? 'border-b-2 border-blue-500' : ''}`} onClick={() => setTab('turista')}>Turista</button>
        <button className={`flex-1 py-2 ${tab === 'comercio' ? 'border-b-2 border-blue-500' : ''}`} onClick={() => setTab('comercio')}>Comercio (10% Comisión)</button>
      </div>
      
      <button 
        onClick={handleGoogleLogin}
        className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700"
      >
        Ingresar con Google
      </button>
    </div>
  );
}
