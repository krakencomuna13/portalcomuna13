export type FacultadCiudadela =
  | 'crear_objetos'
  | 'modificar_catalogo'
  | 'eliminar_elementos'
  | 'inventarios_globales'
  | 'planos_3d_infraestructura'
  | 'pagos_y_contratos'
  | 'eventos_y_salas_vip';

export interface PersonajeCiudadela {
  id: string;
  nombre: string;
  titulo: string;
  ubicacion: string;
  coordenadas: { x: number; z: number };
  descripcion: string;
  interaccionVirtual: string;
  interaccionPresencial: string;
  esSupremo?: boolean;
  facultadesIniciales: FacultadCiudadela[];
}

export interface PuntoInstitucional {
  id: string;
  nombre: string;
  categoria: 'servicios_publicos' | 'financiero' | 'abastecimiento';
  ubicacion: string;
  coordenadas: { x: number; z: number };
  escalable: boolean;
  particularidadVirtual: string;
  particularidadPresencial: string;
}

export interface ItemTiendaCiudadela {
  id: string;
  nombre: string;
  tipo: 'escudo' | 'emblema' | 'objeto';
  precioCop: number;
  beneficio: string;
  emisor: string;
}

export const CATALOGO_FACULTADES: { id: FacultadCiudadela; etiqueta: string }[] = [
  { id: 'crear_objetos', etiqueta: 'Crear Objetos y Experiencias' },
  { id: 'modificar_catalogo', etiqueta: 'Modificar Precios y Servicios' },
  { id: 'eliminar_elementos', etiqueta: 'Eliminar / Depurar Registros' },
  { id: 'inventarios_globales', etiqueta: 'Controlar Inventarios Globales' },
  { id: 'planos_3d_infraestructura', etiqueta: 'Editar Planos 3D e Iluminacion' },
  { id: 'pagos_y_contratos', etiqueta: 'Gestionar Pagos y Contratos' },
  { id: 'eventos_y_salas_vip', etiqueta: 'Abrir Salas VIP y Eventos' },
];

