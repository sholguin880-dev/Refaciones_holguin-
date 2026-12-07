export type VehiculoTipo = 'auto' | 'ligero' | 'tracto' | 'remolque';

export interface Categoria {
  id: string;
  nombre: string;
  icono: string;
  desc: string;
  piezas: string[];
}

export interface Producto {
  nombre: string;
  icono: string;
  veh: VehiculoTipo[];
  exacta: Partial<Record<VehiculoTipo, string>>;
  tipos: string;
  medidas: string;
}

export interface Variante {
  id: number;
  pieza: string;
  grupo: string;
  medida: string;
  nota: string;
}

export interface CartItem {
  k: string;
  pieza: string;
  grupo: string;
  medida: string;
  qty: number;
  det: string;
}

export interface ProductoBD {
  id: number;
  nombre: string;
  precio: number | null;
  stock: number;
  medida?: string;
}

export const ASSETS = {
  logo: './assets/aistudio/WhatsApp_Image_2026-12-03_at_6.37.22_PM_2c060fc3.jpeg',
  fachada: './assets/aistudio/local_externo_5eaccf27.jpeg',
  mostrador: './assets/aistudio/mostrador_6265773a.jpeg',
  pasillo: './assets/aistudio/pasillo_bcfb6028.jpeg',
  mostrador1: './assets/aistudio/mostrador_1_ea579d5b.jpeg',
  mostrador2: './assets/aistudio/mostrador_2_2281f1b9.jpeg',
};

export const FOTOS_LOCAL = [
  { src: ASSETS.fachada, alt: 'Fachada de Refacciones Holguín' },
  { src: ASSETS.mostrador, alt: 'Mostrador de atención' },
  { src: ASSETS.pasillo, alt: 'Pasillo de autopartes' },
  { src: ASSETS.mostrador1, alt: 'Filtros y lubricantes' },
  { src: ASSETS.mostrador2, alt: 'Estantes y refacciones' },
];

export const CONFIG = {
  nombre: 'Refacciones Holguín',
  whatsapp: '6271031177',
  direccion: 'renteria Sarvide 4, la peña',
  enlaceGoogleMaps: 'https://maps.app.goo.gl/s55YANvQiCQmAXTf6',
  enlaceWaze: '',
  costoEnvio: 0,
  api: '/api/tienda.php',
};

export const VEH_TIPOS: Record<VehiculoTipo, { nombre: string; icono: string }> = {
  auto: { nombre: 'Auto', icono: 'fa-car-side' },
  ligero: { nombre: 'Camioneta / camión ligero', icono: 'fa-truck-pickup' },
  tracto: { nombre: 'Tractocamión', icono: 'fa-truck' },
  remolque: { nombre: 'Remolque', icono: 'fa-trailer' },
};

export const VEHICULOS: Record<VehiculoTipo, Record<string, string[]>> = {
  auto: {
    Nissan: ['Versa', 'Sentra', 'Tsuru', 'March'],
    Chevrolet: ['Aveo', 'Chevy', 'Spark'],
    Volkswagen: ['Jetta', 'Vento', 'Pointer'],
    Ford: ['Fiesta', 'Focus'],
    Toyota: ['Corolla', 'Yaris'],
  },
  ligero: {
    Nissan: ['NP300 Frontier', 'NP300 Estacas'],
    Ford: ['F-150', 'F-250', 'Ranger'],
    Chevrolet: ['Silverado 1500', 'Silverado 2500'],
    RAM: ['1500', '2500'],
    Toyota: ['Hilux'],
    Isuzu: ['ELF 3.5 t'],
  },
  tracto: {
    Kenworth: ['T660', 'T680'],
    Freightliner: ['Cascadia', 'Columbia'],
    International: ['ProStar'],
  },
  remolque: {
    Reyco: ['Eje N', 'Eje P', 'Cama baja (lowboy)'],
    Hutch: ['Eje N', 'Eje P', 'Cama baja (lowboy)'],
    Hendrickson: ['Eje N', 'Eje P', 'Cama baja (lowboy)'],
  },
};

export const ANIOS = Array.from({ length: 2027 - 1989 }, (_, i) => String(2027 - i));

