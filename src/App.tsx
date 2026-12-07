import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  CONFIG,
  CATEGORIAS,
  DESTACADOS,
  FOTOS_LOCAL,
  PRECIO_BASE,
  PRODUCTOS,
  VARIANTES,
  VEH_TIPOS,
  CartItem,
  Categoria,
  Producto,
  ProductoBD,
  Variante,
  catDe,
  clampQty,
  claveDe,
  exactaParaVehiculo,
  fmt,
  limpia,
  norm,
  waLink,
} from './data/catalog';
import { VehicleSelector, VehicleState } from './components/VehicleSelector';
import { TiendaPhpView } from './components/TiendaPhpView';

const LS_CARRITO = 'holguin_carrito_v1';
const PASO = 36;

function cargarCarrito(): CartItem[] {
  try {
    const raw = localStorage.getItem(LS_CARRITO);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.k === 'string' && typeof x.pieza === 'string')
      .map((x) => ({
        k: x.k,
        pieza: x.pieza,
        grupo: String(x.grupo || ''),
        medida: String(x.medida || ''),
        qty: clampQty(x.qty),
        det: String(x.det || '').slice(0, 80),
      }));
  } catch {
    return [];
  }
}

function telLimpio(v: string): string {
  let n = String(v).replace(/\D/g, '');
  if (n.length === 12 && n.startsWith('52')) n = n.slice(2);
  return n;
}

const telValido = (n: string) => /^\d{10}$/.test(n);