export const PERSONAJES_CIUDADELA: PersonajeCiudadela[] = [
  {
    id: 'yessy',
    nombre: 'Yessy',
    titulo: 'Servidor de Dios de la Ciudadela · Arquitecto Supremo (Padre de Cristopher)',
    ubicacion: 'Torre de Gobernanza & Kraken Digital Labs (Sede Central)',
    coordenadas: { x: 0, z: 0 },
    descripcion: 'Autoridad maxima de la ciudadela con poder total para crear, modificar, eliminar, experimentar, emprender y otorgar o quitar poderes a todos los miembros.',
    interaccionVirtual: 'Consola Suprema en vivo sobre propiedades, roles, economia 90/10, LEDs y salas multijugador.',
    interaccionPresencial: 'Direccion general y oficina central Kraken Digital Labs en Comuna 13.',
    esSupremo: true,
    facultadesIniciales: [
      'crear_objetos',
      'modificar_catalogo',
      'eliminar_elementos',
      'inventarios_globales',
      'planos_3d_infraestructura',
      'pagos_y_contratos',
      'eventos_y_salas_vip',
    ],
  },
  {
    id: 'cristopher',
    nombre: 'Cristopher',
    titulo: 'Hijo de Dios, Protegido y Agraciado (Corazon de la Comunidad)',
    ubicacion: 'Plaza de la Bendicion & Pollos Mario',
    coordenadas: { x: 4, z: -3 },
    descripcion: 'Protegido y agraciado, amado por toda la comunidad de la Comuna 13.',
    interaccionVirtual: 'Otorga multiplicadores de bienvenida y bendiciones en el recorrido solo, en pareja o en grupo.',
    interaccionPresencial: 'Anfitrion especial en la ruta gastronomica y comunitaria.',
    facultadesIniciales: ['eventos_y_salas_vip', 'crear_objetos'],
  },
  {
    id: 'kraken-oficina',
    nombre: 'Kraken Digital Labs (Oficina Central)',
    titulo: 'Punto de Venta Oficial de Servicios de la Ciudad',
    ubicacion: 'Plaza Principal · Acceso Escaleras Electricas Tramo 1',
    coordenadas: { x: 0, z: 2 },
    descripcion: 'Lugar dotado por fuera y por dentro: desarrollo web, pauta LED 24/7, grabacion NFC, tours y analitica en tiempo real.',
    interaccionVirtual: 'Interior 3D navegable con sala de comando, pantallas en vivo y contratacion de servicios.',
    interaccionPresencial: 'Punto fisico de atencion, ventas y activacion NFC.',
    facultadesIniciales: ['crear_objetos', 'modificar_catalogo', 'pagos_y_contratos', 'eventos_y_salas_vip'],
  },
  {
    id: 'juan',
    nombre: 'Juan',
    titulo: 'Guardian Sabio · Creador de Ciudades Inteligentes',
    ubicacion: 'Observatorio Smart City & Planos 2D/3D',
    coordenadas: { x: -6, z: 4 },
    descripcion: 'Disena la arquitectura inteligente, sensores urbanos y evolucion 3D de la ciudadela.',
    interaccionVirtual: 'Visualizacion y edicion de planos arquitectonicos 2D/3D y urbanismo.',
    interaccionPresencial: 'Asesoria de infraestructura tecnologica y smart city.',
    facultadesIniciales: ['planos_3d_infraestructura', 'crear_objetos'],
  },
  {
    id: 'yonathan',
    nombre: 'Yonathan',
    titulo: 'Guardian Voraz · Ciberseguridad, Hacking e Informatica',
    ubicacion: 'Bunker de Seguridad & Red NFC',
    coordenadas: { x: -8, z: -2 },
    descripcion: 'Protege la integridad criptografica SHA-256, transacciones, servidores y chips NFC.',
    interaccionVirtual: 'Auditoria de seguridad, verificacion de firmas y retos de ciberseguridad.',
    interaccionPresencial: 'Soporte informatico y blindaje digital de los locales.',
    facultadesIniciales: ['eliminar_elementos', 'planos_3d_infraestructura'],
  },
  {
    id: 'steven-maxibienes',
    nombre: 'Steven (Maxi Bienes)',
    titulo: 'Broker Inmobiliario & Alquiler de Mobiliario',
    ubicacion: 'Agencia Maxi Bienes & Showroom (Recorre los 33 Negocios)',
    coordenadas: { x: 7, z: 5 },
    descripcion: 'Recorre el barrio negocio por negocio cerrando ventas a nivel nacional e internacional, ademas de venta y alquiler de mobiliario.',
    interaccionVirtual: 'Portafolio de propiedades 3D, planos parcelarios y catalogo de mobiliario.',
    interaccionPresencial: 'Visitas comerciales negocio por negocio y cierres inmobiliarios.',
    facultadesIniciales: ['modificar_catalogo', 'pagos_y_contratos', 'planos_3d_infraestructura'],
  },
  {
    id: 'stela',
    nombre: 'Stela',
    titulo: 'Ventas y Alquiler de Mobiliario',
    ubicacion: 'Showroom Mobiliario & Montajes C13',
    coordenadas: { x: 8, z: 6 },
    descripcion: 'Especialista en equipamiento de locales, terrazas, sillas, mesas y montajes.',
    interaccionVirtual: 'Cotizador online de compra y alquiler de mobiliario.',
    interaccionPresencial: 'Entrega y montaje fisico de mobiliario en comercios y eventos.',
    facultadesIniciales: ['modificar_catalogo', 'inventarios_globales'],
  },
  {
    id: 'tommy',
    nombre: 'Tommy',
    titulo: 'Inversores USA',
    ubicacion: 'Lounge de Inversion Internacional (Mirador Alto)',
    coordenadas: { x: 10, z: -8 },
    descripcion: 'Conecta capital estadounidense y aliados globales con proyectos de alto impacto en Comuna 13.',
    interaccionVirtual: 'Sala VIP en USD (PayPal/Inversiones) y metricas de retorno en vivo.',
    interaccionPresencial: 'Rondas ejecutivas con inversionistas internacionales.',
    facultadesIniciales: ['eventos_y_salas_vip', 'pagos_y_contratos'],
  },
  {
    id: 'argemiro',
    nombre: 'Argemiro',
    titulo: 'Enlace Europa',
    ubicacion: 'Pabellon Internacional Europa',
    coordenadas: { x: -10, z: -8 },
    descripcion: 'Puente comercial y turistico entre Europa y la Comuna 13.',
    interaccionVirtual: 'Reservas grupales europeas y convenios internacionales.',
    interaccionPresencial: 'Atencion a delegaciones y agencias de viaje europeas.',
    facultadesIniciales: ['eventos_y_salas_vip', 'modificar_catalogo'],
  },
  {
    id: 'marcela',
    nombre: 'Marcela',
    titulo: 'Traductora Oficial Multilingue',
    ubicacion: 'Centro de Bienvenida Turistica (Acceso Principal)',
    coordenadas: { x: 2, z: 6 },
    descripcion: 'Facilita la comunicacion sin barreras entre visitantes extranjeros y comerciantes locales.',
    interaccionVirtual: 'Asistencia multilingue en salas en pareja o grupo.',
    interaccionPresencial: 'Interpretacion en vivo en recorridos y negociaciones.',
    facultadesIniciales: ['eventos_y_salas_vip'],
  },
  {
    id: 'donber-trio',
    nombre: 'Donber (y sus 2 companeros)',
    titulo: 'Personaje Comico de la Comunidad (Trio Itinerante)',
    ubicacion: 'Itinerante por Escaleras Electricas y Miradores',
    coordenadas: { x: -3, z: 3 },
    descripcion: 'El alma humoristica del barrio; recorre la ciudadela junto a sus dos companeros animando a locales y turistas.',
    interaccionVirtual: 'Trivias comicas, retos interactivos y entrega de insignias sorpresa.',
    interaccionPresencial: 'Shows callejeros, bienvenida alegre y fotos con tarjetas VIP.',
    facultadesIniciales: ['eventos_y_salas_vip', 'crear_objetos'],
  },
  {
    id: 'maria-estilista',
    nombre: 'Maria',
    titulo: 'Estilista del Proyecto (Integrada a Peluqueros y Barberos)',
    ubicacion: 'Estudio Imagen & Red de Barberias C13',
    coordenadas: { x: -5, z: 7 },
    descripcion: 'Articula a todos los peluqueros y barberos del sector en una red unificada de estilo e imagen.',
    interaccionVirtual: 'Reserva de turnos, estilos urbanos y paquetes de imagen.',
    interaccionPresencial: 'Atencion en estudio y red de barberias aliadas.',
    facultadesIniciales: ['modificar_catalogo', 'eventos_y_salas_vip'],
  },
  {
    id: 'rosa',
    nombre: 'Rosa',
    titulo: 'Tortas, Viveres, Bebidas, Alimentos Ambulante, Eventos y Contratos',
    ubicacion: 'Kiosco Movil & Central de Catering/Eventos',
    coordenadas: { x: 5, z: 2 },
    descripcion: 'Abastece al paso con tortas, bebidas y viveres, y gestiona contratos de alimentacion para eventos.',
    interaccionVirtual: 'Pedidos rapidos y contratacion de catering para grupos.',
    interaccionPresencial: 'Venta ambulante en puntos estrategicos y logistica de eventos.',
    facultadesIniciales: ['modificar_catalogo', 'pagos_y_contratos', 'inventarios_globales'],
  },
  {
    id: 'gabriel',
    nombre: 'Gabriel',
    titulo: 'Inventarios Globales de Todo',
    ubicacion: 'Centro de Control de Stock & Suministros',
    coordenadas: { x: -7, z: 0 },
    descripcion: 'Administra el inventario global de productos, insumos y activos NFC de toda la ciudadela.',
    interaccionVirtual: 'Tablero maestro de existencias y reposicion.',
    interaccionPresencial: 'Auditoria fisica de bodegas y entregas.',
    facultadesIniciales: ['inventarios_globales', 'modificar_catalogo'],
  },
  {
    id: 'jorge-gasolina',
    nombre: 'Jorge',
    titulo: 'Estacion de Gasolina',
    ubicacion: 'Estacion de Servicio & Movilidad (Acceso Vial)',
    coordenadas: { x: 12, z: 8 },
    descripcion: 'Punto estrategico de combustible y movilidad para transporte turistico y logistico.',
    interaccionVirtual: 'Vales digitales de combustible y convenios de flota.',
    interaccionPresencial: 'Suministro en estacion de servicio.',
    facultadesIniciales: ['modificar_catalogo', 'pagos_y_contratos'],
  },
  {
    id: 'pollos-mario',
    nombre: 'Pollos Mario',
    titulo: 'Gastronomia Insignia & Punto Familiar',
    ubicacion: 'Corredor Gastronomico Central',
    coordenadas: { x: 4, z: -2 },
    descripcion: 'Referente gastronomico de la comunidad, hogar de encuentro junto a Cristopher.',
    interaccionVirtual: 'Menu 3D interactivo y pedidos online con Wompi/PayPal.',
    interaccionPresencial: 'Atencion en mesa y para llevar con tarjeta NFC.',
    facultadesIniciales: ['modificar_catalogo', 'pagos_y_contratos'],
  },
  {
    id: 'mario-electricista',
    nombre: 'Mario el Electricista',
    titulo: 'El Propio · Infraestructura Electrica e Iluminacion LED',
    ubicacion: 'Subestacion Electrica & Taller Neon/LED',
    coordenadas: { x: -9, z: 5 },
    descripcion: 'Responsable de la energia, redes electricas y pantallas LED de los locales.',
    interaccionVirtual: 'Control de ambientacion luminica y diagnostico tecnico.',
    interaccionPresencial: 'Instalaciones electricas y mantenimiento en sitio.',
    facultadesIniciales: ['planos_3d_infraestructura'],
  },
  {
    id: 'viviana',
    nombre: 'Viviana',
    titulo: 'Aseo y Sostenibilidad Ambiental',
    ubicacion: 'Estacion Eco-Limpia & Brigada Ambiental',
    coordenadas: { x: 3, z: 8 },
    descripcion: 'Mantiene impecables los espacios de la ciudadela y lidera las buenas practicas ambientales.',
    interaccionVirtual: 'Misiones ecologicas y puntos limpios en el mapa.',
    interaccionPresencial: 'Gestion de aseo y cuidado de zonas comunes.',
    facultadesIniciales: ['crear_objetos'],
  },
  {
    id: 'alejo-mopri',
    nombre: 'Alejo Mopri Cafe',
    titulo: 'Cafe de Especialidad y Abastecimiento',
    ubicacion: 'Cafe Mopri & Punto de Tostion',
    coordenadas: { x: -2, z: -5 },
    descripcion: 'Cafe de origen y linea de abastecimiento cafetero para los comercios aliados.',
    interaccionVirtual: 'Tienda de cafe en grano/molido y pedidos B2B.',
    interaccionPresencial: 'Barra de cafe y despacho a tiendas.',
    facultadesIniciales: ['modificar_catalogo', 'inventarios_globales'],
  },
  {
    id: 'anni-juegos',
    nombre: 'Anni (Mama de Alejo Mopri)',
    titulo: 'Juegos de Mesa y Cultura Tradicional',
    ubicacion: 'Salon de Juegos de Mesa & Tertulia C13',
    coordenadas: { x: -3, z: -6 },
    descripcion: 'Anfitriona de los juegos de mesa para disfrutar solo, en pareja o en grupo.',
    interaccionVirtual: 'Mesas virtuales de parques, domino, ajedrez y cartas.',
    interaccionPresencial: 'Salon de juegos fisicos junto a Cafe Mopri.',
    facultadesIniciales: ['eventos_y_salas_vip', 'crear_objetos'],
  },
  {
    id: 'carlos-confianza',
    nombre: 'Carlos (Hermano de Ana)',
    titulo: 'Persona Noble de Buen Corazon y Confianza',
    ubicacion: 'Punto de Custodia, Apoyo Comunitario y Logistica',
    coordenadas: { x: 1, z: -4 },
    descripcion: 'Pilar de confianza, nobleza y respaldo operativo en toda la ciudadela.',
    interaccionVirtual: 'Validacion de entregas y acompanamiento seguro.',
    interaccionPresencial: 'Custodia, apoyo directo y logistica de confianza.',
    facultadesIniciales: ['inventarios_globales', 'pagos_y_contratos'],
  },
];