export const CATEGORIAS: Categoria[] = [
  {
    id: 'suspension',
    nombre: 'Suspensión',
    icono: 'fa-layer-group',
    desc: 'Muelles, amortiguadores, bolsas de aire y más',
    piezas: [
      'Muelles y perchas',
      'Amortiguadores',
      'Balancines',
      'Bolsas de aire',
      'Bujes y pernos',
      'Tensores y núcleos',
    ],
  },
  {
    id: 'frenos',
    nombre: 'Frenos y ruedas',
    icono: 'fa-circle-stop',
    desc: 'Balatas, baleros, birlos y tuercas',
    piezas: ['Balatas', 'Baleros', 'Birlos y tuercas'],
  },
  {
    id: 'escape',
    nombre: 'Escape',
    icono: 'fa-wind',
    desc: 'Silenciadores, tubos, abrazaderas y colillas',
    piezas: ['Silenciadores y tubos', 'Abrazaderas', 'Colillas cromadas'],
  },
  {
    id: 'aceites',
    nombre: 'Aceites y filtros',
    icono: 'fa-oil-can',
    desc: 'Aceites, grasas y filtros',
    piezas: ['Aceites y grasas', 'Filtros'],
  },
  {
    id: 'motor',
    nombre: 'Motor y transmisión',
    icono: 'fa-gears',
    desc: 'Cruzetas, retenes y soportes',
    piezas: ['Cruzetas', 'Retenes', 'Soportes para cabina y motor'],
  },
  {
    id: 'luces',
    nombre: 'Luces y accesorios',
    icono: 'fa-lightbulb',
    desc: 'Luces y loderas',
    piezas: ['Luces', 'Loderas'],
  },
  {
    id: 'tornilleria',
    nombre: 'Tornillería',
    icono: 'fa-screwdriver-wrench',
    desc: 'Tornillos en general',
    piezas: ['Tornillos en general'],
  },
];

export const DESTACADOS = [
  'Muelles y perchas',
  'Balatas',
  'Baleros',
  'Amortiguadores',
  'Bolsas de aire',
  'Filtros',
  'Silenciadores y tubos',
  'Aceites y grasas',
];

export const PRECIO_BASE = 100;

