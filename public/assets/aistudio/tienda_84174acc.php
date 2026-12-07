<?php
declare(strict_types=1);

ob_start();

$rawInput = file_get_contents('php://input');
$jsonData = json_decode($rawInput ?: '', true);
$accionParam = $_GET['accion'] ?? $_POST['accion'] ?? ($jsonData['accion'] ?? '');
$esPeticionJson = is_array($jsonData) || in_array($accionParam, ['crear_pedido', 'precios'], true);

if ($esPeticionJson) {
    header('Content-Type: application/json; charset=utf-8');
}

set_error_handler(function (int $severity, string $message, string $file, int $line): bool {
    throw new ErrorException($message, 0, $severity, $file, $line);
});

$responderJson = function (int $statusCode, array $payload): void {
    if (ob_get_length()) {
        ob_clean();
    }
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
};

try {
    require_once __DIR__ . '/conexion.php';

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    if (!defined('WHATSAPP_NUMERO')) {
        define('WHATSAPP_NUMERO', '5216271031177');
    }

    if (!isset($pdo) || !($pdo instanceof PDO)) {
        if ($esPeticionJson) {
            $responderJson(500, [
                'ok'    => false,
                'error' => 'No se inicializó la conexión PDO ($pdo).',
            ]);
        }
        throw new RuntimeException('No se inicializó la conexión PDO ($pdo).');
    }

    if (!isset($_SESSION['cotizacion']) || !is_array($_SESSION['cotizacion'])) {
        $_SESSION['cotizacion'] = [];
    }

    $accion = $accionParam;

    if ($accion === 'precios') {
        $stmtPrecios = $pdo->query("SELECT id, nombre FROM productos WHERE estado = 'activo'");
        $rows = $stmtPrecios->fetchAll();
        $responderJson(200, [
            'ok'        => true,
            'precios'   => $rows,
            'productos' => $rows,
        ]);
    }

    if ($accion === 'crear_pedido') {
        $data = is_array($jsonData) ? $jsonData : $_POST;

        $nombre      = trim((string) ($data['nombre'] ?? ''));
        $telefono    = trim((string) ($data['telefono'] ?? ''));
        $vehiculo    = trim((string) ($data['vehiculo'] ?? ''));
        $tipoEntrega = trim((string) ($data['tipo_entrega'] ?? 'local'));
        $direccion   = trim((string) ($data['direccion'] ?? ''));
        $nota        = trim((string) ($data['nota'] ?? ''));
        $items       = isset($data['items']) && is_array($data['items']) ? $data['items'] : [];

        if ($nombre === '' || $telefono === '') {
            $responderJson(422, [
                'ok'    => false,
                'error' => 'Nombre y teléfono son obligatorios.',
            ]);
        }

        if (empty($items)) {
            $responderJson(422, [
                'ok'    => false,
                'error' => 'No hay piezas en el carrito.',
            ]);
        }

        $notasCompuestas = [];
        if ($nota !== '') {
            $notasCompuestas[] = $nota;
        }
        if ($tipoEntrega !== '') {
            $notasCompuestas[] = 'Entrega: ' . $tipoEntrega . ($direccion !== '' ? " ({$direccion})" : '');
        }

        $itemsSinId = [];
        $idsSolicitados = [];

        foreach ($items as $item) {
            if (!is_array($item)) {
                continue;
            }
            $pid  = (int) ($item['id'] ?? 0);
            $cant = max(1, (int) ($item['cantidad'] ?? 1));

            if ($pid > 0) {
                $idsSolicitados[$pid] = true;
            } else {
                $piezaTxt   = trim((string) ($item['pieza'] ?? 'Pieza sin ID'));
                $grupoTxt   = trim((string) ($item['grupo'] ?? ''));
                $medidaTxt  = trim((string) ($item['medida'] ?? ''));
                $detalleTxt = trim((string) ($item['detalle'] ?? ''));

                $extras = array_filter([$grupoTxt, $medidaTxt, $detalleTxt], fn($v) => $v !== '');
                $itemsSinId[] = "{$cant}x {$piezaTxt}" . (!empty($extras) ? ' [' . implode(' · ', $extras) . ']' : '');
            }
        }

        if (!empty($itemsSinId)) {
            $notasCompuestas[] = 'Piezas sin ID catálogo: ' . implode(', ', $itemsSinId);
        }

        $notaFinal = !empty($notasCompuestas) ? implode(' | ', $notasCompuestas) : null;

        $productosValidos = [];
        if (!empty($idsSolicitados)) {
            $ids = array_keys($idsSolicitados);
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            $stmtCheck = $pdo->prepare("SELECT id FROM productos WHERE id IN ($placeholders)");
            $stmtCheck->execute($ids);
            foreach ($stmtCheck->fetchAll(PDO::FETCH_COLUMN) as $validId) {
                $productosValidos[(int) $validId] = true;
            }
        }

        $pdo->beginTransaction();

        $insPedido = $pdo->prepare("
            INSERT INTO pedidos (cliente_nombre, cliente_telefono, vehiculo, notas, acepto_aviso, estado)
            VALUES (:nombre, :telefono, :vehiculo, :notas, 1, 'nuevo')
        ");
        $insPedido->execute([
            'nombre'   => $nombre,
            'telefono' => $telefono,
            'vehiculo' => $vehiculo !== '' ? $vehiculo : null,
            'notas'    => $notaFinal,
        ]);

        $pedidoId = (int) $pdo->lastInsertId();

        $insDetalle = $pdo->prepare("
            INSERT INTO pedido_detalle (pedido_id, producto_id, cantidad)
            VALUES (:pedido_id, :producto_id, :cantidad)
        ");

        foreach ($items as $item) {
            if (!is_array($item)) {
                continue;
            }
            $pid  = (int) ($item['id'] ?? 0);
            $cant = max(1, (int) ($item['cantidad'] ?? 1));
            if ($pid > 0 && isset($productosValidos[$pid])) {
                $insDetalle->execute([
                    'pedido_id'   => $pedidoId,
                    'producto_id' => $pid,
                    'cantidad'    => $cant,
                ]);
            }
        }

        $pdo->commit();

        $responderJson(200, [
            'ok'        => true,
            'pedido_id' => $pedidoId,
            'mensaje'   => "Pedido #{$pedidoId} registrado correctamente.",
        ]);
    }

    $mensajeError = '';
    $mensajeExito = '';
    $whatsappUrl  = '';
    $waDirectoUrl = 'https://wa.me/' . WHATSAPP_NUMERO . '?text=' . rawurlencode('Hola Refacciones Holguín, me gustaría solicitar información o cotizar una pieza.');

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if ($accion === 'agregar') {
            $prodId   = filter_input(INPUT_POST, 'producto_id', FILTER_VALIDATE_INT);
            $cantidad = filter_input(INPUT_POST, 'cantidad', FILTER_VALIDATE_INT) ?: 1;

            if ($prodId && $cantidad > 0) {
                $stmt = $pdo->prepare("SELECT id FROM productos WHERE id = :id AND estado = 'activo'");
                $stmt->execute(['id' => $prodId]);
                if ($stmt->fetch()) {
                    $_SESSION['cotizacion'][$prodId] = ($_SESSION['cotizacion'][$prodId] ?? 0) + $cantidad;
                    $mensajeExito = 'Pieza agregada a tu lista de cotización.';
                }
            }
        } elseif ($accion === 'actualizar') {
            foreach (($_POST['cantidades'] ?? []) as $prodId => $cant) {
                $id   = (int) $prodId;
                $cant = (int) $cant;
                if ($id > 0) {
                    if ($cant > 0) {
                        $_SESSION['cotizacion'][$id] = $cant;
                    } else {
                        unset($_SESSION['cotizacion'][$id]);
                    }
                }
            }
            $mensajeExito = 'Cantidades actualizadas.';
        } elseif ($accion === 'enviar_whatsapp') {
            $nombre   = trim((string) ($_POST['cliente_nombre'] ?? ''));
            $telefono = trim((string) ($_POST['cliente_telefono'] ?? ''));
            $vehiculo = trim((string) ($_POST['vehiculo'] ?? ''));
            $notas    = trim((string) ($_POST['notas'] ?? ''));
            $aviso    = isset($_POST['acepto_aviso']) ? 1 : 0;

            if ($nombre === '' || $telefono === '') {
                $mensajeError = 'Ingresa tu nombre y teléfono para generar la cotización.';
            } elseif ($aviso !== 1) {
                $mensajeError = 'Debes aceptar el aviso de privacidad para continuar.';
            } elseif (empty($_SESSION['cotizacion'])) {
                $mensajeError = 'Tu lista de cotización está vacía.';
            } else {
                $ids = array_keys($_SESSION['cotizacion']);
                $placeholders = implode(',', array_fill(0, count($ids), '?'));
                $stmt = $pdo->prepare("SELECT id, nombre FROM productos WHERE id IN ($placeholders)");
                $stmt->execute($ids);
                $productosMap = [];
                foreach ($stmt->fetchAll() as $row) {
                    $productosMap[(int) $row['id']] = $row['nombre'];
                }

                $pdo->beginTransaction();

                $insPedido = $pdo->prepare("
                    INSERT INTO pedidos (cliente_nombre, cliente_telefono, vehiculo, notas, acepto_aviso, estado)
                    VALUES (:nombre, :telefono, :vehiculo, :notas, :aviso, 'nuevo')
                ");
                $insPedido->execute([
                    'nombre'   => $nombre,
                    'telefono' => $telefono,
                    'vehiculo' => $vehiculo !== '' ? $vehiculo : null,
                    'notas'    => $notas !== '' ? $notas : null,
                    'aviso'    => $aviso,
                ]);
                $pedidoId = (int) $pdo->lastInsertId();

                $insDetalle = $pdo->prepare("
                    INSERT INTO pedido_detalle (pedido_id, producto_id, cantidad)
                    VALUES (:pedido_id, :producto_id, :cantidad)
                ");

                $lineasTexto = [];
                foreach ($_SESSION['cotizacion'] as $pId => $cant) {
                    if (!isset($productosMap[$pId])) {
                        continue;
                    }
                    $insDetalle->execute([
                        'pedido_id'   => $pedidoId,
                        'producto_id' => $pId,
                        'cantidad'    => $cant,
                    ]);
                    $lineasTexto[] = "- {$cant}x {$productosMap[$pId]}";
                }

                $pdo->commit();

                $textoWa = "Hola Refacciones Holguín, quiero cotizar el pedido #{$pedidoId}:\n"
                         . "Nombre: {$nombre}\n"
                         . "Tel: {$telefono}\n";
                if ($vehiculo !== '') {
                    $textoWa .= "Vehículo: {$vehiculo}\n";
                }
                $textoWa .= "\nPiezas:\n" . implode("\n", $lineasTexto);
                if ($notas !== '') {
                    $textoWa .= "\n\nNotas: {$notas}";
                }

                $whatsappUrl = 'https://wa.me/' . WHATSAPP_NUMERO . '?text=' . rawurlencode($textoWa);
                $_SESSION['cotizacion'] = [];
                $mensajeExito = "Solicitud #{$pedidoId} registrada. Abre WhatsApp para enviarla.";
            }
        }
    }

    $slugCat = trim((string) ($_GET['categoria'] ?? ''));
    $buscar  = trim((string) ($_GET['q'] ?? ''));

    $categorias = $pdo->query("SELECT id, nombre, slug, orden FROM categorias ORDER BY orden ASC, nombre ASC")->fetchAll();

    $sql = "
        SELECT p.id, p.nombre, p.descripcion, p.stock, p.estado, c.nombre AS categoria_nombre, c.slug AS categoria_slug
        FROM productos p
        INNER JOIN categorias c ON c.id = p.categoria_id
        WHERE p.estado = 'activo'
    ";
    $params = [];

    if ($slugCat !== '') {
        $sql .= " AND c.slug = :slug";
        $params['slug'] = $slugCat;
    }

    if ($buscar !== '') {
        $sql .= " AND (p.nombre LIKE :q_nombre OR p.descripcion LIKE :q_desc)";
        $params['q_nombre'] = "%{$buscar}%";
        $params['q_desc']   = "%{$buscar}%";
    }

    $sql .= " ORDER BY c.orden ASC, p.id ASC";
    $stmtProd = $pdo->prepare($sql);
    $stmtProd->execute($params);
    $productos = $stmtProd->fetchAll();

    $itemsCarrito = [];
    if (!empty($_SESSION['cotizacion'])) {
        $ids = array_keys($_SESSION['cotizacion']);
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmtCart = $pdo->prepare("SELECT id, nombre FROM productos WHERE id IN ($placeholders)");
        $stmtCart->execute($ids);
        foreach ($stmtCart->fetchAll() as $row) {
            $id = (int) $row['id'];
            $itemsCarrito[] = [
                'id'       => $id,
                'nombre'   => $row['nombre'],
                'cantidad' => (int) $_SESSION['cotizacion'][$id],
            ];
        }
    }

    if (ob_get_length()) {
        ob_end_flush();
    }
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($esPeticionJson) {
        $responderJson(500, [
            'ok'    => false,
            'error' => 'Error en servidor: ' . $e->getMessage(),
        ]);
    }
    if (ob_get_length()) {
        ob_clean();
    }
    http_response_code(500);
    echo 'Error en servidor: ' . htmlspecialchars($e->getMessage(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    exit;
}

function e(string $valor): string {
    return htmlspecialchars($valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Refacciones Holguín — Catálogo y Cotización</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #f4f5f7; color: #1f2937; }
    header { background: #111827; color: #fff; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    header a { color: #fff; text-decoration: none; }
    .contenedor { max-width: 1200px; margin: 24px auto; padding: 0 16px; display: grid; grid-template-columns: 240px 1fr 320px; gap: 20px; align-items: start; }
    .panel { background: #fff; border-radius: 8px; padding: 16px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .cat-link { display: block; padding: 7px 10px; border-radius: 6px; color: #374151; text-decoration: none; font-size: 14px; margin-bottom: 2px; }
    .cat-link:hover, .cat-link.activa { background: #e5e7eb; font-weight: bold; color: #111827; }
    .buscador { display: flex; gap: 8px; margin-bottom: 16px; }
    .buscador input { flex: 1; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; }
    .btn { background: #111827; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 14px; text-decoration: none; display: inline-block; }
    .btn-wa { background: #16a34a; color: #fff; text-decoration: none; padding: 8px 14px; border-radius: 6px; font-size: 14px; display: inline-block; border: none; cursor: pointer; }
    .btn-wa-full { width: 100%; text-align: center; box-sizing: border-box; margin-top: 8px; }
    .btn-suave { background: #e5e7eb; color: #111827; }
    .producto { border-bottom: 1px solid #e5e7eb; padding: 12px 0; display: flex; justify-content: space-between; gap: 12px; align-items: center; }
    .producto:last-child { border-bottom: none; }
    .meta { font-size: 12px; color: #6b7280; margin-top: 3px; }
    .campo { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #d1d5db; border-radius: 6px; margin-bottom: 10px; }
    .alerta-ok { background: #dcfce7; color: #166534; padding: 10px 12px; border-radius: 6px; margin-bottom: 14px; }
    .alerta-err { background: #fee2e2; color: #991b1b; padding: 10px 12px; border-radius: 6px; margin-bottom: 14px; }
    @media (max-width: 960px) { .contenedor { grid-template-columns: 1fr; } }
  </style>
</head>
<body>

<header>
  <div>
    <a href="index.php"><strong>Refacciones Holguín</strong></a> — Catálogo de piezas
  </div>
  <div style="display:flex; gap:12px; align-items:center;">
    <a href="index.php" style="font-size:14px;">← Volver al inicio</a>
    <a class="btn-wa" href="<?= e($waDirectoUrl) ?>" target="_blank" rel="noopener">WhatsApp: 627 103 1177</a>
  </div>
</header>

<div class="contenedor">
  <aside class="panel">
    <h3>Categorías</h3>
    <a class="cat-link <?= $slugCat === '' ? 'activa' : '' ?>" href="tienda.php">Todas las categorías</a>
    <?php foreach ($categorias as $cat): ?>
      <a class="cat-link <?= $slugCat === $cat['slug'] ? 'activa' : '' ?>"
         href="tienda.php?categoria=<?= urlencode($cat['slug']) ?>">
        <?= e($cat['nombre']) ?>
      </a>
    <?php endforeach; ?>
  </aside>

  <main class="panel">
    <?php if ($mensajeExito !== ''): ?>
      <div class="alerta-ok">
        <?= e($mensajeExito) ?>
        <?php if ($whatsappUrl !== ''): ?>
          <div><a class="btn-wa btn-wa-full" href="<?= e($whatsappUrl) ?>" target="_blank" rel="noopener">Abrir WhatsApp ahora</a></div>
        <?php endif; ?>
      </div>
    <?php endif; ?>

    <?php if ($mensajeError !== ''): ?>
      <div class="alerta-err"><?= e($mensajeError) ?></div>
    <?php endif; ?>

    <form class="buscador" method="get" action="tienda.php">
      <?php if ($slugCat !== ''): ?>
        <input type="hidden" name="categoria" value="<?= e($slugCat) ?>">
      <?php endif; ?>
      <input type="text" name="q" value="<?= e($buscar) ?>" placeholder="Buscar pieza, medida o modelo (ej. Cascadia, 5&quot;, Reyco)...">
      <button class="btn" type="submit">Buscar</button>
      <?php if ($buscar !== '' || $slugCat !== ''): ?>
        <a class="btn btn-suave" href="tienda.php">Limpiar</a>
      <?php endif; ?>
    </form>

    <p class="meta">Mostrando <?= count($productos) ?> pieza(s) activa(s).</p>

    <?php if (empty($productos)): ?>
      <p>No se encontraron piezas con ese criterio.</p>
    <?php else: ?>
      <?php foreach ($productos as $prod): ?>
        <div class="producto">
          <div>
            <div><strong><?= e($prod['nombre']) ?></strong></div>
            <div class="meta">
              <?= e($prod['categoria_nombre']) ?>
              <?php if (!empty($prod['descripcion'])): ?>
                · <?= e($prod['descripcion']) ?>
              <?php endif; ?>
            </div>
          </div>
          <form method="post" style="display:flex; gap:6px; align-items:center;">
            <input type="hidden" name="accion" value="agregar">
            <input type="hidden" name="producto_id" value="<?= (int) $prod['id'] ?>">
            <input type="number" name="cantidad" value="1" min="1" max="999" style="width:60px; padding:6px;">
            <button class="btn" type="submit">Cotizar</button>
          </form>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </main>

  <aside class="panel">
    <h3>Tu cotización</h3>

    <?php if (empty($itemsCarrito)): ?>
      <p class="meta">Aún no agregas piezas a tu lista.</p>
    <?php else: ?>
      <form method="post">
        <input type="hidden" name="accion" value="actualizar">
        <?php foreach ($itemsCarrito as $item): ?>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <span style="font-size:13px;"><?= e($item['nombre']) ?></span>
            <input type="number" name="cantidades[<?= (int) $item['id'] ?>]" value="<?= (int) $item['cantidad'] ?>" min="0" max="999" style="width:55px; padding:4px;">
          </div>
        <?php endforeach; ?>
        <button class="btn btn-suave" type="submit" style="margin-bottom:12px;">Actualizar cantidades</button>
      </form>

      <form method="post">
        <input type="hidden" name="accion" value="enviar_whatsapp">
        <label class="meta">Nombre *</label>
        <input class="campo" type="text" name="cliente_nombre" required placeholder="Tu nombre">

        <label class="meta">Teléfono / WhatsApp *</label>
        <input class="campo" type="text" name="cliente_telefono" required placeholder="Ej. 627 103 1177">

        <label class="meta">Unidad / Vehículo (opcional)</label>
        <input class="campo" type="text" name="vehiculo" placeholder="Ej. Kenworth T800 2015">

        <label class="meta">Notas (opcional)</label>
        <textarea class="campo" name="notas" rows="2" placeholder="Marca preferida, envío, etc."></textarea>

        <label style="display:flex; gap:6px; align-items:flex-start; font-size:12px; margin-bottom:10px;">
          <input type="checkbox" name="acepto_aviso" value="1" required>
          <span>Acepto el aviso de privacidad para dar seguimiento a mi cotización.</span>
        </label>

        <button class="btn-wa btn-wa-full" type="submit">Guardar y enviar por WhatsApp</button>
      </form>
    <?php endif; ?>
  </aside>
</div>

</body>
</html>