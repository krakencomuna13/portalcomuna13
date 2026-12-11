export interface Nodo {
  id: string;
  nombre: string;
  categoria: 'Turismo' | 'Comercio' | 'Administracion';
  descripcion: string;
  ubicacion: string;
}

export const directorio33: Nodo[] = [
  { id: '1', nombre: 'Café de la Escala', categoria: 'Comercio', descripcion: 'Café local', ubicacion: 'Escaleras 1' },
  { id: '2', nombre: 'Museo Comuna 13', categoria: 'Turismo', descripcion: 'Historia', ubicacion: 'Escaleras 2' },
  { id: '3', nombre: 'Centro de Atención', categoria: 'Administracion', descripcion: 'Oficina', ubicacion: 'Principal' },
  // ... añadir hasta 33
];
