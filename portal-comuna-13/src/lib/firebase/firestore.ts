import { db } from './config';
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import type { NuevoProveedor, Proveedor } from '@/types/proveedor';

export const proveedoresCollection = collection(db, 'proveedores');

function mapProveedor(id: string, data: DocumentData): Proveedor {
  return {
    id,
    nombre: typeof data.nombre === 'string' && data.nombre.trim().length > 0 ? data.nombre : 'Sin nombre',
    stock: typeof data.stock === 'number' && Number.isFinite(data.stock) ? data.stock : 0,
    ...(typeof data.categoria === 'string' ? { categoria: data.categoria } : {}),
    ...(typeof data.descripcion === 'string' ? { descripcion: data.descripcion } : {}),
  };
}

export const getProveedores = async (): Promise<Proveedor[]> => {
  const snapshot = await getDocs(proveedoresCollection);
  return snapshot.docs.map((item) => mapProveedor(item.id, item.data()));
};

export const addProveedor = async (data: NuevoProveedor) => {
  return await addDoc(proveedoresCollection, data);
};

export const updateProveedor = async (id: string, data: Partial<NuevoProveedor>) => {
  const docRef = doc(db, 'proveedores', id);
  return await updateDoc(docRef, data);
};
