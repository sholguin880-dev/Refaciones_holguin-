import React, { useMemo, useState } from 'react';
import { CATEGORIAS, PRODUCTOS, catDe, norm, waLink } from '../data/catalog';

interface TiendaPhpViewProps {
  onBack: () => void;
}

export const TiendaPhpView: React.FC<TiendaPhpViewProps> = ({ onBack }) => {
  const [catSlug, setCatSlug] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [cotizacion, setCotizacion] = useState<Record<string, number>>({});
  const [cantInput, setCantInput] = useState<Record<string, number>>({});
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [vehiculo, setVehiculo] = useState('');
  const [notas, setNotas] = useState('');
  const [aceptoAviso, setAceptoAviso] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const productosFiltrados = useMemo(() => {
    const q = norm(query.trim());
    return PRODUCTOS.filter((p) => {
      const cat = catDe(p.nombre);
      if (catSlug && cat?.id !== catSlug) return false;
      if (!q) return true;
      return norm(`${p.nombre} ${p.tipos} ${p.medidas} ${cat?.nombre || ''}`).includes(q);
    });
  }, [catSlug, query]);

  const itemsCarrito = useMemo(
    () =>
      Object.entries(cotizacion)
        .filter(([, cant]) => cant > 0)
        .map(([prodNombre, cantidad]) => ({ nombre: prodNombre, cantidad })),
    [cotizacion],
  );

  const handleAgregar = (prodNombre: string) => {
    const qty = Math.max(1, Math.min(999, cantInput[prodNombre] || 1));
    setCotizacion((prev) => ({
      ...prev,
      [prodNombre]: (prev[prodNombre] || 0) + qty,
    }));
    setMensajeError('');
    setWhatsappUrl('');
    setMensajeExito('Pieza agregada a tu lista de cotización.');
  };

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeError('');
    setMensajeExito('');

    if (!nombre.trim() || !telefono.trim()) {
      setMensajeError('Ingresa tu nombre y teléfono para generar la cotización.');
      return;
    }
    if (!aceptoAviso) {
      setMensajeError('Debes aceptar el aviso de privacidad para continuar.');
      return;
    }
    if (itemsCarrito.length === 0) {
      setMensajeError('Tu lista de cotización está vacía.');
      return;
    }

    const folioId = Math.floor(1000 + Math.random() * 9000);
    const lineasTexto = itemsCarrito.map((it) => `- ${it.cantidad}x ${it.nombre}`);
    let textoWa =
      `Hola Refacciones Holguín, quiero cotizar el pedido #${folioId}:\n` +
      `Nombre: ${nombre.trim()}\n` +
      `Tel: ${telefono.trim()}\n`;
    if (vehiculo.trim()) textoWa += `Vehículo: ${vehiculo.trim()}\n`;
    textoWa += `\nPiezas:\n${lineasTexto.join('\n')}`;
    if (notas.trim()) textoWa += `\n\nNotas: ${notas.trim()}`;

    setWhatsappUrl(waLink(textoWa));
    setCotizacion({});
    setMensajeExito(`Solicitud #${folioId} registrada. Abre WhatsApp para enviarla.`);
  };

  return (
    <div className="tienda-php-page">
      <header className="tienda-php-header">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="text-white font-bold underline cursor-pointer"
          >
            Refacciones Holguín
          </button>{' '}
          — Catálogo de piezas (tienda.php)
        </div>
        <div className="flex gap-3 items-center flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-white cursor-pointer hover:underline"
          >
            ← Volver al inicio
          </button>
          <a
            href={waLink('Hola Refacciones Holguín, me gustaría solicitar información o cotizar una pieza.')}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#16a34a] text-white px-3.5 py-2 rounded-md text-sm font-medium"
          >
            WhatsApp: 627 103 1177
          </a>
        </div>
      </header>

      <div className="tienda-php-grid">
        <aside className="tienda-php-panel">
          <h3 className="font-sans text-lg font-bold mb-3">Categorías</h3>
          <button
            type="button"
            className={`tienda-cat-link ${catSlug === '' ? 'activa' : ''}`}
            onClick={() => setCatSlug('')}
          >
            Todas las categorías
          </button>
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`tienda-cat-link ${catSlug === cat.id ? 'activa' : ''}`}
              onClick={() => setCatSlug(cat.id)}
            >
              {cat.nombre}
            </button>
          ))}
        </aside>

        <main className="tienda-php-panel">
          {mensajeExito && (
            <div className="bg-[#dcfce7] text-[#166534] px-3 py-2.5 rounded-md mb-3.5">
              {mensajeExito}
              {whatsappUrl && (
                <div className="mt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center bg-[#16a34a] text-white px-3.5 py-2 rounded-md text-sm"
                  >
                    Abrir WhatsApp ahora
                  </a>
                </div>
              )}
            </div>
          )}

          {mensajeError && (
            <div className="bg-[#fee2e2] text-[#991b1b] px-3 py-2.5 rounded-md mb-3.5">
              {mensajeError}
            </div>
          )}

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Buscar pieza, medida o modelo (ej. Cascadia, 5", Reyco)...'
              className="flex-1 px-3 py-2 border border-[#d1d5db] rounded-md bg-white text-[#1f2937]"
            />
            {(query !== '' || catSlug !== '') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCatSlug('');
                }}
                className="bg-[#e5e7eb] text-[#111827] px-3.5 py-2 rounded-md text-sm"
              >
                Limpiar
              </button>
            )}
          </div>

          <p className="text-xs text-[#6b7280] mb-2.5">
            Mostrando {productosFiltrados.length} pieza(s) activa(s).
          </p>

          {productosFiltrados.length === 0 ? (
            <p>No se encontraron piezas con ese criterio.</p>
          ) : (
            productosFiltrados.map((prod) => (
              <div
                key={prod.nombre}
                className="border-b border-[#e5e7eb] py-3 flex justify-between gap-3 items-center last:border-b-0"
              >
                <div>
                  <div>
                    <strong>{prod.nombre}</strong>
                  </div>
                  <div className="text-xs text-[#6b7280] mt-0.5">
                    {catDe(prod.nombre)?.nombre} · {prod.tipos}
                  </div>
                </div>
                <div className="flex gap-1.5 items-center shrink-0">
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={cantInput[prod.nombre] ?? 1}
                    onChange={(e) =>
                      setCantInput((prev) => ({
                        ...prev,
                        [prod.nombre]: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-[60px] p-1.5 border border-[#d1d5db] rounded"
                  />
                  <button
                    type="button"
                    onClick={() => handleAgregar(prod.nombre)}
                    className="bg-[#111827] text-white px-3.5 py-2 rounded-md text-sm"
                  >
                    Cotizar
                  </button>
                </div>
              </div>
            ))
          )}
        </main>

        <aside className="tienda-php-panel">
          <h3 className="font-sans text-lg font-bold mb-3">Tu cotización</h3>

          {itemsCarrito.length === 0 ? (
            <p className="text-xs text-[#6b7280]">Aún no agregas piezas a tu lista.</p>
          ) : (
            <>
              <div className="mb-3.5">
                {itemsCarrito.map((item) => (
                  <div
                    key={item.nombre}
                    className="flex justify-between items-center gap-2 mb-2"
                  >
                    <span className="text-[13px]">{item.nombre}</span>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={item.cantidad}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCotizacion((prev) => {
                          const next = { ...prev };
                          if (val === 0) delete next[item.nombre];
                          else next[item.nombre] = val;
                          return next;
                        });
                      }}
                      className="w-[55px] p-1 border border-[#d1d5db] rounded"
                    />
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmitWhatsApp}>
                <label className="text-xs text-[#6b7280] block">Nombre *</label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full p-2 border border-[#d1d5db] rounded-md mb-2.5"
                />

                <label className="text-xs text-[#6b7280] block">Teléfono / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Ej. 627 103 1177"
                  className="w-full p-2 border border-[#d1d5db] rounded-md mb-2.5"
                />

                <label className="text-xs text-[#6b7280] block">
                  Unidad / Vehículo (opcional)
                </label>
                <input
                  type="text"
                  value={vehiculo}
                  onChange={(e) => setVehiculo(e.target.value)}
                  placeholder="Ej. Kenworth T800 2015"
                  className="w-full p-2 border border-[#d1d5db] rounded-md mb-2.5"
                />

                <label className="text-xs text-[#6b7280] block">Notas (opcional)</label>
                <textarea
                  rows={2}
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Marca preferida, envío, etc."
                  className="w-full p-2 border border-[#d1d5db] rounded-md mb-2.5"
                />

                <label className="flex gap-1.5 items-start text-xs mb-2.5">
                  <input
                    type="checkbox"
                    checked={aceptoAviso}
                    onChange={(e) => setAceptoAviso(e.target.checked)}
                    required
                  />
                  <span>Acepto el aviso de privacidad para dar seguimiento a mi cotización.</span>
                </label>

                <button
                  type="submit"
                  className="w-full bg-[#16a34a] text-white px-3.5 py-2.5 rounded-md text-sm font-bold"
                >
                  Guardar y enviar por WhatsApp
                </button>
              </form>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