export const PRODUCTOS: Producto[] = [
  {
    nombre: 'Tornillos en general',
    icono: 'fa-screwdriver-wrench',
    veh: ['auto', 'ligero', 'tracto', 'remolque'],
    exacta: {},
    tipos:
      'Hexagonales (con y sin vástago), de coche (cabezón), Allen, de brida (flange), de centro para muelles y de corona.',
    medidas:
      'Grados 2, 5 y 8 (estándar) y clase 8.8, 10.9 y 12.9 (milimétricos). Estándar de 1/4" a 1" (largos de 1" a 10"). Milimétricos M6, M8, M10, M12, M14, M16 y M20.',
  },
  {
    nombre: 'Muelles y perchas',
    icono: 'fa-layer-group',
    veh: ['ligero', 'tracto', 'remolque'],
    exacta: {
      ligero: 'Ancho de hoja de 2", 2 1/2" o 3"',
      remolque: 'Ancho de hoja de 2", 2 1/2" o 3"',
      tracto: 'Ancho de hoja de 4"',
    },
    tipos:
      'Muelles semi-elípticos multihojas, parabólicos (de 1 a 4 hojas) y tipo Z para suspensión neumática. Perchas delanteras, centrales (balancín/ecualizador) y traseras.',
    medidas:
      'Ancho de hoja de 2", 2 1/2", 3" y 4" (tractocamión pesado). Espesores de 0.323", 0.401", 0.499" y 0.625".',
  },
  {
    nombre: 'Silenciadores y tubos',
    icono: 'fa-wind',
    veh: ['auto', 'ligero', 'tracto'],
    exacta: { tracto: 'Diámetro de 5" (el estándar en tractocamión)' },
    tipos:
      'Silenciadores de entrada y salida central, entrada lateral y salida central, entrada y salida lateral, y resonadores. Tubos rectos, codos de 45° y 90°, reducciones, flexibles y chimeneas.',
    medidas:
      'Diámetros de 3", 3 1/2", 4", 5" (estándar en tractocamión) y 6". Cuerpos de 8" a 11" y largos de 28" a 51".',
  },
  {
    nombre: 'Abrazaderas',
    icono: 'fa-ring',
    veh: ['auto', 'ligero', 'tracto'],
    exacta: {},
    tipos:
      'Tipo "U" (guillotina/silla), banda plana, banda en "V" (V-Band para turbo y filtro DPF) y T-Bolt para mangueras de aire/silicón.',
    medidas:
      'Para escape: 2 1/2", 3", 3 1/2", 4", 5" y 6". Para filtros DPF/turbo: de 11" a 14".',
  },
  {
    nombre: 'Aceites y grasas',
    icono: 'fa-oil-can',
    veh: ['auto', 'ligero', 'tracto', 'remolque'],
    exacta: {},
    tipos:
      'Aceite de motor diésel (API CK-4, CJ-4, CI-4), de transmisión y diferencial (GL-4, GL-5) e hidráulicos (ISO 32, 46, 68 y ATF).',
    medidas:
      'Viscosidades 15W-40 (el estándar diésel), 5W-40 y 10W-30; para diferencial/caja 80W-90, 85W-140, 75W-90 y SAE 50. Grasas de litio (NLGI 2), molibdeno y poliurea.',
  },
  {
    nombre: 'Amortiguadores',
    icono: 'fa-car-burst',
    veh: ['ligero', 'tracto'],
    exacta: {},
    tipos:
      'Hidráulicos de doble acción, presurizados con gas, para suspensión de cabina y para asiento. Montaje ojo-ojo, espiga-ojo y espiga-espiga.',
    medidas:
      'Por largo comprimido y extendido: 14" a 24" en suspensión principal y 8" a 12" en cabina. Pistón de 1 3/8" a 1 3/4".',
  },
  {
    nombre: 'Balancines',
    icono: 'fa-scale-balanced',
    veh: ['tracto', 'remolque'],
    exacta: {
      remolque: 'Tipo Reyco, Hutch o Hendrickson',
      tracto: 'Eje tándem',
    },
    tipos:
      'Para suspensión mecánica de remolque (tipo Reyco, Hutch, Hendrickson) y de eje tándem; cortos, largos y cuello de ganso.',
    medidas:
      'Barrenos centrales de 7/8", 1", 1 1/8", 1 1/4" y 2". Largos entre centros de 12" a 18".',
  },
  {
    nombre: 'Balatas',
    icono: 'fa-circle-stop',
    veh: ['tracto', 'remolque'],
    exacta: {
      tracto:
        '16.5" x 7" (la más usada); 16.5" x 8 5/8" en servicio extra pesado; eje delantero 15" x 4" o 16.5" x 5"',
      remolque: '16.5" x 7"; cama baja 12 1/4" x 7 1/2"',
    },
    tipos:
      'De tambor (zapatas con pasta remachada) y de disco (pastillas para freno de aire).',
    medidas:
      'Tambor: 16.5" x 7" (la más usada), 16.5" x 8 5/8", 15" x 4", 16.5" x 5" y 12 1/4" x 7 1/2". Códigos 4707, 4515, 4709, 4702 y 1443.',
  },
  {
    nombre: 'Baleros',
    icono: 'fa-circle-notch',
    veh: ['ligero', 'tracto', 'remolque'],
    exacta: {
      tracto: 'Delantero SET401, SET403 o SET413/414; motriz SET401 o SET406',
      remolque: 'SET413 o SET414',
    },
    tipos:
      'Cónicos de rodillos (taza y cono), de bolas, de agujas y unidades selladas (Hub Units).',
    medidas:
      'Eje delantero: SET401, SET403, SET413 y SET414. Eje motriz: SET401 y SET406. Remolque: SET413 y SET414 (los más vendidos).',
  },
  {
    nombre: 'Birlos y tuercas',
    icono: 'fa-gear',
    veh: ['ligero', 'tracto', 'remolque'],
    exacta: {
      tracto: 'M22 x 1.5 (Unimount) o 3/4"-16 / 1 1/8"-16 UNF (Bud)',
      ligero: '5/8"-18 o M14 x 1.5',
    },
    tipos:
      'Sistema Unimount (centrado por maza, cuerda derecha) y sistema Bud / Artillería (centrado por birlo, cuerda izquierda y derecha).',
    medidas:
      'M22 x 1.5 (largos de 87 a 130 mm, hexágono de 33 mm), 3/4"-16 UNF y 1 1/8"-16 UNF (Bud), 5/8"-18 y M14 x 1.5 (camión ligero).',
  },
  {
    nombre: 'Bujes y pernos',
    icono: 'fa-circle-dot',
    veh: ['ligero', 'tracto', 'remolque'],
    exacta: {},
    tipos:
      'Bujes de hule con alma de acero, poliuretano, bronce y bimetálicos. Pernos de muelle, de dirección (King Pin) y de quinta rueda (2" y 3.5").',
    medidas:
      'Pernos de muelle de 3/4", 7/8", 1", 1 1/8" y 1 1/4" (largos de 4" a 7"). King Pin de 1.794", 1.872" y 2.000".',
  },
  {
    nombre: 'Bolsas de aire',
    icono: 'fa-cloud',
    veh: ['tracto', 'remolque'],
    exacta: {
      tracto: 'Equivalentes a 9781, 9069, 9270, 8709 o 7400',
      remolque: 'Equivalentes a 9781, 9069, 9270, 8709 o 7400',
    },
    tipos:
      'De manga reversible (Rolling Lobe), de convoluciones (doble o triple gajo) y de cabina.',
    medidas:
      'Por altura y diámetro de pistón; equivalentes a Firestone 9781, 9069, 9270, 8709 y 7400. Diámetros de 9" a 12".',
  },
  {
    nombre: 'Cruzetas',
    icono: 'fa-arrows-up-down-left-right',
    veh: ['ligero', 'tracto'],
    exacta: { tracto: 'Series 1710, 1760, 1810 o SPL140, SPL170, SPL250' },
    tipos:
      'Engrasables y selladas (libres de mantenimiento); con candados interiores (C-clips) o exteriores.',
    medidas:
      'Serie 1710 (ancho 6.094"), 1760 (7.000") y 1810 (7.547"), todas con dado de 1.938". Series SPL140, SPL170 y SPL250.',
  },
  {
    nombre: 'Colillas cromadas',
    icono: 'fa-smog',
    veh: ['ligero', 'tracto'],
    exacta: {},
    tipos: 'Corte recto, corte curvo (45° o 90°), corte de pluma y pico de pato.',
    medidas: 'Diámetros de 4", 5", 6", 7" y 8" y largos de 18", 24", 36" y 48".',
  },
  {
    nombre: 'Filtros',
    icono: 'fa-filter',
    veh: ['ligero', 'tracto'],
    exacta: {
      tracto:
        'Cummins ISX/X15, Detroit DD15/Serie 60, Caterpillar C15 o Paccar MX-13',
    },
    tipos:
      'De aceite, combustible (separador de agua y fino), aire (primario y de seguridad), refrigerante, dirección hidráulica y secador de aire.',
    medidas:
      'Para motores Cummins ISX/X15, Detroit DD15/Serie 60, Caterpillar C15 y Paccar MX-13 (equivalentes Fleetguard LF9009, FS19727, FF5776). Roscas 1"-12, 1"-16, 1 1/8"-16 y M20x1.5.',
  },
  {
    nombre: 'Loderas',
    icono: 'fa-shield-halved',
    veh: ['tracto', 'remolque'],
    exacta: {
      tracto: '24" x 30" (la más vendida) o 24" x 24"',
      remolque: '24" x 36" (remolques altos)',
    },
    tipos:
      'De hule virgen o reciclado (liso o acanalado) y de plástico rígido anti-spray, blancas o negras.',
    medidas: '24" x 24", 24" x 30" (la más vendida) y 24" x 36". Espesores de 1/4" y 3/8".',
  },
  {
    nombre: 'Luces',
    icono: 'fa-lightbulb',
    veh: ['auto', 'ligero', 'tracto', 'remolque'],
    exacta: {},
    tipos:
      'Plafones, faros principales, calaveras traseras, torretas y barras auxiliares. LED e incandescentes.',
    medidas:
      'Redondas de 2", 2.5" y 4"; ovaladas de 6"; rectangulares de 4" x 6" y 5" x 7". 12V y 12V-24V.',
  },
  {
    nombre: 'Retenes',
    icono: 'fa-bullseye',
    veh: ['ligero', 'tracto', 'remolque'],
    exacta: {
      tracto: 'Delantero 35066; motriz 47697',
      remolque: '46305 (Eje N) o 42623 (Eje P)',
    },
    tipos:
      'De rueda, de grasa, de piñón de diferencial, de cigüeñal y de transmisión. Nitrilo, vitón y teflón.',
    medidas:
      'Por diámetro interior x exterior x espesor. Eje delantero 35066, motriz 47697, remolque 46305 (Eje N) y 42623 (Eje P).',
  },
  {
    nombre: 'Soportes para cabina y motor',
    icono: 'fa-cubes',
    veh: ['tracto'],
    exacta: {},
    tipos:
      'De hule vulcanizado con placa metálica, cónico (donut), sándwich, de poliuretano y aisladores hidráulicos.',
    medidas:
      'Por diámetro exterior, altura y barreno central (1/2", 5/8", 3/4" y 7/8"), según plataforma: Kenworth T660/T680, Freightliner Cascadia/Columbia, International ProStar.',
  },
  {
    nombre: 'Tensores y núcleos',
    icono: 'fa-temperature-half',
    veh: ['tracto', 'remolque'],
    exacta: {
      tracto: 'Tensores de 18" a 26" centro a centro',
      remolque: 'Tensores de 18" a 26" centro a centro',
    },
    tipos:
      'Tensores (brazos de torsión) rígidos y ajustables. Núcleos de radiador, postenfriador y calefacción, de aluminio o de cobre/latón.',
    medidas:
      'Tensores de 18" a 26" centro a centro, con bujes de 2 3/4" o 3". Núcleos por alto x ancho x espesor, ej. 36" x 34" x 2 1/4" y 40" x 35" x 2".',
  },
];