export const PUNTOS_INSTITUCIONALES: PuntoInstitucional[] = [
  {
    id: 'epm-empresas-publicas',
    nombre: 'EPM · Empresas Publicas (Punto de Atencion)',
    categoria: 'servicios_publicos',
    ubicacion: 'Pabellon Servicios Publicos · Tramo 2',
    coordenadas: { x: -4, z: 1 },
    escalable: true,
    particularidadVirtual: 'Consulta de servicios, simulacion de eficiencia energetica y modulo preparado para crecer con nuevos tramites.',
    particularidadPresencial: 'Punto de orientacion ciudadana y enlace de servicios publicos.',
  },
  {
    id: 'wompi-bancolombia-pse',
    nombre: 'Hub Financiero: Wompi · Bancolombia · PSE',
    categoria: 'financiero',
    ubicacion: 'Distrito Financiero C13 (Junto a Kraken)',
    coordenadas: { x: 2, z: 0 },
    escalable: true,
    particularidadVirtual: 'Pagos inmediatos en COP con Nequi, PSE, Bancolombia y dispersión automatica 90/10.',
    particularidadPresencial: 'Asistencia de pagos digitales y corresponsalia aliada.',
  },
  {
    id: 'mastercard-visa-global',
    nombre: 'Modulo Pagos Globales: Mastercard · Visa · PayPal',
    categoria: 'financiero',
    ubicacion: 'Acceso Turistas Internacionales',
    coordenadas: { x: 3, z: 1 },
    escalable: true,
    particularidadVirtual: 'Checkout internacional en USD para turistas extranjeros y compra de escudos/emblemas.',
    particularidadPresencial: 'Red de datafonos contactless y NFC en los 33 comercios.',
  },
  {
    id: 'mayorista-abastecimiento',
    nombre: 'Central Mayorista de Abastecimiento Masivo',
    categoria: 'abastecimiento',
    ubicacion: 'Zona Logistica & Abastecimiento B2B',
    coordenadas: { x: -11, z: 2 },
    escalable: true,
    particularidadVirtual: 'Linea de abastecimiento masivo online para surtir tiendas y negocios de la ciudadela.',
    particularidadPresencial: 'Distribucion mayorista de viveres, bebidas e insumos.',
  },
];

