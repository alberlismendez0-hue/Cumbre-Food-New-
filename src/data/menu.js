export const categories = [
  { id: 'all', name: '🍽️ Todo', rawName: 'Todo', icon: '🍽️' },
  { id: 'navidad', name: '🎄 Edición Navidad', rawName: 'Edición Navidad', icon: '🎄' },
  { id: 'entradas', name: '🍟 Entradas', rawName: 'Entradas', icon: '🍟' },
  { id: 'hamburguesas_carne', name: '🍔 Burgers Carne', rawName: 'Burgers Carne', icon: '🍔' },
  { id: 'hamburguesas_pollo', name: '🍗 Burgers Pollo', rawName: 'Burgers Pollo', icon: '🍗' },
  { id: 'hamburguesas_chuleta', name: '🥩 Burgers Chuleta', rawName: 'Burgers Chuleta', icon: '🥩' },
  { id: 'platos', name: '🥘 Platos', rawName: 'Platos', icon: '🥘' },
  { id: 'combos', name: '🔥 Combos', rawName: 'Combos', icon: '🔥' },
  { id: 'bebidas', name: '🥤Bebidas', rawName: 'Bebidas', icon: '🥤' },

  
];

export const paymentMethods = [
  'Pago Móvil',
  'Efectivo USD / Bs',
  'Zelle',
  'Zinli',
  'Binance',
  'Transferencia Bancaria'
];

export const deliveryZones = [
  {
    id: 'pickup',
    name: 'Pick Up (Feria C.C. Plaza Mayor)',
    price: 0,
    description: 'Retiro en tienda sin costo adicional'
  },
  {
    id: 'zona_1',
    name: 'Zona $1.00',
    price: 1.0,
    description: 'Res. Rosa E, Las Marías 1 y 2, El Viaducto, El Campito, El Llanito, Hula, Sor Juana Inés, Cardenal Quintero.'
  },
  {
    id: 'zona_1_5',
    name: 'Zona $1.50',
    price: 1.5,
    description: 'C.C. Alto Prado, El Rodeo, Mons. Chacón, Los Bucares, Los Samanes, Parque Las Américas, Plaza de Toros, Centro, Belén, Glorias Patrias, Santa Elena, Campo de Oro, Av. 16, Av. Urdaneta, Gonzalo Picón, Paseo La Feria.'
  },
  {
    id: 'zona_2',
    name: 'Zona $2.00',
    price: 2.0,
    description: 'Santa Ana, La Hechicera, Campo Neblina, La Milagrosa, Santa Anita, Hoyada de Milla, Ocre, Santa Juana, Pie del Llano, Las Delias, Humboldt, Santa Bárbara, Pie de Monte, Buganvillas, C.C. Plaza Los Próceres, Pedro Rincón, La Pradera, El Caucho (Baja), El Rincón (Baja).'
  },
  {
    id: 'zona_2_5',
    name: 'Zona $2.50',
    price: 2.5,
    description: 'Lumonty, Urb. Mocotíes, Chorros de Milla, Belenzate, Las Tapias, La Sabana, Carrizal A y B, Pedregosa Baja (Hotel La Pedregosa, Materiales Los Andes, Gran Parada), Res. Sai Sai.'
  },
  {
    id: 'zona_3',
    name: 'Zona $3.00',
    price: 3.0,
    description: 'Pedregosa Media (Hotel Villa Ricardo - 2da Capilla), El Pedregal, Terrazas La Pedregosa, San Isidro, Los Cortijos, El Castor, Las Ardillas, Los Laureles, Casas del Campo, San Rafael, 1ra Capilla, Manuelita Sáenz, La Mata, Los Curos (Baja y Media), La Parroquia.'
  },
  {
    id: 'zona_3_5',
    name: 'Zona $3.50',
    price: 3.5,
    description: 'Zona Ind. Los Curos, Campo Claro, La Mara, Zumba, Pedregosa Alta (después 2da capilla), Los Curos Alta, El Chama (hasta Santa Catalina).'
  },
  {
    id: 'zona_4',
    name: 'Zona $4.00',
    price: 4.0,
    description: 'Estadio Metropolitano, Metroatletik.'
  },
  {
    id: 'zona_5_5',
    name: 'Zona $5.50',
    price: 5.5,
    description: 'Ejido (Casco Central).'
  }
];

// --- MODIFICADORES Y OPCIONES DE PERSONALIZACIÓN ---