type VarianteInput = string | [string, string];
const V = (
  pieza: string,
  grupo: string,
  lista: VarianteInput[],
  nota = '',
): Omit<Variante, 'id'>[] =>
  lista.map((it) => {
    const [medida, n = ''] = Array.isArray(it) ? it : [it];
    return { pieza, grupo, medida, nota: [n, nota].filter(Boolean).join('. ') };
  });

const MX = <A, B, R>(a: A[], b: B[], f: (x: A, y: B) => R): R[] =>
  a.flatMap((x) => b.map((y) => f(x, y)));

const SEG = ['Medida según tu modelo'];
const T_DIAM = ['1/4"', '5/16"', '3/8"', '7/16"', '1/2"', '9/16"', '5/8"', '3/4"', '7/8"', '1"'];
const T_DIAM6 = ['1/4"', '5/16"', '3/8"', '1/2"', '5/8"', '3/4"'];
const T_LARGO = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const tornillo = (grupo: string, diams: string[], largos: number[], nota: string) =>
  V(
    'Tornillos en general',
    grupo,
    MX(diams, largos, (d, l) => `${d} x ${l}"`),
    nota,
  );
const ESC: VarianteInput[] = [
  '3"',
  '3 1/2"',
  '4"',
  ['5"', 'Estándar en tractocamión'],
  '6"',
];
const MUELLE_ANCHO = ['2"', '2 1/2"', '3"', '4"'];