export const TIENDA_ESCUDOS_OBJETOS: ItemTiendaCiudadela[] = [
  {
    id: 'escudo-escaleras-13',
    nombre: 'Escudo Oficial Escaleras Electricas C13',
    tipo: 'escudo',
    precioCop: 25000,
    beneficio: 'Insignia 3D sobre tu avatar + 10% descuento en cafes aliados.',
    emisor: 'Ciudadela Comuna 13',
  },
  {
    id: 'emblema-guardian-kraken',
    nombre: 'Emblema Guardian Digital Kraken',
    tipo: 'emblema',
    precioCop: 45000,
    beneficio: 'Acceso a salas VIP en grupo y entrada prioritaria a eventos.',
    emisor: 'Kraken Digital Labs',
  },
  {
    id: 'corona-gracia-cristopher',
    nombre: 'Emblema Bendicion de Cristopher',
    tipo: 'emblema',
    precioCop: 30000,
    beneficio: 'Aura dorada comunitaria y puntos dobles en rutas gastronomicas.',
    emisor: 'Plaza de la Bendicion',
  },
  {
    id: 'llave-maestra-nfc-vip',
    nombre: 'Objeto Digital: Llave Maestra + Llavero NFC Fisico',
    tipo: 'objeto',
    precioCop: 55000,
    beneficio: 'Incluye llavero circular NFC fisico programado + pase global.',
    emisor: 'Kraken & Gabriel Inventarios',
  },
];