export const BURGER_SIDES = [
  { id: 'chips', icon:'/chips.png', name: 'Papas Chips',  description: 'Crujientes y artesanales' },
  { id: 'francesas', icon:'🍟' , name: 'Papas Francesas', description: 'Doradas y al punto de sal', price: 1.0 },
  { id: 'yuquitas', icon:'🍟', name: 'Yuquitas Fritas',  description: 'Doradas y Crujientes' }
];

export const CHICKEN_COOKING_TYPES = [
  { id: 'crispy', name: ' Pollo Crispy', description: 'Empanizado extra crujiente' },
  { id: 'plancha', name: ' Pollo a la Plancha', description: 'Jugosa pechuga a la parrilla' }
];

export const BURGER_ADDONS = [
  { id: 'ad_queso_kraft', name: 'Queso Kraft', price: 1.0, icon: '🧀', category: 'quesos' },
  { id: 'ad_queso_asado', name: 'Queso Llanero Asado', price: 1.0, icon: '🧀', category: 'quesos' },
  { id: 'ad_cebolla_caram', name: 'Cebolla Caramelizada', price: 1.0, icon: '🧅', category: 'vegetales' },
  { id: 'ad_huevo', name: 'Huevo Frito', price: 1.0, icon: '🍳', category: 'extras' },
  { id: 'ad_aguacate', name: 'Aguacate', price: 1.0, icon: '🥑', category: 'vegetales' },
  { id: 'ad_fondue_mozz', name: 'Fondue Mozzarella', price: 1.0, icon: '🫕', category: 'quesos' },
  { id: 'ad_cebolla_vino', name: 'Cebolla en Vino de Mora', price: 1.5, icon: '🍷', category: 'vegetales' },
  { id: 'ad_tocineta', name: 'Tocineta Crujiente', price: 1.5, icon: '🥓', category: 'carnes' },
  { id: 'ad_champinones', name: 'Champiñones Salteados', price: 1.5, icon: '🍄', category: 'vegetales' },
  { id: 'ad_chorizo', name: 'Chorizo Ahumado', price: 1.5, icon: '🌭', category: 'carnes' },
  { id: 'ad_carne_150', name: 'Carne 150g Extra', price: 2.0, icon: '🥩', category: 'proteinas' },
  { id: 'ad_pollo_plancha', name: 'Pollo Plancha Extra', price: 2.0, icon: '🍗', category: 'proteinas' },
  { id: 'ad_lomito_150', name: 'Lomito 150g Extra', price: 2.5, icon: '🥩', category: 'proteinas' },
  { id: 'ad_chuleta', name: 'Chuleta Ahumada Extra', price: 2.5, icon: '🥩', category: 'proteinas' },
  { id: 'ad_pollo_crispy', name: 'Pollo Crispy Extra', price: 2.5, icon: '🍗', category: 'proteinas' }
];

export const CROSS_SELL_DRINKS = [
  { id: 'none', name: 'Ninguna', price: 0.0, icon: '🚫' },
  { id: 'lata', name: 'Refresco en Lata', price: 1.5, icon: '/latasoda.png' },
  { id: 'personal', name: 'Refresco Personal/Bombita', price: 1.0, icon: '/bombita.png', outOfStock: true }, 
  { id: '1l', name: 'Refresco 1L', price: 2.5, icon: '/soda.png' },
  { id: '1.5l', name: 'Refresco 1.5L', price: 3.0, icon: '/soda.png' },
  { id: '2l', name: 'Refresco 2L', price: 3.5, icon: '/soda.png' },
  { id: 'agua', name: 'Agua Mineral', price: 1.0, icon: '💧' }
 
];

export const DRINK_FLAVORS = [
  'Coca Cola',
  'Pepsi',
  'Chinotto / 7Up',
  'Kolita',
  'Naranja',
  'Uva',
  'Manzanita'

];

export const COMBO_1Y1_ALL_OPTIONS = [
  // Opciones de Carne
  'Cheeseburger Clásica (Carne)',
  'Pico León (Carne)',
  'Pico Toro (Carne)',
  'Pico Humboldt (Carne)',
  'Bosque Pino (Carne)',
  'Double Cheese & Bacon (Carne)',
  'Pico Codazzi (Carne)',
  // Opciones de Pollo
  'Pico Bonpland (Pollo)',
  'Pico Águila (Pollo)',
  'Mucubají (Pollo)',
  'Sanguchito de Pollo'
];