const RAW_VARIANTES: Omit<Variante, 'id'>[] = [
  ...tornillo(
    'Hexagonales con vástago',
    T_DIAM,
    T_LARGO,
    'Grosor x largo. Grados 2, 5 y 8: indica el grado al cotizar',
  ),
  ...tornillo(
    'Hexagonales sin vástago (rosca completa)',
    T_DIAM,
    T_LARGO,
    'Grosor x largo. Grados 2, 5 y 8: indica el grado al cotizar',
  ),
  ...tornillo('De coche (cabezón)', T_DIAM6, T_LARGO, 'Grosor x largo'),
  ...tornillo('Allen', T_DIAM6, T_LARGO, 'Grosor x largo'),
  ...tornillo(
    'De brida (flange)',
    ['5/16"', '3/8"', '7/16"', '1/2"', '5/8"', '3/4"'],
    T_LARGO,
    'Grosor x largo',
  ),
  ...tornillo(
    'De centro para muelles',
    ['5/16"', '3/8"', '7/16"', '1/2"'],
    [2, 3, 4, 5, 6],
    'Grosor x largo',
  ),
  ...V('Tornillos en general', 'De corona', ['Medida según tu diferencial']),
  ...V(
    'Tornillos en general',
    'Milimétricos (clase 8.8, 10.9 y 12.9)',
    ['M6', 'M8', 'M10', 'M12', 'M14', 'M16', 'M20'],
    'Grosor milimétrico. Indica el largo y la clase al cotizar',
  ),

  ...V(
    'Muelles y perchas',
    'Muelles semi-elípticos multihojas',
    MX(MUELLE_ANCHO, ['0.323"', '0.401"', '0.499"', '0.625"'], (a, e) => `Ancho ${a} x espesor ${e}`),
    'El ancho de 4" es para tractocamión pesado',
  ),
  ...V(
    'Muelles y perchas',
    'Muelles parabólicos',
    MX(MUELLE_ANCHO, [1, 2, 3, 4], (a, h) => `Ancho ${a}, ${h} ${h === 1 ? 'hoja' : 'hojas'}`),
  ),
  ...V('Muelles y perchas', 'Muelles tipo Z (suspensión neumática)', SEG),
  ...V(
    'Muelles y perchas',
    'Perchas',
    ['Delantera', 'Central (balancín/ecualizador)', 'Trasera'],
    'Medida según tu modelo',
  ),

  ...V(
    'Silenciadores y tubos',
    'Silenciador de entrada y salida central',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
    'Cuerpo de 8" a 11" y largo de 28" a 51"',
  ),
  ...V(
    'Silenciadores y tubos',
    'Silenciador de entrada lateral y salida central',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
    'Cuerpo de 8" a 11" y largo de 28" a 51"',
  ),
  ...V(
    'Silenciadores y tubos',
    'Silenciador de entrada y salida lateral',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
    'Cuerpo de 8" a 11" y largo de 28" a 51"',
  ),
  ...V(
    'Silenciadores y tubos',
    'Resonadores',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),
  ...V(
    'Silenciadores y tubos',
    'Tubos rectos',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),
  ...V(
    'Silenciadores y tubos',
    'Codos de 45°',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),
  ...V(
    'Silenciadores y tubos',
    'Codos de 90°',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),
  ...V('Silenciadores y tubos', 'Reducciones', ['Dime los dos diámetros que necesitas']),
  ...V(
    'Silenciadores y tubos',
    'Flexibles',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),
  ...V(
    'Silenciadores y tubos',
    'Chimeneas',
    ESC.map((d) => (Array.isArray(d) ? ['Diámetro ' + d[0], d[1]] : 'Diámetro ' + d)),
  ),

  ...V(
    'Abrazaderas',
    'Tipo "U" (guillotina/silla)',
    ['2 1/2"', '3"', '3 1/2"', '4"', '5"', '6"'].map((d) => 'Para tubo de ' + d),
  ),
  ...V(
    'Abrazaderas',
    'Banda plana',
    ['2 1/2"', '3"', '3 1/2"', '4"', '5"', '6"'].map((d) => 'Para tubo de ' + d),
  ),
  ...V(
    'Abrazaderas',
    'Banda en "V" (V-Band para turbo y filtro DPF)',
    ['11"', '12"', '13"', '14"'].map((d) => 'Diámetro ' + d),
  ),
  ...V('Abrazaderas', 'T-Bolt (mangueras de aire/silicón)', ['Medida según tu manguera']),

  ...V(
    'Aceites y grasas',
    'Aceite de motor diésel',
    MX(['15W-40', '5W-40', '10W-30'], ['CK-4', 'CJ-4', 'CI-4'], (v, a) => `${v} API ${a}`),
    'El 15W-40 es el estándar en diésel',
  ),
  ...V(
    'Aceites y grasas',
    'Aceite de transmisión y diferencial',
    MX(['80W-90', '85W-140', '75W-90', 'SAE 50'], ['GL-4', 'GL-5'], (v, g) => `${v} ${g}`),
  ),
  ...V('Aceites y grasas', 'Aceites hidráulicos', ['ISO 32', 'ISO 46', 'ISO 68', 'ATF']),
  ...V('Aceites y grasas', 'Grasas', ['Litio (NLGI 2)', 'Molibdeno', 'Poliurea']),

  ...V(
    'Amortiguadores',
    'Hidráulico de doble acción',
    Array.from({ length: 11 }, (_, i) => `Largo comprimido ${14 + i}"`),
    'Suspensión principal. Pistón de 1 3/8" a 1 3/4". Montaje ojo-ojo, espiga-ojo o espiga-espiga',
  ),
  ...V(
    'Amortiguadores',
    'Presurizado con gas',
    Array.from({ length: 11 }, (_, i) => `Largo comprimido ${14 + i}"`),
    'Suspensión principal. Pistón de 1 3/8" a 1 3/4". Montaje ojo-ojo, espiga-ojo o espiga-espiga',
  ),
  ...V(
    'Amortiguadores',
    'Para suspensión de cabina',
    Array.from({ length: 5 }, (_, i) => `Largo comprimido ${8 + i}"`),
    'Montaje ojo-ojo, espiga-ojo o espiga-espiga',
  ),
  ...V('Amortiguadores', 'Para asiento', SEG),

  ...['Reyco', 'Hutch', 'Hendrickson'].flatMap((m) =>
    V(
      'Balancines',
      'Balancín ' + m,
      ['7/8"', '1"', '1 1/8"', '1 1/4"', '2"'].map((b) => 'Barreno central ' + b),
      'Cortos, largos y cuello de ganso. Largos entre centros de 12" a 18"',
    ),
  ),
  ...V(
    'Balancines',
    'Balancín de eje tándem',
    ['7/8"', '1"', '1 1/8"', '1 1/4"', '2"'].map((b) => 'Barreno central ' + b),
    'Cortos, largos y cuello de ganso. Largos entre centros de 12" a 18"',
  ),

  ...V('Balatas', 'Balatas de tambor', [
    ['16.5" x 7"', 'La más usada'],
    '16.5" x 8 5/8"',
    '15" x 4"',
    '16.5" x 5"',
    '12 1/4" x 7 1/2"',
  ]),
  ...V('Balatas', 'Balatas de tambor por código', ['4707', '4515', '4709', '4702', '1443']),
  ...V('Balatas', 'Balatas de disco (pastillas para freno de aire)', SEG),

  ...V('Baleros', 'Cónicos de rodillos (taza y cono)', [
    ['SET401', 'Eje delantero y eje motriz'],
    ['SET403', 'Eje delantero'],
    ['SET413', 'Eje delantero y remolque (de los más vendidos)'],
    ['SET414', 'Eje delantero y remolque (de los más vendidos)'],
    ['SET406', 'Eje motriz'],
  ]),
  ...V('Baleros', 'De bolas', SEG),
  ...V('Baleros', 'De agujas', SEG),
  ...V('Baleros', 'Unidades selladas (Hub Units)', SEG),

  ...V('Birlos y tuercas', 'Birlos', [
    ['M22 x 1.5', 'Sistema Unimount, cuerda derecha. Largos de 87 a 130 mm'],
    ['3/4"-16 UNF', 'Sistema Bud, cuerda izquierda y derecha'],
    ['1 1/8"-16 UNF', 'Sistema Bud, cuerda izquierda y derecha'],
    ['5/8"-18', 'Camión ligero'],
    ['M14 x 1.5', 'Camión ligero'],
  ]),
  ...V('Birlos y tuercas', 'Tuercas', [
    ['M22 x 1.5', 'Sistema Unimount, hexágono de 33 mm'],
    ['3/4"-16 UNF', 'Sistema Bud, cuerda izquierda y derecha'],
    ['1 1/8"-16 UNF', 'Sistema Bud, cuerda izquierda y derecha'],
    ['5/8"-18', 'Camión ligero'],
    ['M14 x 1.5', 'Camión ligero'],
  ]),

  ...V(
    'Bujes y pernos',
    'Bujes',
    ['De hule con alma de acero', 'De poliuretano', 'De bronce', 'Bimetálicos'],
    'Medida según tu aplicación',
  ),
  ...V(
    'Bujes y pernos',
    'Pernos de muelle',
    MX(['3/4"', '7/8"', '1"', '1 1/8"', '1 1/4"'], [4, 5, 6, 7], (d, l) => `${d} x ${l}"`),
    'Grosor x largo',
  ),
  ...V('Bujes y pernos', 'Pernos de dirección (King Pin)', ['1.794"', '1.872"', '2.000"']),
  ...V('Bujes y pernos', 'Pernos de quinta rueda', ['2"', '3.5"']),

  ...V('Bolsas de aire', 'Por equivalente Firestone', ['9781', '9069', '9270', '8709', '7400']),
  ...V(
    'Bolsas de aire',
    'De manga reversible (Rolling Lobe)',
    [9, 10, 11, 12].map((d) => `Diámetro ${d}"`),
  ),
  ...V(
    'Bolsas de aire',
    'De convoluciones, doble gajo',
    [9, 10, 11, 12].map((d) => `Diámetro ${d}"`),
  ),
  ...V(
    'Bolsas de aire',
    'De convoluciones, triple gajo',
    [9, 10, 11, 12].map((d) => `Diámetro ${d}"`),
  ),
  ...V('Bolsas de aire', 'De cabina', SEG),

  ...V(
    'Cruzetas',
    'Engrasables',
    [
      ['Serie 1710', 'Ancho 6.094"'],
      ['Serie 1760', 'Ancho 7.000"'],
      ['Serie 1810', 'Ancho 7.547"'],
      'Serie SPL140',
      'Serie SPL170',
      'Serie SPL250',
    ],
    'Con candados interiores o exteriores (C-clips)',
  ),
  ...V(
    'Cruzetas',
    'Selladas (libres de mantenimiento)',
    [
      ['Serie 1710', 'Ancho 6.094"'],
      ['Serie 1760', 'Ancho 7.000"'],
      ['Serie 1810', 'Ancho 7.547"'],
      'Serie SPL140',
      'Serie SPL170',
      'Serie SPL250',
    ],
    'Con candados interiores o exteriores (C-clips)',
  ),

  ...[
    'Corte recto',
    'Corte curvo de 45°',
    'Corte curvo de 90°',
    'Corte de pluma',
    'Pico de pato',
  ].flatMap((t) =>
    V(
      'Colillas cromadas',
      t,
      MX([4, 5, 6, 7, 8], [18, 24, 36, 48], (d, l) => `${d}" x ${l}"`),
      'Diámetro x largo',
    ),
  ),

  ...[
    'Filtro de aceite',
    'Filtro de combustible (separador de agua)',
    'Filtro de combustible (fino)',
    'Filtro de aire primario',
    'Filtro de aire de seguridad',
  ].flatMap((t) =>
    V(
      'Filtros',
      t,
      ['Cummins ISX/X15', 'Detroit DD15/Serie 60', 'Caterpillar C15', 'Paccar MX-13'].map(
        (m) => 'Para ' + m,
      ),
    ),
  ),
  ...V('Filtros', 'Filtro de refrigerante', SEG),
  ...V('Filtros', 'Filtro de dirección hidráulica', SEG),
  ...V('Filtros', 'Secador de aire', SEG),
  ...V('Filtros', 'Por rosca', ['1"-12', '1"-16', '1 1/8"-16', 'M20 x 1.5']),
  ...V('Filtros', 'Por equivalente Fleetguard', ['LF9009', 'FS19727', 'FF5776']),

  ...['Hule liso', 'Hule acanalado'].flatMap((t) =>
    V(
      'Loderas',
      t,
      MX(['24" x 24"', '24" x 30"', '24" x 36"'], ['1/4"', '3/8"'], (m, e) => `${m}, espesor ${e}`),
      'Hule virgen o reciclado. La de 24" x 30" es la más vendida',
    ),
  ),
  ...V(
    'Loderas',
    'Plástico rígido anti-spray',
    ['24" x 24"', '24" x 30"', '24" x 36"'],
    'Blanca o negra',
  ),

  ...V('Luces', 'Redondas', ['2"', '2.5"', '4"'], 'LED o incandescentes. 12V y 12V-24V'),
  ...V('Luces', 'Ovaladas', ['6"'], 'LED o incandescentes. 12V y 12V-24V'),
  ...V('Luces', 'Rectangulares', ['4" x 6"', '5" x 7"'], 'LED o incandescentes. 12V y 12V-24V'),
  ...V(
    'Luces',
    'Por tipo de luz',
    ['Plafones', 'Faros principales', 'Calaveras traseras', 'Torretas', 'Barras auxiliares'],
    'Medida según tu modelo',
  ),

  ...V('Retenes', 'De rueda', [
    ['35066', 'Eje delantero'],
    ['47697', 'Eje motriz'],
    ['46305', 'Remolque, Eje N'],
    ['42623', 'Remolque, Eje P'],
  ]),
  ...V('Retenes', 'De grasa', ['Por diámetro interior x exterior x espesor']),
  ...V('Retenes', 'De piñón de diferencial', ['Por diámetro interior x exterior x espesor']),
  ...V('Retenes', 'De cigüeñal', ['Por diámetro interior x exterior x espesor']),
  ...V('Retenes', 'De transmisión', ['Por diámetro interior x exterior x espesor']),
  ...V('Retenes', 'Por material', ['Nitrilo', 'Vitón', 'Teflón']),

  ...[
    'De hule vulcanizado con placa metálica',
    'Cónico (donut)',
    'Sándwich',
    'De poliuretano',
    'Aislador hidráulico',
  ].flatMap((t) =>
    V(
      'Soportes para cabina y motor',
      t,
      ['1/2"', '5/8"', '3/4"', '7/8"'].map((b) => 'Barreno central ' + b),
      'Indica también el diámetro exterior y la altura',
    ),
  ),
  ...V('Soportes para cabina y motor', 'Por plataforma', [
    'Kenworth T660/T680',
    'Freightliner Cascadia/Columbia',
    'International ProStar',
  ]),

  ...V(
    'Tensores y núcleos',
    'Tensor rígido',
    Array.from({ length: 9 }, (_, i) => `${18 + i}" centro a centro`),
    'Bujes de 2 3/4" o 3"',
  ),
  ...V(
    'Tensores y núcleos',
    'Tensor ajustable',
    ['De 18" a 26" centro a centro'],
    'Bujes de 2 3/4" o 3"',
  ),
  ...['Núcleo de radiador', 'Núcleo de postenfriador', 'Núcleo de calefacción'].flatMap((t) =>
    V('Tensores y núcleos', t, ['De aluminio', 'De cobre/latón'], 'Por alto x ancho x espesor'),
  ),
  ...V(
    'Tensores y núcleos',
    'Núcleos por medida (ejemplos)',
    ['36" x 34" x 2 1/4"', '40" x 35" x 2"'],
    'Alto x ancho x espesor',
  ),
];

