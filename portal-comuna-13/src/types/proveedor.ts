export interface Proveedor {
  id: string;
  nombre: string;
  stock: number;
  categoria?: string;
  descripcion?: string;
}

export type NuevoProveedor = Omit<Proveedor, 'id'>;