export const COMBO_1Y1_MEAT_OPTIONS = [
  'Cheeseburger Clásica',
  'Pico León',
  'Pico Toro',
  'Pico Humboldt',
  'Bosque Pino',
  'Double Cheese & Bacon',
  'Pico Codazzi'
];

export const COMBO_1Y1_CHICKEN_OPTIONS = [
  'Pico Bonpland',
  'Pico Águila',
  'Mucubají',
  'Sanguchito de Pollo'
];


export const PLATO_SIDES = [
  { id: 'francesas', name: 'Papas Francesas', icon: '🍟' },
  { id: 'chips', name: 'Papas Chips', icon: '/chips.png' },
  { id: 'pure', name: 'Puré de Papa', icon: '🥔' }
];

export const PLATO_SALADS = [
  '🥗 Ensalada César',
  '🥗 Ensalada Coleslaw'
];

export const ENTRADAS_SAUCE_OPTIONS = [
  'Kétchup',
  'Mayonesa',
  'BBQ',
  'Mostaza',
  'Salsa Tártara'
];

export const menuItems = [

  // --- EDICIÓN NAVIDAD ---
  {
    id: 'sanguchito_navideno_tradicional',
    name: 'SANGUCHITO NAVIDEÑO TRADICIONAL',
    category: 'navidad',
    price: 8.0,
    description:
      'Pan de papa 80 grs., 140 grs. de pernil, tomate y cebolla a la plancha, salsa M1 y facilistas kraft. Acompañado de 200 grs. de chips.',
    image: '/sanguchitotradicionalnavidad1.webp'
  },
  {
    id: 'sanguchito_navideno_cumbre',
    name: 'SANGUCHITO NAVIDEÑO ESTILO CUMBRE',
    category: 'navidad',
    price: 8.0,
    description:
      'Pan de papa 80 grs., 140 grs. de pernil, ensalada coleslaw y salsa bbq de la casa. Acompañado de 200 grs. de chips.',
    image: '/sanguchitotranquinavidad2.webp'
  },
  // --- ENTRADAS ---
  {
    id: 'ent_chips',
    name: 'Servicio de Chips',
    category: 'entradas',
    price: 5.0,
    description: '500gr de Chips de Papas. Acompañados con 2 salsas a escoger.',
    image: '/chips.webp',
    customization: {
      sauces: {
        required: true,
        max: 2,
        options: ['Kétchup', 'Mayonesa', 'BBQ', 'Mostaza', 'Salsa Tártara']
      }
    }
  },
  {
    id: 'ent_tequenos',
    name: 'Tequeños',
    category: 'entradas',
    price: 6.0,
    description: '5und.Crujientes tequeños acompañados de salsa tártara de la casa.',
    image: '/tequenos_nevados.webp',
    customization: {
      sauces: {
        required: true,
        max: 2,
        options: ['Kétchup', 'Mayonesa', 'BBQ', 'Mostaza', 'Salsa Tártara']
      }
    }
  },
  {
    id: 'ent_papas_francesas',
    name: 'Servicio de Papas Francesas',
    category: 'entradas',
    price: 6.0,
    description: '500 gr de Papas fritas con 2 salsas a escoger.',
    image: '/papas_sierra.webp',
    customization: {
      sauces: {
        required: true,
        max: 2,
        options: ['Kétchup', 'Mayonesa', 'BBQ', 'Mostaza', 'Salsa Tártara']
      }
    }
  },
  {
    id: 'ent_tenders',
    name: 'Tenders de Pollo',
    category: 'entradas',
    price: 7.0,
    description: '5und. Crujientes tenders de pollo con papas francesas y salsa a escoger.',
    image: '/tenders_pollo.webp',
    customization: {
      sauces: {
        required: true,
        max: 2,
        options: ['Kétchup', 'Mayonesa', 'BBQ', 'Mostaza', 'Salsa Tártara']
      }
    }
  },
  {
    id: 'ent_ensalada_cesar',
    name: 'Ensalada César',
    category: 'entradas',
    price: 9.0,
    description: 'Clásica ensalada césar con pollo crispy o a la plancha.',
    image: '/ensalada_cesar.webp',
    customization: {
      proteinCooking: {
        required: true,
        options: ['Pollo Crispy', 'Pollo a la Plancha']
      }
    }
  },
  {
    id: 'ent_papas_culata',
    name: 'Papas La Culata',
    category: 'entradas',
    price: 9.0,
    description: '500gr de Papas francesas bañadas en fondue de queso mozzarella, tocineta y maíz.',
    image: '/papas_culata.webp',
    customization: {
      extraProteins: [
        { id: 'extra_pollo', name: 'Extra Pollo', price: 2.0 },
        { id: 'extra_lomito', name: 'Extra Carne / Lomito', price: 2.5 },
        { id: 'extra_crispy', name: 'Extra Tiras Crispy', price: 2.5 }
      ]
    }
  },
  {
    id: 'ent_papas_mifafi',
    name: 'Papas Mifafí',
    category: 'entradas',
    price: 11.0,
    description: '500gr de Papas francesas con proteína a escoger (chuleta, lomito o pollo a la plancha), tocineta, maíz, salsas clásicas y queso de año.',
    image: '/papas_mifafi.webp',
    customization: {
      baseProtein: {
        required: true,
        options: ['Chuleta Ahumada', 'Lomito', 'Pollo a la Plancha']
      },
      extraProteins: [
        { id: 'extra_pollo', name: 'Extra Pollo', price: 2.0 },
        { id: 'extra_lomito', name: 'Extra Carne / Lomito', price: 2.5 },
        { id: 'extra_crispy', name: 'Extra Tiras Crispy', price: 2.5 }
      ]
    }
  },

  // --- HAMBURGUESAS CON CARNE ---
  {
    id: 'h_la_torre',
    name: 'Pico La Torre 4.547 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 13.0,
    description: 'Pan de papa 110g, stick fries, 150g carne de res, 150g pechuga de pollo, 150g chuleta ahumada, queso Kraft, pepinillos, tocineta y salsas de la casa. Incluye papas chips o yuquitas.',
    image: '/pico_la_torre.webp'
  },
  {
    id: 'h_bolivar',
    name: 'Pico Bolívar 4.978 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 12.0,
    description: 'Pan de papa 110g, 150g lomito marinado en chimichurri, 130g de pollo, pico de gallo, queso llanero asado, aguacate, chorizo de cerdo ahumado y tártara. Incluye papas chips o yuquitas.',
    image: '/pico_bolivar.webp'
  },
  {
    id: 'h_bosque_pino',
    name: 'Bosque Pino 2.500 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 9.0,
    description: 'Pan de papa 110g, 150g carne de res con fondue de queso mozzarella, cebollas caramelizadas en vino de mora, tocineta, lechuga, tomate y salsas clásicas. Incluye papas chips o yuquitas.',
    image: '/bosquepino.webp'
  },
  {
    id: 'h_double_cheese_bacon',
    name: 'Double Cheese & Bacon',
    category: 'hamburguesas_carne',
    price: 9.0,
    description: 'Pan de papa 110g, 200g carne de res con queso Kraft, tocineta crocante, pepinillos, cebolla, salsa de tomate y BBQ de la casa. Incluye papas chips o yuquitas.',
    image: '/doble_chesse_becon.webp'
  },
  {
    id: 'h_codazzi',
    name: 'Pico Codazzi 4.775 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 9.0,
    description: 'Pan de papa 110g, 150g carne de res, lechuga, queso asado, tocineta, piña asada con miel de papelón, mayomostaza y salsa BBQ. Incluye papas chips o yuquitas.',
    image: '/pico_codazzi.webp'
  },
  {
    id: 'h_humboldt',
    name: 'Pico Humboldt 4.940 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 8.5,
    description: 'Pan de papa 110g, 150g carne de res, ensalada rallada, stick fries, huevo frito, aguacate, tocineta y tártara. Incluye papas chips o yuquitas.',
    image: '/humbolt.webp'
  },
  {
    id: 'h_toro',
    name: 'Pico Toro 4.755 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 8.0,
    description: 'Pan de papa 80g, 150g lomito al chimichurri, pico de gallo, queso llanero asado, aguacate y tártara. Incluye papas chips o yuquitas.',
    image: '/pico_toro.webp'
  },
  {
    id: 'h_leon',
    name: 'Pico León 4.720 m.s.n.m.',
    category: 'hamburguesas_carne',
    price: 6.5,
    description: 'Pan de papa 80g, 100g carne de res, fondue de mozzarella, cebollas caramelizadas, lechuga, tomate y tártara. Incluye papas chips o yuquitas.',
    image: '/pico_leon.webp'
  },
  {
    id: 'h_cheeseburger',
    name: 'Cheeseburger Clásica',
    category: 'hamburguesas_carne',
    price: 6.0,
    description: 'Pan de papa 80g, 100g carne de res, queso Kraft, cebolla, pepinillos, salsa de tomate y BBQ de la casa. Incluye papas chips o yuquitas.',
    image: '/chesse_buguer.webp'
  },

  {
    id: 'h_pico_espejo',
    name: 'Pico Espejo',
    category: 'hamburguesas_carne',
    price: 8.0,
    description: 'Pan de papa 80g, 100g carne de res, facilitas Kraft, salsa M1 y mermelada de tocineta. Acompañada de papas francesas gratis.',
    image: '/picoespejo.png',
    isPicoEspejo: true
  },

  // --- HAMBURGUESAS CON POLLO ---
  /*
  {
    id: 'h_bonpland_competencia',
    name: 'Pico Bonpland (Edición Competencia) 🏆',
    category: 'hamburguesas_pollo',
    price: 6.99,
    basePrice: 6.99,
    description: 'Pan de papa 80g, 140grs de pechuga a la plancha, bañada en crema blanca con salteado de champiñones y tocinetas, papitas chiquitas para dar ese toque crunchy que no debe faltar, coronadocon queso de año y pimienta.',
    image: '/competencia1.png',
    isCompetenciaBurger: true,
    badge: '🏆 EDICIÓN COMPETENCIA'
  },
  */
  {
    id: 'h_bonpland',
    name: 'Pico Bonpland 4.823 m.s.n.m.',
    category: 'hamburguesas_pollo',
    price: 10.0,
    description: 'Pan de papa 110g, 150g pechuga (crispy o plancha), champiñones salteados con tocineta en crema de leche, stick fries y queso de año. Incluye papas chips o yuquitas.',
    image: '/bonpland.webp'
  },
  {
    id: 'h_aguila',
    name: 'Pico Águila 4.118 m.s.n.m.',
    category: 'hamburguesas_pollo',
    price: 9.0,
    description: 'Pan de papa 110g, 150g pechuga (crispy o plancha), tomate, lechuga, dip de ajoporro, tocineta y salsas clásicas. Incluye papas chips o yuquitas.',
    image: '/pico_aguila.webp'
  },
  {
    id: 'h_mucubaji',
    name: 'Mucubají 3.628 m.s.n.m.',
    category: 'hamburguesas_pollo',
    price: 9.0,
    description: 'Pan de papa 110g, 150g pechuga (crispy o plancha), ensalada césar, tocineta y queso de año. Incluye papas chips o yuquitas.',
    image: '/mucubaji.webp'
  },
  {
    id: 'h_sanguchito',
    name: 'Sanguchito de Pollo',
    category: 'hamburguesas_pollo',
    price: 8.0,
    description: 'Pan de papa 80g, 140g pollo crispy, queso Kraft, pepinillos, tocineta ahumada, salsa de tomate y BBQ de la casa. Incluye papas chips o yuquitas.',
    image: '/sangchito.webp'
  },

  // --- HAMBURGUESAS CON CHULETA ---
  {
    id: 'h_la_concha',
    name: 'Pico La Concha 4.922 m.s.n.m.',
    category: 'hamburguesas_chuleta',
    price: 9.0,
    description: 'Pan de papa 110g, 150g chuleta ahumada con BBQ, ensalada coleslaw y aros de cebolla crujientes. Incluye papas chips o yuquitas.',
    image: '/la_concha.webp'
  },

  // --- PLATOS ---
  {
    id: 'pl_pollo',
    name: 'Pollo a la Plancha o Crispy',
    category: 'platos',
    price: 8.0,
    description: 'Acompañante a elegir: papas francesas, chips o puré de papa + ensalada césar o coleslaw.',
    image: '/plato_pollo.webp'
  },
  {
    id: 'pl_chuleta',
    name: 'Chuleta Ahumada con Salsa BBQ',
    category: 'platos',
    price: 8.0,
    description: 'Acompañante a elegir: papas francesas, chips o puré de papa + ensalada césar o coleslaw.',
    image: '/plato_chuleta.webp'
  },
  {
    id: 'pl_lomito_salteado',
    name: 'Lomito Salteado',
    category: 'platos',
    price: 9.0,
    description: 'Lomito salteado con cebolla y pimentón en salsa BBQ. Incluye acompañante y ensalada.',
    image: '/plato_lomito_salteado.webp'
  },
  {
    id: 'pl_lomito_gratinado',
    name: 'Lomito Gratinado',
    category: 'platos',
    price: 9.0,
    description: 'Lomito cubierto con fondue de queso mozzarella. Incluye acompañante y ensalada.',
    image: '/plato_lomito_gratinado.webp'
  },
  /*
  {
    id: 'pl_parmigiana',
    name: 'Pechuga a la Parmigiana',
    category: 'platos',
    price: 9.0,
    description: 'Pechuga gratinada con salsa y queso. Incluye acompañante y ensalada.',
    image: '/plato_parmigiana.webp'
  },
  */
  {
    id: 'pl_pollo_crema',
    name: 'Pollo Plancha / Crispy en Crema',
    category: 'platos',
    price: 10.0,
    description: 'En crema blanca de champiñones y tocineta. Incluye acompañante y ensalada.',
    image: '/plato_pollo_crema.webp'
  },

  // --- COMBOS ---
  {
    id: 'cb_cheeseburger_sin_papas',
    name: 'Combo Cheeseburger (Sin Papas)',
    category: 'combos',
    price: 16.0,
    description: '4 cheeseburgers clásicas sin papas chips.',
    image: '/combo_chesse.webp'
  },
  {
    id: 'cb_cheeseburger_con_papas',
    name: 'Combo Cheeseburger (Con Papas)',
    category: 'combos',
    price: 18.0,
    description: '4 cheeseburgers clásicas con 2 raciones de papas chips.',
    image: '/combo_cheeseburger_conpapas.webp'
  },
  {
    id: 'cb_lomito',
    name: 'Combo Lomito',
    category: 'combos',
    price: 18.0,
    description: 'Burger Bolívar + Burger Toro + Refresco 1 Ltr.',
    image: '/combo_lomito.webp'
  },
  {
    id: 'cb_chicken',
    name: 'Combo Chicken',
    category: 'combos',
    price: 18.0,
    description: 'Escoge 2 burgers de pollo (crispy o plancha) + Refresco 1 Ltr.',
    image: '/combo_chicken.webp'
  },
  {
    id: 'cb_1_y_1',
    name: 'Combo 1 y 1',
    category: 'combos',
    price: 18.0,
    description: 'Una burger de carne y una burger de pollo a escoger + Refresco 1 Ltr (No incluye Bolívar ni La Torre).',
    image: '/combo_1y1.webp'
  },
  {
    id: 'cb_sierra_nevada',
    name: 'Combo Sierra Nevada',
    category: 'combos',
    price: 28.0,
    description: 'Cheeseburger + León + Bosque Pino + Humboldt + Refresco 1.5 Ltrs.',
    image: '/combo_sierra_nevada.webp'
  },

 // --- BEBIDAS ---
  {
    id: 'beb_refresco_lata',
    name: 'Refresco en Lata',
    category: 'bebidas',
    price: 1.5,
    description: 'Refresco frío en lata (355ml). Elige tu sabor favorito.',
    image: '/latacoca.webp',
    requiresFlavor: true,
  },
  {
    id: 'beb_refresco_personal',
    name: 'Refresco Personal / Bombita',
    category: 'bebidas',
    price: 1.0,
    description: 'Refresco personal frío. Elige tu sabor favorito.',
    image: '/bombitacoca.webp',
    requiresFlavor: true,
    outOfStock: true 
  },
  
  {
    id: 'beb_refresco_1l',
    name: 'Refresco 1L',
    category: 'bebidas',
    price: 2.5,
    description: 'Botella de refresco de 1 litro para compartir.',
    image: '/cocacola1lt.webp',
    requiresFlavor: true,
  },
  {
    id: 'beb_refresco_1_5l',
    name: 'Refresco 1.5L',
    category: 'bebidas',
    price: 3.0,
    description: 'Botella de refresco de 1.5 litros.',
    image: '/cocacola1lt.webp',
    requiresFlavor: true,
  },
  {
    id: 'beb_refresco_2l',
    name: 'Refresco 2L',
    category: 'bebidas',
    price: 3.5,
    description: 'Botella familiar de refresco de 2 litros.',
    image: '/coca2lt.webp',
    requiresFlavor: true,
  },
  {
    id: 'beb_agua_355',
    name: 'Agua Mineral 355ml',
    category: 'bebidas',
    price: 1.0,
    description: 'Agua mineral en botella pequeña de 355ml bien fría.',
    image: '/agua.webp',
    requiresFlavor: false,
  },
  {
    id: 'beb_agua_600',
    name: 'Agua Mineral 600ml',
    category: 'bebidas',
    price: 1.5,
    description: 'Agua mineral en botella de 600ml bien fría.',
    image: '/agua.webp',
    requiresFlavor: false,
  },

  
];