export const VARIANTES: Variante[] = RAW_VARIANTES.map((v, id) => ({ ...v, id }));

export const WA_NUM = (() => {
  const d = String(CONFIG.whatsapp).replace(/\D/g, '');
  if (!d) return '526271031177';
  if (d.startsWith('52') && d.length === 12) return d;
  return d.length === 10 ? '52' + d : d;
})();

export const waLink = (msg: string) => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`;
export const norm = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export const limpia = (t: string) => norm(t).replace(/["″']/g, '');
export const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(n) || 0);
export const catDe = (nombre: string) => CATEGORIAS.find((c) => c.piezas.includes(nombre));
export const claveDe = (v: { pieza: string; grupo?: string; medida: string }) =>
  [v.pieza, v.grupo || '', v.medida].join('|');
export const clampQty = (n: number | string) => Math.min(99, Math.max(1, Math.round(Number(n)) || 1));

export function exactaParaVehiculo(
  p: Producto,
  veh: { tipo: VehiculoTipo | ''; marca: string; modelo: string; anio: string },
): string {
  if (!veh.tipo) return '';
  if (
    p.nombre === 'Soportes para cabina y motor' &&
    veh.marca &&
    veh.marca !== 'Otra marca' &&
    veh.modelo &&
    veh.modelo !== 'Otro modelo'
  ) {
    return `Soportes específicos para ${veh.marca} ${veh.modelo}`;
  }
  return p.exacta[veh.tipo] || '';
}
