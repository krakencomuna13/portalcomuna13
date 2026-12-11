export type CategoriaNodo =
  | 'Comida'
  | 'Café'
  | 'Turismo'
  | 'Guías'
  | 'Centros de Salud'
  | 'Bancos y Cajeros'
  | 'Alojamiento'
  | 'Transporte';

export interface NodoComuna13 {
  id: number;
  nombre: string;
  categoria: CategoriaNodo;
  direccion: string;
  barrio: string;
  telefono?: string;
  horario: string;
  mapsUrl: string;
  coords: [number, number, number];
}

const mapLink = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + ', Medellín, Antioquia')}`;

export const DIRECTORIO_33: NodoComuna13[] = [
  { id: 1, nombre: 'Berracas de la 13', categoria: 'Comida', direccion: 'Cra. 111 #35f', barrio: 'San Javier', telefono: '3184938885', horario: '10:00 - 21:00', mapsUrl: mapLink('Berracas de la 13 Cra. 111 #35f'), coords: [-2.4, 1.3, 1.2] },
  { id: 2, nombre: 'El Rancho de Guelo', categoria: 'Comida', direccion: 'Cl. 36C #112 b 43 int 103', barrio: 'La Independencia', telefono: '3000073917', horario: '11:00 - 21:00', mapsUrl: mapLink('El Rancho de Guelo Cl. 36C #112'), coords: [-1.8, 1.8, 0.4] },
  { id: 3, nombre: 'LAS PAISITAS DE LA 13', categoria: 'Comida', direccion: 'Cra. 111b #34cc58', barrio: 'La Independencia', telefono: '3245870952', horario: '10:00 - 20:30', mapsUrl: mapLink('LAS PAISITAS DE LA 13 Cra. 111b'), coords: [-1.2, 2.2, -0.5] },
  { id: 4, nombre: 'Búnker C13', categoria: 'Comida', direccion: 'Cl. 38a #108-74', barrio: 'Veinte De Julio', telefono: '3011919385', horario: '12:00 - 22:00', mapsUrl: mapLink('Bunker C13 Cl. 38a #108-74'), coords: [1.5, 1.4, 1.5] },
  { id: 5, nombre: 'Fonda Familia 13', categoria: 'Comida', direccion: 'Cl. 35f', barrio: 'La Independencia', telefono: '3052913207', horario: '09:00 - 21:00', mapsUrl: mapLink('Fonda Familia 13 Cl. 35f'), coords: [0.8, 1.9, 0.2] },
  { id: 6, nombre: 'MERAKI 13 GASTROBAR', categoria: 'Comida', direccion: 'Cl. 35f #110-25 INT 302', barrio: 'La Independencia', telefono: '3015365307', horario: '12:00 - 23:00', mapsUrl: mapLink('MERAKI 13 GASTROBAR Cl. 35f #110-25'), coords: [1.9, 2.1, -0.4] },
  { id: 7, nombre: 'El Faro C13', categoria: 'Comida', direccion: 'Cl. 38a #108-10', barrio: 'Veinte De Julio', horario: '11:00 - 22:00', mapsUrl: mapLink('El Faro C13 Cl. 38a #108-10'), coords: [2.3, 1.2, 0.8] },
  { id: 8, nombre: 'Cremas Doña Consuelo', categoria: 'Comida', direccion: 'Cl. 35f #109-59', barrio: 'La Independencia', telefono: '3137306884', horario: '09:00 - 19:00', mapsUrl: mapLink('Cremas Dona Consuelo Cl. 35f #109-59'), coords: [-2.8, 1.0, 2.1] },
  { id: 9, nombre: 'Cafe Waikao de la 13', categoria: 'Café', direccion: 'Cl 36 #107a-24', barrio: 'Veinte De Julio', telefono: '3145399039', horario: '08:00 - 20:00', mapsUrl: mapLink('Cafe Waikao de la 13 Cl 36 #107a-24'), coords: [-1.4, 1.1, 2.3] },
  { id: 10, nombre: 'Kapeira - Comuna 13', categoria: 'Café', direccion: 'Cra. 110 #35f-27', barrio: 'San Javier', horario: '08:30 - 20:00', mapsUrl: mapLink('Kapeira Comuna 13 Cra. 110 #35f-27'), coords: [-0.6, 1.6, 1.1] },
  { id: 11, nombre: 'Café Aroma de barrio', categoria: 'Café', direccion: 'Cra. 110 #34c-121', barrio: 'La Independencia', telefono: '3104304267', horario: '08:00 - 19:30', mapsUrl: mapLink('Cafe Aroma de barrio Cra. 110 #34c-121'), coords: [0.3, 2.3, -1.1] },
  { id: 12, nombre: 'Coffe Shop Escaleras Eletricas', categoria: 'Café', direccion: 'Cra. 110 #35f 19', barrio: 'La Independencia', telefono: '3183811090', horario: '08:00 - 20:00', mapsUrl: mapLink('Coffe Shop Escaleras Eletricas Cra. 110 #35f 19'), coords: [-0.4, 1.7, 0.3] },
  { id: 13, nombre: 'Coffee Shop com 13', categoria: 'Café', direccion: 'Cra. 110 #35f-19', barrio: 'La Independencia', telefono: '3183814715', horario: '08:00 - 20:00', mapsUrl: mapLink('Coffee Shop com 13 Cra. 110 #35f-19'), coords: [1.1, 1.6, 0.9] },
  { id: 14, nombre: 'Casa neón', categoria: 'Turismo', direccion: 'Cra. 110 #35f 16 int 105', barrio: 'La Independencia', telefono: '3012176400', horario: '10:00 - 22:00', mapsUrl: mapLink('Casa neon Cra. 110 #35f 16'), coords: [2.1, 2.0, -1.2] },
  { id: 15, nombre: 'Origen comuna 13', categoria: 'Turismo', direccion: 'Cra. 110 #34 cc 132', barrio: 'La Independencia', horario: '09:00 - 19:00', mapsUrl: mapLink('Origen comuna 13 Cra. 110 #34 cc 132'), coords: [-1.9, 2.5, -1.4] },
  { id: 16, nombre: 'RENACER - Galería Creativa Comuna 13', categoria: 'Turismo', direccion: 'Cra. 110 #35f-5', barrio: 'San Javier', horario: '09:00 - 19:00', mapsUrl: mapLink('RENACER Galeria Creativa Comuna 13 Cra. 110 #35f-5'), coords: [2.6, 1.5, 0.1] },
  { id: 17, nombre: 'Topo art', categoria: 'Turismo', direccion: 'Cr 111 B cl 34cc, Viaducto #77', barrio: 'La Independencia', telefono: '3104304267', horario: '09:00 - 19:00', mapsUrl: mapLink('Topo art Comuna 13'), coords: [-0.9, 2.7, -1.9] },
  { id: 18, nombre: 'SOMOS 13 COLOMBIA', categoria: 'Turismo', direccion: 'Cra. 118c #34cc-121', barrio: 'La Independencia', telefono: '3022288600', horario: '09:00 - 19:00', mapsUrl: mapLink('SOMOS 13 COLOMBIA Cra. 118c #34cc-121'), coords: [0.4, 2.8, -2.0] },
  { id: 19, nombre: 'Escalas eléctricas de la Comuna 13 - Mirador de la Mano Neón', categoria: 'Turismo', direccion: 'Cra. 108 B Cl. 35-42', barrio: 'La Independencia', telefono: '3196490624', horario: '08:30 - 21:00', mapsUrl: mapLink('Mirador de la Mano Neon Comuna 13'), coords: [0.0, 3.3, -2.4] },
  { id: 20, nombre: 'Graffitour Comuna13. Medellín', categoria: 'Guías', direccion: 'Cra. 109 #36-63', barrio: 'La Independencia', horario: '08:00 - 18:00', mapsUrl: mapLink('Graffitour Comuna13 Cra. 109 #36-63'), coords: [2.7, 1.1, 1.8] },
  { id: 21, nombre: 'Tour Comuna 13 - AIC Tour Colombia', categoria: 'Guías', direccion: 'Cl 34CC #58 2a, Cra. 110', barrio: 'La Independencia', telefono: '3013387080', horario: '08:00 - 18:00', mapsUrl: mapLink('AIC Tour Colombia Comuna 13'), coords: [1.4, 2.4, -1.6] },
  { id: 22, nombre: 'Paramedic Tour - Escaleras Eléctricas', categoria: 'Guías', direccion: 'Cra. 108 #36 69', barrio: 'San Javier', telefono: '3215522656', horario: '08:00 - 18:00', mapsUrl: mapLink('Paramedic Tour Escaleras Electricas Cra. 108'), coords: [-2.5, 0.8, 2.6] },
  { id: 23, nombre: 'Zippy Tour Comuna 13', categoria: 'Guías', direccion: 'Cl. 39c #108-150 a 108-180', barrio: 'Veinte De Julio', telefono: '3148787775', horario: '08:00 - 18:00', mapsUrl: mapLink('Zippy Tour Comuna 13 Cl. 39c #108'), coords: [1.8, 0.9, 2.3] },
  { id: 24, nombre: 'Centro de Salud La Esperanza', categoria: 'Centros de Salud', direccion: 'Cra. 118 #39a-13', barrio: 'La Esperanza', horario: '07:00 - 17:00', mapsUrl: mapLink('Centro de Salud La Esperanza Cra. 118 #39a-13'), coords: [-3.1, 1.7, -0.8] },
  { id: 25, nombre: 'Farmacenter San Javier', categoria: 'Centros de Salud', direccion: 'Cl. 40 #105-120', barrio: 'San Javier', telefono: '6044920088', horario: '07:00 - 22:00', mapsUrl: mapLink('Farmacenter San Javier Cl. 40 #105-120'), coords: [-0.2, 0.8, 2.7] },
  { id: 26, nombre: 'Centro de Salud La Loma', categoria: 'Centros de Salud', direccion: 'Cl. 55a #125a-5', barrio: 'La Loma', horario: '07:00 - 17:00', mapsUrl: mapLink('Centro de Salud La Loma Cl. 55a #125a-5'), coords: [-2.4, 3.0, -2.2] },
  { id: 27, nombre: 'Bancolombia Cajero San Javier', categoria: 'Bancos y Cajeros', direccion: 'Cra. 99 #47a-16', barrio: 'San Javier', horario: '24 horas', mapsUrl: mapLink('Bancolombia Cajero San Javier Cra. 99 #47a-16'), coords: [-3.3, 0.7, 1.4] },
  { id: 28, nombre: 'Cajero Servibanca San Javier', categoria: 'Bancos y Cajeros', direccion: 'Cra. 99', barrio: 'San Javier II', horario: '24 horas', mapsUrl: mapLink('Cajero Servibanca San Javier Cra. 99'), coords: [-3.4, 0.9, 0.4] },
  { id: 29, nombre: 'Comuna13 Hostal B&C', categoria: 'Alojamiento', direccion: 'Cl. 45 #98-25', barrio: 'San Javier', telefono: '3126714663', horario: 'Check-in 14:00', mapsUrl: mapLink('Comuna13 Hostal B&C Cl. 45 #98-25'), coords: [3.1, 1.8, -1.6] },
  { id: 30, nombre: 'Hostal del Cielo - Mirador 360° Medellín', categoria: 'Alojamiento', direccion: 'Cl. 55 #127-46 Int 108', barrio: 'Mirador 360', telefono: '3042936334', horario: 'Check-in 15:00', mapsUrl: mapLink('Hostal del Cielo Mirador 360 Medellin'), coords: [2.3, 3.1, -2.3] },
  { id: 31, nombre: 'Estación San Javier Metro Línea B / Metrocable Línea J', categoria: 'Transporte', direccion: 'Cra. 99 #45-41', barrio: 'San Javier', horario: '04:30 - 23:00', mapsUrl: mapLink('Estacion San Javier Metro Medellin'), coords: [-3.5, 0.7, -0.7] },
  { id: 32, nombre: 'Estación Metrocable Juan XXIII Línea J', categoria: 'Transporte', direccion: 'Cra. 99B #48A', barrio: 'Juan XXIII', horario: '04:30 - 23:00', mapsUrl: mapLink('Estacion Metrocable Juan XXIII Medellin'), coords: [-2.9, 2.2, -2.6] },
  { id: 33, nombre: 'Mirador Panorama Escaleras C13', categoria: 'Turismo', direccion: 'Cra. 110 #35f-40', barrio: 'La Independencia', horario: '09:00 - 21:00', mapsUrl: mapLink('Escaleras Electricas Comuna 13 Medellin'), coords: [1.2, 2.9, -2.4] },
];
