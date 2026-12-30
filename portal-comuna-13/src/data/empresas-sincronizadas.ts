export interface EmpresaParcelaSync {
  orden: number;
  parcelaId: string;
  email?: string;
  nombre: string;
  categoria: "Comida" | "Café" | "Turismo" | "Guías" | "Tecnología" | "Desarrollo de Territorios";
  membresia: "Emprendedor" | "Aliado Oro" | "Patron VIP";
  nivel: number;
  plano: string;
  inventario: string[];
  servicios: string[];
}

export const EMPRESAS_PARCELAS_SYNC: EmpresaParcelaSync[] = [
  {
    "orden": 0,
    "parcelaId": "EST-01",
    "nombre": "Estación San Javier Metro",
    "categoria": "Desarrollo de Territorios",
    "membresia": "Patron VIP",
    "nivel": 1,
    "plano": "Plano Infraestructura EST-01 · Estación San Javier & Metrocable",
    "inventario": [
      "Acceso Línea B Metro",
      "Plataforma Metrocable J",
      "Taquilla Cívica"
    ],
    "servicios": [
      "Conexión Metro",
      "Conexión Metrocable",
      "Punto de Información Turística"
    ]
  },
  {
    "orden": 1,
    "parcelaId": "P-06",
    "nombre": "Berracas de la 13",
    "categoria": "Comida",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Comercial P-06 · Cocina & Terraza",
    "inventario": [
      "Bandeja Paisa Especial",
      "Empanadas de la 13",
      "Jugo Natural"
    ],
    "servicios": [
      "Mesa reservada",
      "Para llevar",
      "Domicilio sector"
    ]
  },
  {
    "orden": 2,
    "parcelaId": "P-07",
    "nombre": "El Rancho de Guelo",
    "categoria": "Comida",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Comercial P-07 · Salón & Parrilla",
    "inventario": [
      "Chicharrón Crocante",
      "Picada C13",
      "Bebidas Típicas"
    ],
    "servicios": [
      "Reserva grupos",
      "Música en vivo",
      "Pago digital"
    ]
  },
  {
    "orden": 3,
    "parcelaId": "P-08",
    "nombre": "LAS PAISITAS DE LA 13",
    "categoria": "Comida",
    "membresia": "Emprendedor",
    "nivel": 1,
    "plano": "Plano Local P-08 · Barra Express",
    "inventario": [
      "Arepa de Choclo",
      "Patacón con Todo",
      "Limonada de Coco"
    ],
    "servicios": [
      "Atención rápida",
      "Pago QR / Wompi"
    ]
  },
  {
    "orden": 4,
    "parcelaId": "P-10",
    "nombre": "Búnker C13",
    "categoria": "Comida",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano VIP P-10 · Dos Niveles & Mirador",
    "inventario": [
      "Hamburguesa Búnker",
      "Cócteles de Autor",
      "Tabla Urbana"
    ],
    "servicios": [
      "Reserva VIP",
      "Eventos privados",
      "WiFi 5G"
    ]
  },
  {
    "orden": 5,
    "parcelaId": "P-11",
    "nombre": "Fonda Familia 13",
    "categoria": "Comida",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Comercial P-11 · Fonda Típica",
    "inventario": [
      "Sancocho Trifásico",
      "Mondongo Paisa",
      "Mazamorra"
    ],
    "servicios": [
      "Almuerzo familiar",
      "Reserva previa"
    ]
  },
  {
    "orden": 6,
    "parcelaId": "P-13",
    "nombre": "MERAKI 13 GASTROBAR",
    "categoria": "Comida",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano VIP P-13 · Terraza Gastrobar",
    "inventario": [
      "Tapas Fusion",
      "Cóctel Meraki",
      "Postre de Café"
    ],
    "servicios": [
      "Reserva nocturna",
      "DJ en vivo",
      "Pago PayPal/Wompi"
    ]
  },
  {
    "orden": 7,
    "parcelaId": "P-14",
    "nombre": "El Faro C13",
    "categoria": "Comida",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Mirador P-14 · Balcón Panorámico",
    "inventario": [
      "Menú Mirador",
      "Cerveza Artesanal",
      "Entradas"
    ],
    "servicios": [
      "Vista 360°",
      "Reserva atardecer"
    ]
  },
  {
    "orden": 8,
    "parcelaId": "P-17",
    "nombre": "Cremas Doña Consuelo",
    "categoria": "Comida",
    "membresia": "Emprendedor",
    "nivel": 1,
    "plano": "Plano Local P-17 · Vitrina Tradicional",
    "inventario": [
      "Crema de Mango Biche",
      "Crema de Maracuyá",
      "Salpicón"
    ],
    "servicios": [
      "Atención al paso",
      "Pago efectivo y QR"
    ]
  },
  {
    "orden": 9,
    "parcelaId": "P-18",
    "nombre": "Cafe Waikao de la 13",
    "categoria": "Café",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Café P-18 · Barra de Filtrados",
    "inventario": [
      "Cappuccino Waikao",
      "Espresso de Origen",
      "Torta de Zanahoria"
    ],
    "servicios": [
      "Cata de café",
      "WiFi visitantes"
    ]
  },
  {
    "orden": 10,
    "parcelaId": "P-19",
    "nombre": "Kapeira - Comuna 13",
    "categoria": "Café",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano Café P-19 · Lounge & Tienda",
    "inventario": [
      "Café en Grano 340g",
      "Cold Brew C13",
      "Brunch Paisa"
    ],
    "servicios": [
      "Tienda de origen",
      "Exportación",
      "Reserva mesa"
    ]
  },
  {
    "orden": 11,
    "parcelaId": "P-21",
    "nombre": "Café Aroma de barrio",
    "categoria": "Café",
    "membresia": "Emprendedor",
    "nivel": 1,
    "plano": "Plano Local P-21 · Cafetería",
    "inventario": [
      "Tinto Campesino",
      "Café con Leche",
      "Buñuelo & Pandebono"
    ],
    "servicios": [
      "Desayunos",
      "Pago QR"
    ]
  },
  {
    "orden": 12,
    "parcelaId": "P-27",
    "nombre": "Coffe Shop Escaleras Eletricas",
    "categoria": "Café",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Escaleras P-27 · Punto Estratégico",
    "inventario": [
      "Frappé de Café",
      "Latte Vainilla",
      "Waffle"
    ],
    "servicios": [
      "Punto encuentro",
      "Pago digital"
    ]
  },
  {
    "orden": 13,
    "parcelaId": "P-28",
    "nombre": "Coffee Shop com 13",
    "categoria": "Café",
    "membresia": "Emprendedor",
    "nivel": 1,
    "plano": "Plano Local P-28 · Barra Urbana",
    "inventario": [
      "Americano Especial",
      "Moccachino",
      "Brownie"
    ],
    "servicios": [
      "Take away",
      "Recarga móvil"
    ]
  },
  {
    "orden": 14,
    "parcelaId": "OBJ-31",
    "nombre": "Casa neón",
    "categoria": "Turismo",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano Turístico OBJ-31 · Galería Neón",
    "inventario": [
      "Entrada Experiencia Neón",
      "Sesión Fotográfica",
      "Souvenir"
    ],
    "servicios": [
      "Tour nocturno",
      "Spots Instagram",
      "Ticket QR"
    ]
  },
  {
    "orden": 15,
    "parcelaId": "P-32",
    "nombre": "Origen comuna 13",
    "categoria": "Turismo",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Cultural P-32 · Museo & Tienda",
    "inventario": [
      "Recorrido Histórico",
      "Artesanía Local",
      "Camiseta C13"
    ],
    "servicios": [
      "Guía bilingüe",
      "Reserva grupal"
    ]
  },
  {
    "orden": 16,
    "parcelaId": "OBJ-33",
    "nombre": "RENACER - Galería Creativa Comuna 13",
    "categoria": "Turismo",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano Galería OBJ-33 · Estudio & Arte",
    "inventario": [
      "Obra en Lienzo",
      "Taller de Spray",
      "Print Firmado"
    ],
    "servicios": [
      "Taller artístico",
      "Envío internacional"
    ]
  },
  {
    "orden": 17,
    "parcelaId": "OBJ-34",
    "nombre": "Topo art",
    "categoria": "Turismo",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Arte OBJ-34 · Vitrina Graffiti",
    "inventario": [
      "Gorra Intervenida",
      "Sticker Pack",
      "Lienzo Urbano"
    ],
    "servicios": [
      "Arte personalizado",
      "Pago PayPal/Wompi"
    ]
  },
  {
    "orden": 18,
    "parcelaId": "P-35",
    "nombre": "SOMOS 13 COLOMBIA",
    "categoria": "Turismo",
    "membresia": "Aliado Oro",
    "nivel": 2,
    "plano": "Plano Turístico P-35 · Hub de Experiencias",
    "inventario": [
      "Souvenir Oficial",
      "Tour Cultural",
      "Foto Instantánea"
    ],
    "servicios": [
      "Información turística",
      "Reserva online"
    ]
  },
  {
    "orden": 19,
    "parcelaId": "P-36",
    "nombre": "Escalas eléctricas de la Comuna 13 - Mirador de la Mano Neón",
    "categoria": "Turismo",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano Emblemático P-36 · Mirador Mano Neón",
    "inventario": [
      "Acceso Mirador Mano Neón",
      "Foto Panorámica VIP",
      "Bebida de Bienvenida"
    ],
    "servicios": [
      "Acceso prioritario QR",
      "Horario extendido"
    ]
  },
  {
    "orden": 20,
    "parcelaId": "P-38",
    "nombre": "Graffitour Comuna13. Medellín",
    "categoria": "Guías",
    "membresia": "Patron VIP",
    "nivel": 3,
    "plano": "Plano Operativo P-38 · Punto de Partida",
    "inventario": [
      "Graffitour Clásico (2.5h)",
      "Tour Privado Bilingüe",
      "Experiencia Spray + Show"
    ],
    "servicios": [
      "Guías certificados RNT",
      "Seguro incluido",
      "Reserva inmediata"
    ]
  },
  {"orden":21,"parcelaId":"P-39","nombre":"Kraken Digital Labs","email":"krakendigitalabs@gmail.com","categoria":"Tecnología","membresia":"Patron VIP","nivel":1,"plano":"Plano Sede Central P-39 · Oficina & Estudio 3D","inventario":["Desarrollo Web","Pauta Pantalla LED 24/7","Grabación NFC"],"servicios":["Centro de Mando","Soporte Técnico","Venta de Servicios"]},
  {"orden":22,"parcelaId":"P-40","nombre":"Portal Necocli","email":"portalnecocli@gmail.com","categoria":"Turismo","membresia":"Emprendedor","nivel":1,"plano":"Plano Nodo Aliado P-40 · Red de Portales","inventario":["Paquetes Turísticos Necoclí","Conexión Regional"],"servicios":["Promoción cruzada","Reservas WhatsApp"]},
  {"orden":23,"parcelaId":"P-41","nombre":"Marias Tortas","email":"tortasmariasnecocli@gmail.com","categoria":"Comida","membresia":"Emprendedor","nivel":1,"plano":"Plano Repostería P-41 · Vitrina & Pedidos","inventario":["Tortas Artesanales","Postres por Porción","Pedidos Especiales"],"servicios":["Encargos para eventos","Pago QR / Wompi"]},
  {"orden":24,"parcelaId":"P-42","nombre":"Yessy L. Hernandez","email":"y.e.s.s.y.a.l.h@gmail.com","categoria":"Desarrollo de Territorios","membresia":"Emprendedor","nivel":1,"plano":"Plano Ciudadela P-42 · Gestión & Supervisión","inventario":["Acompañamiento Territorial","Coordinación de Red NFC"],"servicios":["Gestión de perfiles","Control operativo"]}
];

export const MAPA_PARCELA_A_EMPRESA = Object.fromEntries(
  EMPRESAS_PARCELAS_SYNC.map((e) => [e.parcelaId, e])
);
export const MAPA_ORDEN_A_EMPRESA = Object.fromEntries(
  EMPRESAS_PARCELAS_SYNC.map((e) => [e.orden, e])
);