export default function App() {
  const [vistaTiendaPhp, setVistaTiendaPhp] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname.includes('tienda');
    }
    return false;
  });

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [veh, setVeh] = useState<VehicleState>({ tipo: '', marca: '', modelo: '', anio: '' });

  // Dynamic prices from /api/tienda.php?accion=precios
  const [preciosMap, setPreciosMap] = useState<Record<string, number>>({});
  const [productosBD, setProductosBD] = useState<ProductoBD[]>([]);
  const [costoEnvio, setCostoEnvio] = useState<number>(CONFIG.costoEnvio);

  const precioDe = useCallback(
    (pieza: string) => preciosMap[pieza] ?? PRECIO_BASE,
    [preciosMap],
  );

  // Welcome notice
  const [avisoVisible, setAvisoVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('avisoPrecios') !== '1';
    } catch {
      return true;
    }
  });

  const cerrarAviso = () => {
    setAvisoVisible(false);
    try {
      sessionStorage.setItem('avisoPrecios', '1');
    } catch {
      // ignore storage failure
    }
  };

  // Carousel
  const destacados = useMemo(
    () =>
      DESTACADOS.map((n) => PRODUCTOS.find((p) => p.nombre === n)).filter(
        (p): p is Producto => Boolean(p),
      ),
    [],
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const [carPausado, setCarPausado] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (carPausado || vistaTiendaPhp) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % destacados.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [carPausado, destacados.length, vistaTiendaPhp]);

  // All-parts catalog filters
  const [catFiltro, setCatFiltro] = useState<string>('Todos');
  const [textoBusca, setTextoBusca] = useState<string>('');

  // Category full-screen panel
  const [panelCat, setPanelCat] = useState<Categoria | null>(null);
  const [panelBuscar, setPanelBuscar] = useState('');
  const [fPieza, setFPieza] = useState('Todos');
  const [fGrupo, setFGrupo] = useState('Todos');
  const [limitePanel, setLimitePanel] = useState(PASO);
  const [selPanelVisible, setSelPanelVisible] = useState(false);
  const panelBodyRef = useRef<HTMLDivElement>(null);

  // Lightbox
  const [lbIdx, setLbIdx] = useState<number | null>(null);

  // Map embed
  const [mapaActivo, setMapaActivo] = useState(false);

  // Cart & checkout
  const [carrito, setCarrito] = useState<CartItem[]>(cargarCarrito);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [flashKeys, setFlashKeys] = useState<Record<string, boolean>>({});
  const [confirmaVaciar, setConfirmaVaciar] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');

  // Order form
  const [pedNombre, setPedNombre] = useState('');
  const [pedTel, setPedTel] = useState('');
  const [pedVeh, setPedVeh] = useState('');
  const [pedVehTocado, setPedVehTocado] = useState(false);
  const [pedEntrega, setPedEntrega] = useState<'domicilio' | 'local'>('domicilio');
  const [pedDir, setPedDir] = useState('');
  const [pedCol, setPedCol] = useState('');
  const [pedRef, setPedRef] = useState('');
  const [pedNota, setPedNota] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [pedError, setPedError] = useState('');
  const [pedExito, setPedExito] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(LS_CARRITO, JSON.stringify(carrito));
    } catch {
      // ignore storage errors
    }
  }, [carrito]);

  useEffect(() => {
    fetch(`${CONFIG.api}?accion=precios`)
      .then((r) => r.json())
      .then((j) => {
        if (!j || !j.ok) return;
        if (Array.isArray(j.productos)) setProductosBD(j.productos);
        if (j.precios && typeof j.precios === 'object') setPreciosMap(j.precios);
        if (j.envio !== undefined) setCostoEnvio(Number(j.envio) || 0);
      })
      .catch(() => {
        // Fallback to local PRECIO_BASE silently
      });
  }, []);

  // Body scroll lock for modals
  useEffect(() => {
    const locked = Boolean(panelCat || carritoAbierto || avisoVisible || lbIdx !== null);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [panelCat, carritoAbierto, avisoVisible, lbIdx]);

  // Keyboard shortcuts for Lightbox, Cart, Panel, Notice
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (avisoVisible && e.key === 'Escape') {
        cerrarAviso();
        return;
      }
      if (lbIdx !== null) {
        if (e.key === 'Escape') setLbIdx(null);
        if (e.key === 'ArrowLeft')
          setLbIdx((prev) => (prev === null ? null : (prev - 1 + FOTOS_LOCAL.length) % FOTOS_LOCAL.length));
        if (e.key === 'ArrowRight')
          setLbIdx((prev) => (prev === null ? null : (prev + 1) % FOTOS_LOCAL.length));
        return;
      }
      if (carritoAbierto && e.key === 'Escape') {
        setCarritoAbierto(false);
        return;
      }
      if (panelCat && e.key === 'Escape') {
        setPanelCat(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [avisoVisible, lbIdx, carritoAbierto, panelCat]);

  const vehTexto = useMemo(() => {
    if (!veh.tipo) return '';
    return [VEH_TIPOS[veh.tipo].nombre, veh.marca, veh.modelo, veh.anio].filter(Boolean).join(' · ');
  }, [veh]);

  const compat = useCallback(
    (p: Producto) => !veh.tipo || p.veh.includes(veh.tipo),
    [veh.tipo],
  );

  const productosVeh = useMemo(() => PRODUCTOS.filter(compat), [compat]);

  const productosGrid = useMemo(() => {
    const q = norm(textoBusca.trim());
    return PRODUCTOS.filter((p) => {
      if (!compat(p)) return false;
      const cat = catDe(p.nombre);
      if (catFiltro !== 'Todos' && cat?.nombre !== catFiltro) return false;
      if (!q) return true;
      return norm(`${p.nombre} ${cat?.nombre || ''} ${p.tipos} ${p.medidas}`).includes(q);
    });
  }, [compat, catFiltro, textoBusca]);

  // Panel computations
  const abrirPanel = (id: string, pieza = '') => {
    const cat = CATEGORIAS.find((c) => c.id === id);
    if (!cat) return;
    setPanelCat(cat);
    setPanelBuscar('');
    setFPieza(cat.piezas.includes(pieza) ? pieza : 'Todos');
    setFGrupo('Todos');
    setLimitePanel(PASO);
    setSelPanelVisible(false);
    setTimeout(() => {
      if (panelBodyRef.current) panelBodyRef.current.scrollTop = 0;
    }, 0);
  };

  const panelData = useMemo(() => {
    if (!panelCat) return null;
    const base = PRODUCTOS.filter((p) => panelCat.piezas.includes(p.nombre));
    const comp = base.filter(compat);
    const chipPiezas = comp.map((p) => p.nombre);
    const activePieza = fPieza !== 'Todos' && chipPiezas.includes(fPieza) ? fPieza : 'Todos';
    const enAlcance = chipPiezas.length === 1 ? chipPiezas[0] : activePieza !== 'Todos' ? activePieza : null;
    const chipGrupos = enAlcance
      ? [...new Set(VARIANTES.filter((v) => v.pieza === enAlcance).map((v) => v.grupo))]
      : [];
    const activeGrupo = fGrupo !== 'Todos' && chipGrupos.includes(fGrupo) ? fGrupo : 'Todos';
    const t = limpia(panelBuscar.trim());
    const orden = (n: string) => panelCat.piezas.indexOf(n);

    const lista = VARIANTES.filter(
      (v) =>
        chipPiezas.includes(v.pieza) &&
        (activePieza === 'Todos' || v.pieza === activePieza) &&
        (activeGrupo === 'Todos' || v.grupo === activeGrupo) &&
        limpia(`${v.pieza} ${v.grupo} ${v.medida} ${v.nota}`).includes(t),
    ).sort((a, b) => orden(a.pieza) - orden(b.pieza));

    return { comp, chipPiezas, activePieza, chipGrupos, activeGrupo, lista };
  }, [panelCat, compat, fPieza, fGrupo, panelBuscar]);

  // Cart helpers
  const totalPiezas = useMemo(() => carrito.reduce((t, it) => t + it.qty, 0), [carrito]);
  const totalVenta = useMemo(
    () => carrito.reduce((t, it) => t + precioDe(it.pieza) * it.qty, 0),
    [carrito, precioDe],
  );
  const envioActual = pedEntrega === 'domicilio' ? costoEnvio : 0;

  const carritoCantMap = useMemo(() => {
    const map = new Map<string, number>();
    carrito.forEach((it) => map.set(it.k, it.qty));
    return map;
  }, [carrito]);

  const agregarAlCarrito = (
    item: { pieza: string; grupo?: string; medida: string },
    flashKey: string,
  ) => {
    const k = claveDe(item);
    setCarrito((prev) => {
      const idx = prev.findIndex((x) => x.k === k);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: clampQty(copy[idx].qty + 1) };
        return copy;
      }
      return [
        ...prev,
        {
          k,
          pieza: item.pieza,
          grupo: item.grupo || '',
          medida: item.medida,
          qty: 1,
          det: '',
        },
      ];
    });
    setLiveMsg(`Agregado al carrito: ${item.pieza} ${item.medida}`);
    setFlashKeys((prev) => ({ ...prev, [flashKey]: true }));
    window.setTimeout(() => {
      setFlashKeys((prev) => ({ ...prev, [flashKey]: false }));
    }, 1400);
  };

  const abrirCarrito = () => {
    setPedExito('');
    setPedError('');
    if (!pedVehTocado && !pedVeh && veh.tipo) {
      setPedVeh(
        [VEH_TIPOS[veh.tipo].nombre, veh.marca, veh.modelo, veh.anio].filter(Boolean).join(', '),
      );
    }
    setCarritoAbierto(true);
  };

  const armarMensajeWhatsApp = () => {
    const lineas = carrito.map((it, i) => {
      const p = precioDe(it.pieza);
      return (
        `${i + 1}) ` +
        [it.pieza, it.grupo, it.medida].filter(Boolean).join(' - ') +
        ` (cantidad: ${it.qty}) x ${fmt(p)} = ${fmt(p * it.qty)} MXN` +
        (it.det ? ` - Detalle: ${it.det}` : '')
      );
    });
    const entrega =
      pedEntrega === 'domicilio'
        ? [
            'Entrega: Envío a domicilio',
            'Dirección: ' + [pedDir.trim(), pedCol.trim()].filter(Boolean).join(', '),
            pedRef.trim() ? 'Referencias: ' + pedRef.trim() : '',
          ]
        : [`Entrega: Recoger en el local (${CONFIG.direccion})`];
    const tel = telLimpio(pedTel);
    const cierre = [
      pedNombre.trim() ? 'Nombre: ' + pedNombre.trim() : '',
      tel ? 'Teléfono: ' + tel : '',
      pedVeh.trim() ? 'Vehículo: ' + pedVeh.trim() : '',
      ...entrega,
      pedNota.trim() ? 'Comentarios: ' + pedNota.trim() : '',
      envioActual > 0 ? 'Envío: ' + fmt(envioActual) + ' MXN' : '',
      'TOTAL DE LA VENTA: ' + fmt(totalVenta + envioActual) + ' MXN',
    ]
      .filter(Boolean)
      .join('\n');

    return ['Hola Refacciones Holguín, quiero hacer este pedido:', '', ...lineas, '', cierre].join(
      '\n',
    );
  };

  const buscarIdProducto = (it: CartItem): number => {
    const textoItem = `${it.pieza} ${it.grupo} ${it.medida}`.toLowerCase();
    const medidaItem = it.medida.toLowerCase().trim();
    let match = productosBD.find(
      (p) =>
        p.precio !== null &&
        Number(p.stock) > 0 &&
        medidaItem !== '' &&
        (p.medida || '').toLowerCase().includes(medidaItem),
    );
    if (!match) {
      match = productosBD.find(
        (p) =>
          p.precio !== null &&
          Number(p.stock) > 0 &&
          textoItem.includes((p.nombre || '').toLowerCase()),
      );
    }
    if (!match) {
      match = productosBD.find((p) => p.precio !== null && Number(p.stock) > 0);
    }
    return match ? Number(match.id) : 0;
  };

  const telLimpioActual = telLimpio(pedTel);
  const faltaDir = carrito.length > 0 && pedEntrega === 'domicilio' && !pedDir.trim();
  const faltaTel = carrito.length > 0 && !telValido(telLimpioActual);

  const handleComprar = async () => {
    if (faltaDir || faltaTel || enviando) return;
    setPedError('');
    setEnviando(true);
    try {
      const r = await fetch(`${CONFIG.api}?accion=crear_pedido`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: pedNombre.trim(),
          telefono: telLimpioActual,
          vehiculo: pedVeh.trim(),
          tipo_entrega: pedEntrega,
          direccion: [pedDir.trim(), pedCol.trim(), pedRef.trim()].filter(Boolean).join(', '),
          nota: pedNota.trim(),
          items: carrito.map((it) => ({
            id: buscarIdProducto(it),
            pieza: it.pieza,
            grupo: it.grupo,
            medida: it.medida,
            detalle: it.det,
            cantidad: it.qty,
          })),
        }),
      });
      const j = await r.json();
      if (j.ok) {
        setCarrito([]);
        setPedExito(
          `Tu pedido ${j.folio || '#' + j.pedido_id} quedó registrado. Total: ${fmt(j.total)} MXN. ` +
            (pedEntrega === 'domicilio'
              ? 'Te lo llevaremos a tu domicilio.'
              : 'Pasa a recogerlo al local.'),
        );
      } else {
        setPedError(j.error || 'No se pudo registrar el pedido.');
      }
    } catch {
      setPedError(
        'No pudimos conectar con el servidor. Intenta de nuevo o mándanos tu pedido por WhatsApp.',
      );
    } finally {
      setEnviando(false);
    }
  };

  const direccionBase = CONFIG.direccion || 'Rentería Sarvide 4, La Peña, Parral, Chihuahua';
  const direccionMapa = /parral/i.test(direccionBase)
    ? direccionBase
    : `${direccionBase}, Parral, Chihuahua`;
  const mapaQuery = encodeURIComponent(direccionMapa);
  const googleMapsHref =
    CONFIG.enlaceGoogleMaps || `https://www.google.com/maps/dir/?api=1&destination=${mapaQuery}`;
  const wazeHref = CONFIG.enlaceWaze || `https://waze.com/ul?q=${mapaQuery}&navigate=yes`;

  if (vistaTiendaPhp) {
    return <TiendaPhpView onBack={() => setVistaTiendaPhp(false)} />;
  }

  return (
    <>
      {/* ================= HEADER ================= */}
      <header className="site-header">
        <div className="wrap nav">
          <a href="#inicio" className="logo" aria-label="Refacciones Holguín, inicio">
            <img
              className="logo-img"
              src={ASSETS.logo}
              alt="HLGN Refacciones"
              width={111}
              height={46}
            />
            <span className="solo-sr">Refacciones Holguín</span>
          </a>

          <nav className={`links ${menuAbierto ? 'abierto' : ''}`}>
            <a href="#inicio" onClick={() => setMenuAbierto(false)}>
              Inicio
            </a>
            <a href="#vehiculo" onClick={() => setMenuAbierto(false)}>
              Mi vehículo
            </a>
            <a href="#catalogo" onClick={() => setMenuAbierto(false)}>
              Catálogo
            </a>
            <a href="#local" onClick={() => setMenuAbierto(false)}>
              El Local
            </a>
            <a href="#ubicacion" onClick={() => setMenuAbierto(false)}>
              Ubicación
            </a>
            <a
              className="btn btn-wa"
              href={waLink('Hola Refacciones Holguín, necesito una refacción.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuAbierto(false)}
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" /> WhatsApp
            </a>
          </nav>

          <div className="nav-acc">
            <button
              type="button"
              className="btn-ped"
              onClick={abrirCarrito}
              aria-label={
                totalPiezas
                  ? `Abrir carrito (${totalPiezas} ${totalPiezas === 1 ? 'pieza' : 'piezas'})`
                  : 'Abrir carrito'
              }
            >
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
              <span className="txt">Carrito</span>
              {totalPiezas > 0 && <span className="cart-n">{totalPiezas}</span>}
            </button>
            <button
              type="button"
              className="burger"
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              onClick={() => setMenuAbierto((v) => !v)}
            >
              <i className="fa-solid fa-bars" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section className="hero" id="inicio">
          <img className="hero-bg" src={ASSETS.fachada} alt="" aria-hidden="true" />
          <div className="hero-overlay" aria-hidden="true" />
          <div className="wrap">
            <img
              className="hero-logo"
              src={ASSETS.logo}
              alt="HLGN Refacciones"
              width={340}
              height={141}
            />
            <h1>
              la pieza <em>exacta</em>, para que nunca te detengas
            </h1>
            <p>
              En Refacciones Holguín encuentras tornillos, muelles y perchas, balatas, baleros,
              amortiguadores, filtros y más, con surtido completo y atención de gente con años de
              experiencia.
            </p>
            <div className="hero-cta">
              <a href="#catalogo" className="btn btn-amber btn-big">
                <i className="fa-solid fa-screwdriver-wrench" aria-hidden="true" /> Ver Catálogo de
                Refacciones
              </a>
              <a
                className="btn btn-line btn-big"
                href={waLink('Hola Refacciones Holguín, busco una pieza y no la veo en el catálogo.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Preguntar por una pieza
              </a>
            </div>
            <div className="puntos">
              <span>Surtido amplio</span>
              <span>Marcas de confianza</span>
              <span>Respuesta rápida por WhatsApp</span>
            </div>
          </div>
        </section>

        {/* ================= BUSCADOR POR VEHÍCULO ================= */}
        <section className="finder" id="vehiculo">
          <div className="wrap">
            <div className="sec-head">
              <h2>Encuentra la pieza para tu vehículo</h2>
              <p>
                Elige si es auto, camioneta, tractocamión o remolque (y si quieres, marca, modelo y
                año) y te mostramos qué piezas tenemos para él.
              </p>
            </div>
            <div className="finder-card">
              <VehicleSelector veh={veh} onChange={setVeh} />
              <div className="resultado-veh" aria-live="polite">
                {!veh.tipo ? (
                  <p className="hint">
                    Elige el tipo de vehículo para ver qué piezas tenemos para él.
                  </p>
                ) : (
                  <>
                    <div className="res-head">
                      <h3>
                        {productosVeh.length} piezas para {vehTexto}
                      </h3>
                      <a
                        className="btn btn-wa"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={waLink(
                          `Hola Refacciones Holguín, tengo un(a) ${vehTexto} y busco una pieza.`,
                        )}
                      >
                        <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Confirmar con mi
                        vehículo
                      </a>
                    </div>
                    {veh.tipo === 'auto' && (
                      <p className="hint">
                        Nuestro surtido es principalmente para camión y tractocamión. Estas son las
                        piezas que sí manejamos para auto; si buscas otra, pregúntanos.
                      </p>
                    )}
                    <div className="res-grid">
                      {productosVeh.map((p) => {
                        const cat = catDe(p.nombre);
                        return (
                          <article key={p.nombre} className="mini">
                            <i className={`fa-solid ${p.icono}`} aria-hidden="true" />
                            <h4>{p.nombre}</h4>
                            <p>
                              {exactaParaVehiculo(p, veh) || 'Confirma la medida exacta con tu modelo.'}
                            </p>
                            {cat && (
                              <button
                                type="button"
                                className="link-btn"
                                onClick={() => abrirPanel(cat.id, p.nombre)}
                              >
                                Ver en el catálogo →
                              </button>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================= CARRUSEL DE DESTACADOS ================= */}
        <section className="destacados" id="destacados">
          <div className="wrap">
            <div className="sec-head">
              <h2>Productos destacados</h2>
              <p>
                Algunas de las piezas que más buscan nuestros clientes. Usa las flechas o espera a
                que cambien solas.
              </p>
            </div>
            <div
              className="carrusel"
              role="region"
              aria-roledescription="carrusel"
              aria-label="Productos destacados"
              onMouseEnter={() => setCarPausado(true)}
              onMouseLeave={() => setCarPausado(false)}
              onFocus={() => setCarPausado(true)}
              onBlur={() => setCarPausado(false)}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
                setCarPausado(true);
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current !== null) {
                  const dx = e.changedTouches[0].clientX - touchStartX.current;
                  if (Math.abs(dx) > 40) {
                    setSlideIdx(
                      (prev) => (prev + (dx < 0 ? 1 : -1) + destacados.length) % destacados.length,
                    );
                  }
                }
                touchStartX.current = null;
                setCarPausado(false);
              }}
            >
              <div
                className="slides"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {destacados.map((p, i) => {
                  const cat = catDe(p.nombre);
                  return (
                    <article
                      key={p.nombre}
                      className="slide"
                      role="group"
                      aria-roledescription="diapositiva"
                      aria-label={`${i + 1} de ${destacados.length}`}
                      aria-hidden={i !== slideIdx}
                    >
                      <div className="slide-txt">
                        <span className="cat-tag">{cat?.nombre}</span>
                        <h3>{p.nombre}</h3>
                        <p>{p.tipos}</p>
                        <span className="slide-precio">
                          Desde {fmt(precioDe(p.nombre))} <small>MXN</small>
                        </span>
                        <div className="slide-cta">
                          {cat && (
                            <button
                              type="button"
                              className="btn btn-amber"
                              onClick={() => abrirPanel(cat.id, p.nombre)}
                            >
                              <i className="fa-solid fa-eye" aria-hidden="true" /> Ver en el
                              catálogo
                            </button>
                          )}
                          <a
                            className="btn btn-wa"
                            target="_blank"
                            rel="noopener noreferrer"
                            href={waLink(`Hola Refacciones Holguín, quiero cotizar: ${p.nombre}`)}
                          >
                            <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Cotizar por
                            WhatsApp
                          </a>
                        </div>
                      </div>
                      <div className="slide-vis">
                        <i className={`fa-solid ${p.icono}`} aria-hidden="true" />
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                className="car-btn prev"
                aria-label="Producto anterior"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + destacados.length) % destacados.length)
                }
              >
                <i className="fa-solid fa-chevron-left" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="car-btn next"
                aria-label="Producto siguiente"
                onClick={() => setSlideIdx((prev) => (prev + 1) % destacados.length)}
              >
                <i className="fa-solid fa-chevron-right" aria-hidden="true" />
              </button>

              <div className="dots">
                {destacados.map((p, k) => (
                  <button
                    key={p.nombre}
                    type="button"
                    aria-label={`Ir al producto ${k + 1}`}
                    aria-current={k === slideIdx ? 'true' : undefined}
                    onClick={() => setSlideIdx(k)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= CATÁLOGO (7 CATEGORÍAS + TODAS LAS PIEZAS) ================= */}
        <section className="catalogo" id="catalogo">
          <div className="wrap">
            <div className="sec-head centrado">
              <h2>Catálogo de refacciones</h2>
              <p>
                Elige una categoría para ver sus piezas, buscar dentro de ella y filtrar por tu
                vehículo.
              </p>
            </div>

            <div className="cat-grid">
              {CATEGORIAS.map((c) => {
                const n = PRODUCTOS.filter((p) => c.piezas.includes(p.nombre) && compat(p)).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="cat-card"
                    onClick={() => abrirPanel(c.id)}
                  >
                    <span className="cat-ico">
                      <i className={`fa-solid ${c.icono}`} aria-hidden="true" />
                    </span>
                    <strong>{c.nombre}</strong>
                    <span className="cat-desc">{c.desc}</span>
                    <span className="cat-n">
                      {veh.tipo
                        ? `${n} compatibles`
                        : `${c.piezas.length} ${c.piezas.length === 1 ? 'pieza' : 'piezas'}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="todas" id="todas">
              <h3>Todas las piezas</h3>
              <p>Busca por nombre, medida o referencia, o filtra por categoría.</p>
              <div className="buscar">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input
                  type="search"
                  value={textoBusca}
                  onChange={(e) => setTextoBusca(e.target.value)}
                  placeholder="Busca una pieza: balatas, muelles, baleros, filtros..."
                  aria-label="Buscar refacción"
                />
              </div>

              <div className="filtros" role="group" aria-label="Filtrar por categoría">
                {['Todos', ...CATEGORIAS.map((c) => c.nombre)].map((nombre) => (
                  <button
                    key={nombre}
                    type="button"
                    aria-pressed={catFiltro === nombre}
                    onClick={() => setCatFiltro(nombre)}
                  >
                    {nombre}
                  </button>
                ))}
              </div>

              <div className="grid" aria-live="polite">
                {productosGrid.length === 0 ? (
                  <div className="vacio">
                    <h3>No encontramos esa pieza en el catálogo</h3>
                    <p>
                      Tenemos más refacciones en el local. Escríbenos y te decimos si la tenemos.
                    </p>
                    <a
                      className="btn btn-wa"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={waLink(
                        `Hola Refacciones Holguín, busco: ${textoBusca || 'una refacción'}`,
                      )}
                    >
                      <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Preguntar por
                      WhatsApp
                    </a>
                  </div>
                ) : (
                  productosGrid.map((p) => {
                    const ex = exactaParaVehiculo(p, veh);
                    const flashId = `prod-${p.nombre}`;
                    return (
                      <article key={p.nombre} className="card">
                        <div className="card-img">
                          <i className={`fa-solid ${p.icono}`} aria-hidden="true" />
                        </div>
                        <div className="card-body">
                          <h3>{p.nombre}</h3>
                          <p className="cat-tag">{catDe(p.nombre)?.nombre}</p>
                          <div className="dato">
                            <b>Tipos</b>
                            <p>{p.tipos}</p>
                          </div>
                          <div className="dato">
                            <b>Medidas más usuales</b>
                            <p>{p.medidas}</p>
                          </div>
                          {ex && (
                            <div className="para-ti">
                              <i className="fa-solid fa-circle-check" aria-hidden="true" /> Para tu
                              vehículo: {ex}
                            </div>
                          )}
                          <p className="precio">
                            Desde {fmt(precioDe(p.nombre))} <small>MXN</small>
                          </p>
                          <button
                            type="button"
                            className={`btn btn-amber ${flashKeys[flashId] ? 'ok' : ''}`}
                            onClick={() =>
                              agregarAlCarrito(
                                {
                                  pieza: p.nombre,
                                  grupo: '',
                                  medida: 'Medida por confirmar',
                                },
                                flashId,
                              )
                            }
                          >
                            {flashKeys[flashId] ? (
                              <>
                                <i className="fa-solid fa-check" aria-hidden="true" /> Agregado
                              </>
                            ) : (
                              <>
                                <i className="fa-solid fa-cart-plus" aria-hidden="true" /> Agregar al
                                carrito
                              </>
                            )}
                          </button>
                          <a
                            className="btn btn-wa"
                            target="_blank"
                            rel="noopener noreferrer"
                            href={waLink(
                              `Hola Refacciones Holguín, quiero cotizar: ${p.nombre}${
                                veh.tipo ? ` para ${vehTexto}` : ''
                              }`,
                            )}
                          >
                            <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Cotizar por
                            WhatsApp
                          </a>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            <p className="cat-nota">
              ¿No ves tu pieza?{' '}
              <a
                href={waLink('Hola Refacciones Holguín, busco una pieza y no la veo en el catálogo.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                Escríbenos por WhatsApp
              </a>
              .
            </p>
          </div>
        </section>

        {/* ================= GALERÍA DEL LOCAL ================= */}
        <section className="local" id="local">
          <div className="wrap">
            <div className="sec-head">
              <h2>Conoce Refacciones Holguín</h2>
              <p>
                Así es nuestro local: mostrador con atención directa y estantes surtidos. Haz clic
                en una foto para verla completa.
              </p>
            </div>
            <div className="fotos">
              {FOTOS_LOCAL.map((f, i) => (
                <button
                  key={f.src}
                  type="button"
                  className="foto"
                  onClick={() => setLbIdx(i)}
                >
                  <img loading="lazy" src={f.src} alt={f.alt} />
                  <span>{f.alt}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ================= UBICACIÓN ================= */}
        <section className="ubicacion" id="ubicacion">
          <div className="wrap">
            <h2>Dónde encontrarnos</h2>
            <div className="ub-grid">
              <div>
                <ul className="datos">
                  <li>
                    <i className="fa-solid fa-location-dot" aria-hidden="true" />
                    <div>
                      <strong>Dirección</strong>
                      <span>{CONFIG.direccion}</span>
                    </div>
                  </li>
                  <li>
                    <i className="fa-regular fa-clock" aria-hidden="true" />
                    <div>
                      <strong>Horarios</strong>
                      <span>
                        Lunes a viernes: 9:00 a.m. a 7:20 p.m.
                        <br />
                        Sábado: 9:00 a.m. a 3:00 p.m.
                        <br />
                        Domingo: cerrado
                      </span>
                    </div>
                  </li>
                  <li>
                    <i className="fa-solid fa-phone" aria-hidden="true" />
                    <div>
                      <strong>Teléfonos</strong>
                      <span>
                        <a href="tel:+526275223970">(627) 522 3970</a>
                        <br />
                        <a href="tel:+526271543968">(627) 154 3968</a>
                      </span>
                    </div>
                  </li>
                </ul>
              </div>

              <div>
                <div className={`mapa ${mapaActivo ? 'activo' : ''}`}>
                  {mapaActivo ? (
                    <iframe
                      title={`Mapa de ${CONFIG.nombre}`}
                      src={`https://maps.google.com/maps?q=${mapaQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="mapa-ini">
                      <i className="fa-solid fa-map-location-dot" aria-hidden="true" />
                      <p>Mira dónde estamos y llega sin perderte.</p>
                      <button
                        type="button"
                        className="btn btn-amber btn-big"
                        onClick={() => setMapaActivo(true)}
                      >
                        <i className="fa-solid fa-route" aria-hidden="true" /> ¿Cómo llegar? Ver
                        ubicación en mapa
                      </button>
                    </div>
                  )}
                </div>

                {mapaActivo && (
                  <div className="ruta">
                    <a
                      className="btn btn-amber"
                      href={googleMapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa-brands fa-google" aria-hidden="true" /> Abrir ruta en Google
                      Maps
                    </a>
                    <a
                      className="btn btn-line btn-ruta-waze"
                      href={wazeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa-brands fa-waze" aria-hidden="true" /> Abrir en Waze
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer>
        <div className="wrap">
          <div className="f-grid">
            <div>
              <a href="#inicio" className="logo" aria-label="Refacciones Holguín, inicio">
                <img
                  className="logo-img"
                  src={ASSETS.logo}
                  alt="HLGN Refacciones"
                  width={145}
                  height={60}
                />
                <span className="solo-sr">Refacciones Holguín</span>
              </a>
              <p className="footer-tagline">
                Refacciones y autopartes con surtido, buen precio y atención de confianza.
              </p>
              <div className="redes">
                <a
                  href="https://www.facebook.com/p/Refacciones-HC-100048408646784/?locale=es_LA"
                  aria-label="Facebook de Refacciones Holguín"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fa-brands fa-facebook-f" aria-hidden="true" />
                </a>
                <a
                  href="https://instagram.com/"
                  aria-label="Instagram de Refacciones Holguín"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fa-brands fa-instagram" aria-hidden="true" />
                </a>
                <a
                  href="https://tiktok.com/"
                  aria-label="TikTok de Refacciones Holguín"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fa-brands fa-tiktok" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div>
              <h3>Marcas que manejamos</h3>
              <ul className="marcas">
                <li>Bosch</li>
                <li>Monroe</li>
                <li>Gonher</li>
                <li>Fram</li>
                <li>Mobil</li>
                <li>Brembo</li>
                <li>NGK</li>
              </ul>
            </div>

            <div>
              <h3>Enlaces rápidos</h3>
              <ul>
                <li>
                  <a href="#inicio">Inicio</a>
                </li>
                <li>
                  <a href="#catalogo">Catálogo</a>
                </li>
                <li>
                  <a href="#local">El Local</a>
                </li>
                <li>
                  <a href="#ubicacion">Ubicación</a>
                </li>
                <li>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setVistaTiendaPhp(true)}
                  >
                    Catálogo clásico (tienda.php)
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <p className="copy">
            © {new Date().getFullYear()} Refacciones Holguín. Todos los derechos reservados.
          </p>
        </div>
      </footer>

      <a
        className="wa-flota"
        href={waLink('Hola Refacciones Holguín, necesito una refacción.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Refacciones Holguín"
      >
        <i className="fa-brands fa-whatsapp" aria-hidden="true" />
      </a>

      {/* ================= LIGHTBOX ================= */}
      {lbIdx !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Foto ampliada"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLbIdx(null);
          }}
        >
          <button
            type="button"
            className="lb-btn lb-x"
            aria-label="Cerrar"
            onClick={() => setLbIdx(null)}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lb-btn lb-prev"
            aria-label="Foto anterior"
            onClick={() =>
              setLbIdx((lbIdx - 1 + FOTOS_LOCAL.length) % FOTOS_LOCAL.length)
            }
          >
            <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          </button>
          <figure>
            <img src={FOTOS_LOCAL[lbIdx].src} alt={FOTOS_LOCAL[lbIdx].alt} />
            <figcaption>{FOTOS_LOCAL[lbIdx].alt}</figcaption>
          </figure>
          <button
            type="button"
            className="lb-btn lb-next"
            aria-label="Foto siguiente"
            onClick={() => setLbIdx((lbIdx + 1) % FOTOS_LOCAL.length)}
          >
            <i className="fa-solid fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ================= PANEL DE CATEGORÍA ================= */}
      {panelCat && panelData && (
        <div
          className="panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="panelTitulo"
        >
          <div className="panel-top">
            <button
              type="button"
              className="btn-menu"
              onClick={() => setPanelCat(null)}
            >
              <i className="fa-solid fa-bars" aria-hidden="true" /> Menú
            </button>
            <h3 id="panelTitulo">{panelCat.nombre}</h3>
            <button
              type="button"
              className="btn-ped"
              onClick={abrirCarrito}
              aria-label={
                totalPiezas
                  ? `Abrir carrito (${totalPiezas} ${totalPiezas === 1 ? 'pieza' : 'piezas'})`
                  : 'Abrir carrito'
              }
            >
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
              <span className="txt">Carrito</span>
              {totalPiezas > 0 && <span className="cart-n">{totalPiezas}</span>}
            </button>
          </div>

          <div className="panel-body" ref={panelBodyRef}>
            <div className="wrap">
              <div className="buscar">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input
                  type="search"
                  value={panelBuscar}
                  onChange={(e) => {
                    setPanelBuscar(e.target.value);
                    setLimitePanel(PASO);
                  }}
                  placeholder="Buscar en esta categoría..."
                  aria-label="Buscar en esta categoría"
                />
              </div>

              <div className="asistente">
                <div className="asis-ico">
                  <i className="fa-solid fa-comments" aria-hidden="true" />
                </div>
                <div className="asis-txt">
                  <h4>¿Qué auto tienes?</h4>
                  <div className="asis-msg">
                    {!veh.tipo ? (
                      'Dime tu vehículo y te indico qué pieza exacta necesitas en esta categoría.'
                    ) : panelData.comp.length > 0 ? (
                      <>
                        Para <b>{vehTexto}</b> tenemos {panelData.comp.length}{' '}
                        {panelData.comp.length === 1 ? 'pieza' : 'piezas'} en esta categoría:
                        <ul>
                          {panelData.comp.map((p) => (
                            <li key={p.nombre}>
                              <b>{p.nombre}:</b>{' '}
                              {exactaParaVehiculo(p, veh) ||
                                'confirma la medida con tu modelo por WhatsApp'}
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <>
                        Para <b>{vehTexto}</b> no manejamos piezas de esta categoría, pero
                        escríbenos y revisamos si la conseguimos.
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-amber"
                    onClick={() => setSelPanelVisible((v) => !v)}
                  >
                    <i className="fa-solid fa-car-side" aria-hidden="true" />{' '}
                    <span>{veh.tipo ? 'Cambiar vehículo' : 'Agrega tu vehículo'}</span>
                  </button>
                  {selPanelVisible && (
                    <div className="sel-panel">
                      <VehicleSelector veh={veh} onChange={setVeh} />
                    </div>
                  )}
                </div>
              </div>

              {panelData.chipPiezas.length >= 2 && (
                <div className="filtros" role="group" aria-label="Filtrar por pieza">
                  {['Todos', ...panelData.chipPiezas].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={panelData.activePieza === n}
                      onClick={() => {
                        setFPieza(n);
                        setFGrupo('Todos');
                        setLimitePanel(PASO);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {panelData.chipGrupos.length >= 2 && (
                <div className="filtros" role="group" aria-label="Filtrar por tipo">
                  {['Todos', ...panelData.chipGrupos].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={panelData.activeGrupo === n}
                      onClick={() => {
                        setFGrupo(n);
                        setLimitePanel(PASO);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-grid" aria-live="polite">
                {panelData.lista.length === 0 ? (
                  <div className="vacio">
                    <h3>No encontramos esa medida</h3>
                    <p>Prueba con otra búsqueda o pregúntanos por WhatsApp.</p>
                    <a
                      className="btn btn-wa"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={waLink(
                        `Hola Refacciones Holguín, busco: ${panelBuscar || panelCat.nombre}${
                          veh.tipo ? ` para ${vehTexto}` : ''
                        }`,
                      )}
                    >
                      <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Preguntar por
                      WhatsApp
                    </a>
                  </div>
                ) : (
                  <PanelVariantesList
                    lista={panelData.lista}
                    limite={limitePanel}
                    veh={veh}
                    vehTexto={vehTexto}
                    precioDe={precioDe}
                    carritoCantMap={carritoCantMap}
                    flashKeys={flashKeys}
                    onAgregar={agregarAlCarrito}
                    onVerMas={() => setLimitePanel((prev) => prev + PASO)}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="panel-wa">
            <div className="wrap">
              <p>¿No ves tu medida? Todo se cotiza por WhatsApp.</p>
              <a
                className="btn btn-wa"
                href={waLink(
                  `Hola Refacciones Holguín, busco una medida de ${panelCat.nombre}${
                    veh.tipo ? ` para ${vehTexto}` : ''
                  }`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Cotizar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ================= CARRITO / PEDIDO ================= */}
      {carritoAbierto && (
        <div
          className="ped"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pedTitulo"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCarritoAbierto(false);
          }}
        >
          <div className="ped-win">
            <div className="ped-top">
              <h2 id="pedTitulo">Tu carrito</h2>
              <button
                type="button"
                className="ped-x"
                aria-label="Cerrar carrito"
                onClick={() => setCarritoAbierto(false)}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            <div className="ped-body">
              {pedExito ? (
                <div className="ped-vacio">
                  <h3>¡Pedido registrado!</h3>
                  <p>{pedExito}</p>
                  <button
                    type="button"
                    className="btn btn-amber"
                    onClick={() => setCarritoAbierto(false)}
                  >
                    Seguir viendo el catálogo
                  </button>
                </div>
              ) : carrito.length === 0 ? (
                <div className="ped-vacio">
                  <h3>Tu carrito está vacío</h3>
                  <p>
                    Agrega medidas desde el catálogo y aquí las juntamos para registrar tu pedido o
                    mandarlas por WhatsApp.
                  </p>
                  <button
                    type="button"
                    className="btn btn-amber"
                    onClick={() => setCarritoAbierto(false)}
                  >
                    Seguir viendo el catálogo
                  </button>
                </div>
              ) : (
                <div>
                  <p className="ped-sub">
                    {totalPiezas} {totalPiezas === 1 ? 'pieza' : 'piezas'} en {carrito.length}{' '}
                    {carrito.length === 1 ? 'medida' : 'medidas'}. Precios en pesos mexicanos (MXN).
                  </p>
                  <ul className="ped-lista">
                    {carrito.map((it, i) => (
                      <li key={it.k} className="ped-item">
                        <div className="ped-info">
                          <span className="ped-pieza">
                            {it.pieza}
                            {it.grupo ? `, ${it.grupo}` : ''}
                          </span>
                          <strong className="ped-medida">{it.medida}</strong>
                          <span className="ped-precio">
                            {fmt(precioDe(it.pieza))} c/u · Subtotal:{' '}
                            <b className="ped-subt">{fmt(precioDe(it.pieza) * it.qty)}</b>
                          </span>
                          <input
                            type="text"
                            className="ped-det"
                            maxLength={80}
                            value={it.det}
                            placeholder="Detalle (opcional): grado, marca..."
                            aria-label={`Detalle de ${it.medida}`}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCarrito((prev) =>
                                prev.map((x, idx) => (idx === i ? { ...x, det: val } : x)),
                              );
                            }}
                          />
                        </div>

                        <div className="ped-qty">
                          <button
                            type="button"
                            aria-label="Quitar uno"
                            onClick={() =>
                              setCarrito((prev) =>
                                prev.map((x, idx) =>
                                  idx === i ? { ...x, qty: clampQty(x.qty - 1) } : x,
                                ),
                              )
                            }
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            inputMode="numeric"
                            value={it.qty}
                            aria-label="Cantidad"
                            onChange={(e) => {
                              const nextQty = clampQty(e.target.value);
                              setCarrito((prev) =>
                                prev.map((x, idx) => (idx === i ? { ...x, qty: nextQty } : x)),
                              );
                            }}
                          />
                          <button
                            type="button"
                            aria-label="Agregar uno"
                            onClick={() =>
                              setCarrito((prev) =>
                                prev.map((x, idx) =>
                                  idx === i ? { ...x, qty: clampQty(x.qty + 1) } : x,
                                ),
                              )
                            }
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="link-btn ped-del"
                          onClick={() =>
                            setCarrito((prev) => prev.filter((_, idx) => idx !== i))
                          }
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="ped-datos">
                    <h3>Tus datos y entrega</h3>
                    <div className="ped-2">
                      <label>
                        Nombre
                        <input
                          type="text"
                          maxLength={60}
                          autoComplete="name"
                          value={pedNombre}
                          onChange={(e) => setPedNombre(e.target.value)}
                        />
                      </label>
                      <label>
                        Teléfono (WhatsApp)
                        <input
                          type="tel"
                          maxLength={16}
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="Ej. 627 123 4567"
                          required
                          value={pedTel}
                          onChange={(e) => setPedTel(e.target.value)}
                        />
                      </label>
                    </div>
                    <label>
                      Tu vehículo
                      <input
                        type="text"
                        maxLength={80}
                        placeholder="Ej. Kenworth T680 2018"
                        value={pedVeh}
                        onChange={(e) => {
                          setPedVehTocado(true);
                          setPedVeh(e.target.value);
                        }}
                      />
                    </label>
                    <fieldset className="ped-entrega">
                      <legend>¿Cómo quieres recibir tu pedido?</legend>
                      <label className="ped-op">
                        <input
                          type="radio"
                          name="pedEntrega"
                          value="domicilio"
                          checked={pedEntrega === 'domicilio'}
                          onChange={() => setPedEntrega('domicilio')}
                        />
                        <span>
                          <b>Envío a domicilio</b>
                          <small>Te lo llevamos a tu casa.</small>
                        </span>
                      </label>
                      <label className="ped-op">
                        <input
                          type="radio"
                          name="pedEntrega"
                          value="local"
                          checked={pedEntrega === 'local'}
                          onChange={() => setPedEntrega('local')}
                        />
                        <span>
                          <b>Recoger en el local</b>
                          <small>Pasas por él a: {CONFIG.direccion}</small>
                        </span>
                      </label>
                    </fieldset>

                    {pedEntrega === 'domicilio' && (
                      <div className="ped-dir">
                        <label>
                          Dirección de entrega (calle y número)
                          <input
                            type="text"
                            maxLength={100}
                            autoComplete="street-address"
                            placeholder="Ej. Calle Hidalgo 123"
                            value={pedDir}
                            onChange={(e) => setPedDir(e.target.value)}
                          />
                        </label>
                        <div className="ped-2">
                          <label>
                            Colonia o localidad
                            <input
                              type="text"
                              maxLength={60}
                              autoComplete="address-level3"
                              value={pedCol}
                              onChange={(e) => setPedCol(e.target.value)}
                            />
                          </label>
                          <label>
                            Referencias (opcional)
                            <input
                              type="text"
                              maxLength={100}
                              placeholder="Ej. portón negro, frente a la tienda"
                              value={pedRef}
                              onChange={(e) => setPedRef(e.target.value)}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    <label>
                      Comentarios
                      <textarea
                        maxLength={300}
                        placeholder="Marca preferida, urgencia, dudas..."
                        value={pedNota}
                        onChange={(e) => setPedNota(e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {!pedExito && carrito.length > 0 && (
              <div className="ped-foot">
                <div className="ped-total" aria-live="polite">
                  {envioActual > 0 && (
                    <>
                      <div className="ped-fila">
                        <span>Subtotal</span>
                        <span>{fmt(totalVenta)}</span>
                      </div>
                      <div className="ped-fila">
                        <span>Envío a domicilio</span>
                        <span>{fmt(envioActual)}</span>
                      </div>
                    </>
                  )}
                  <div className="ped-fila ped-gran">
                    <span>Total de la venta</span>
                    <strong>{fmt(totalVenta + envioActual)} MXN</strong>
                  </div>
                </div>

                {pedError && (
                  <p className="ped-aviso ped-error">
                    {pedError}{' '}
                    <a
                      className="link-btn"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={waLink(armarMensajeWhatsApp())}
                    >
                      Enviar por WhatsApp
                    </a>
                  </p>
                )}

                {faltaDir && (
                  <p className="ped-aviso">
                    Escribe tu dirección para poder enviar el pedido a domicilio.
                  </p>
                )}

                {faltaTel && (
                  <p className="ped-aviso">
                    Escribe tu teléfono a 10 dígitos (con lada) para poder confirmar tu pedido.
                  </p>
                )}

                <div className="ped-acciones">
                  <button
                    type="button"
                    className="btn-menu"
                    onClick={() => setCarritoAbierto(false)}
                  >
                    Seguir agregando
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      if (!confirmaVaciar) {
                        setConfirmaVaciar(true);
                        window.setTimeout(() => setConfirmaVaciar(false), 3000);
                        return;
                      }
                      setConfirmaVaciar(false);
                      setCarrito([]);
                    }}
                  >
                    {confirmaVaciar ? '¿Seguro? Toca otra vez' : 'Vaciar carrito'}
                  </button>
                </div>

                <div className="ped-env">
                  <a
                    className="btn btn-line !text-[#16191e] !border-[#16191e]"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={waLink(armarMensajeWhatsApp())}
                  >
                    <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Enviar por WhatsApp
                  </a>
                  <button
                    type="button"
                    className="btn btn-wa btn-big"
                    disabled={faltaDir || faltaTel || enviando}
                    onClick={handleComprar}
                  >
                    <i className="fa-solid fa-cart-shopping" aria-hidden="true" />{' '}
                    {enviando ? 'Registrando...' : 'Comprar'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="solo-sr" aria-live="polite">
        {liveMsg}
      </div>

      {/* ================= AVISO DE BIENVENIDA ================= */}
      {avisoVisible && (
        <div
          className="aviso-ini"
          role="dialog"
          aria-modal="true"
          aria-labelledby="avisoIniTit"
          aria-describedby="avisoIniTxt"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarAviso();
          }}
        >
          <div className="aviso-win">
            <img
              className="aviso-logo"
              src={ASSETS.logo}
              alt="HLGN Refacciones"
              width={220}
              height={91}
            />
            <h2 id="avisoIniTit">
              <i className="fa-solid fa-circle-info" aria-hidden="true" />
              Aviso importante
            </h2>
            <p id="avisoIniTxt">
              Los precios que aparecen en este sitio son <strong>de referencia y no son reales</strong>
              . Para conocer el precio y la existencia de cualquier pieza, te invitamos a{' '}
              <strong>cotizar directamente por WhatsApp</strong>: con gusto te atendemos y te
              confirmamos todo al momento.
            </p>
            <div className="aviso-acc">
              <a
                className="btn btn-wa btn-big"
                href={waLink('Hola Refacciones Holguín, quiero cotizar una pieza.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={cerrarAviso}
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Cotizar por WhatsApp
              </a>
              <button type="button" className="btn btn-amber" onClick={cerrarAviso}>
                Entendido, ver el catálogo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface PanelVariantesListProps {
  lista: Variante[];
  limite: number;
  veh: VehicleState;
  vehTexto: string;
  precioDe: (pieza: string) => number;
  carritoCantMap: Map<string, number>;
  flashKeys: Record<string, boolean>;
  onAgregar: (item: { pieza: string; grupo?: string; medida: string }, flashKey: string) => void;
  onVerMas: () => void;
}

const PanelVariantesList: React.FC<PanelVariantesListProps> = ({
  lista,
  limite,
  veh,
  vehTexto,
  precioDe,
  carritoCantMap,
  flashKeys,
  onAgregar,
  onVerMas,
}) => {
  const sliced = lista.slice(0, limite);
  const nodes: React.ReactNode[] = [];
  let piezaAct = '';
  let grupoAct = '';

  sliced.forEach((v) => {
    if (v.pieza !== piezaAct) {
      const p = PRODUCTOS.find((x) => x.nombre === v.pieza);
      const ex = p ? exactaParaVehiculo(p, veh) : '';
      nodes.push(
        <h3 key={`pt-${v.pieza}`} className="pieza-tit">
          {p && <i className={`fa-solid ${p.icono}`} aria-hidden="true" />}
          {v.pieza}
        </h3>,
      );
      if (ex) {
        nodes.push(
          <div key={`ex-${v.pieza}`} className="para-ti">
            <i className="fa-solid fa-circle-check" aria-hidden="true" /> Para tu vehículo: {ex}
          </div>,
        );
      }
      piezaAct = v.pieza;
      grupoAct = '';
    }

    if (v.grupo !== grupoAct) {
      nodes.push(
        <h4 key={`gt-${v.pieza}-${v.grupo}`} className="grupo-tit">
          {v.grupo}
        </h4>,
      );
      grupoAct = v.grupo;
    }

    const enCar = carritoCantMap.get(claveDe(v)) || 0;
    const flashId = `var-${v.id}`;

    nodes.push(
      <article key={v.id} className="pcard">
        <div className="pc-body">
          <h5 className="medida">{v.medida}</h5>
          {v.nota && <p className="pc-nota">{v.nota}</p>}
          <p className="precio">
            {fmt(precioDe(v.pieza))} <small>MXN</small>
          </p>
          {enCar > 0 && <p className="en-car">En tu carrito: {enCar}</p>}
          <button
            type="button"
            className={`btn btn-amber ${flashKeys[flashId] ? 'ok' : ''}`}
            onClick={() => onAgregar(v, flashId)}
          >
            {flashKeys[flashId] ? (
              <>
                <i className="fa-solid fa-check" aria-hidden="true" /> Agregado
              </>
            ) : (
              <>
                <i className="fa-solid fa-cart-plus" aria-hidden="true" /> Agregar al carrito
              </>
            )}
          </button>
          <a
            className="link-btn"
            target="_blank"
            rel="noopener noreferrer"
            href={waLink(
              `Hola Refacciones Holguín, quiero cotizar: ${v.pieza} - ${v.grupo} - ${v.medida}${
                veh.tipo ? ` para ${vehTexto}` : ''
              }`,
            )}
          >
            Cotizar solo esta por WhatsApp
          </a>
        </div>
      </article>,
    );
  });

  if (lista.length > sliced.length) {
    nodes.push(
      <div key="ver-mas" className="mas-wrap">
        <button type="button" className="btn btn-amber" onClick={onVerMas}>
          Mostrar más medidas ({lista.length - sliced.length})
        </button>
      </div>,
    );
  }

  return <>{nodes}</>;
};
