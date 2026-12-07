import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface PedidoItemInput {
  id?: number;
  pieza?: string;
  grupo?: string;
  medida?: string;
  detalle?: string;
  cantidad?: number;
}

interface PedidoRecord {
  id: number;
  folio: string;
  nombre: string;
  telefono: string;
  vehiculo: string | null;
  tipo_entrega: string;
  direccion: string;
  nota: string;
  items: PedidoItemInput[];
  total: number;
  creado_en: string;
}

const PRECIOS_CATALOGO: Record<string, number> = {
  'Tornillos en general': 45,
  'Muelles y perchas': 850,
  'Silenciadores y tubos': 980,
  'Abrazaderas': 120,
  'Aceites y grasas': 340,
  'Amortiguadores': 790,
  'Balancines': 650,
  'Balatas': 620,
  'Baleros': 480,
  'Birlos y tuercas': 95,
  'Bujes y pernos': 210,
  'Bolsas de aire': 1450,
  'Cruzetas': 540,
  'Colillas cromadas': 680,
  'Filtros': 290,
  'Loderas': 320,
  'Luces': 185,
  'Retenes': 195,
  'Soportes para cabina y motor': 460,
  'Tensores y núcleos': 920,
};

const PRODUCTOS_BD = Object.entries(PRECIOS_CATALOGO).map(([nombre, precio], index) => ({
  id: index + 1,
  nombre,
  precio,
  stock: 25,
  medida: '',
  estado: 'activo',
}));

const pedidosGuardados: PedidoRecord[] = [];
let consecutivoPedido = 1001;

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.all('/api/tienda.php', (req, res) => {
    const accion = String(req.query.accion || req.body?.accion || '');

    if (accion === 'precios') {
      res.json({
        ok: true,
        precios: PRECIOS_CATALOGO,
        productos: PRODUCTOS_BD,
        envio: 0,
      });
      return;
    }

    if (accion === 'crear_pedido' && req.method === 'POST') {
      const body = req.body || {};
      const nombre = String(body.nombre || '').trim();
      const telefono = String(body.telefono || '').trim();
      const vehiculo = String(body.vehiculo || '').trim();
      const tipoEntrega = String(body.tipo_entrega || 'local').trim();
      const direccion = String(body.direccion || '').trim();
      const nota = String(body.nota || '').trim();
      const items = Array.isArray(body.items) ? (body.items as PedidoItemInput[]) : [];

      if (!telefono) {
        res.status(422).json({
          ok: false,
          error: 'El teléfono es obligatorio para confirmar tu pedido.',
        });
        return;
      }

      if (items.length === 0) {
        res.status(422).json({
          ok: false,
          error: 'No hay piezas en el carrito.',
        });
        return;
      }

      const total = items.reduce((acc, item) => {
        const cant = Math.max(1, Number(item.cantidad) || 1);
        const precioUnit = (item.pieza && PRECIOS_CATALOGO[item.pieza]) || 100;
        return acc + precioUnit * cant;
      }, 0);

      const pedidoId = consecutivoPedido++;
      const folio = `HLG-${pedidoId}`;

      const record: PedidoRecord = {
        id: pedidoId,
        folio,
        nombre: nombre || 'Cliente',
        telefono,
        vehiculo: vehiculo || null,
        tipo_entrega: tipoEntrega,
        direccion,
        nota,
        items,
        total,
        creado_en: new Date().toISOString(),
      };
      pedidosGuardados.push(record);

      res.json({
        ok: true,
        pedido_id: pedidoId,
        folio,
        total,
        mensaje: `Pedido ${folio} registrado correctamente.`,
      });
      return;
    }

    res.status(400).json({
      ok: false,
      error: 'Acción no reconocida.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Refacciones Holguín preview listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
