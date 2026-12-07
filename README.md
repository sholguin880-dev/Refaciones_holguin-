# Refacciones Holguín | HLGN Refacciones

Sitio web y catálogo interactivo de autopartes y refacciones automotrices para tractocamión, remolque, camioneta ligera y auto.

## Archivos incluidos

- **Vista previa interactiva (React + Express)**: `src/`, `server.ts`, `index.html`
- **Archivos originales HTML / PHP e imágenes**: `public/assets/aistudio/`
  - `refacciones_92e748bc.html` (Página principal)
  - `tienda_84174acc.php` (Catálogo PHP y endpoint de pedidos)
  - Imágenes del local y logotipo HLGN (`*.jpeg`)

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Cómo subir este proyecto a GitHub y publicar el link

1. **Desde Google AI Studio**: usa el botón de **Exportar / Guardar en GitHub** en la barra superior de AI Studio para conectar tu cuenta de GitHub y crear el repositorio automáticamente.
2. **Publicar la página en GitHub Pages (gratis)**:
   - Entra a tu repositorio en GitHub → **Settings** → **Pages**.
   - En **Build and deployment → Source**, elige **GitHub Actions**.
   - El flujo incluido en `.github/workflows/pages.yml` compilará y publicará el sitio en `https://sholguin880-dev.github.io/Refaciones_holguin-/`.
3. **O desde tu terminal local** (si descargas el proyecto):
   ```bash
   git init
   git add .
   git commit -m "Primer commit: sitio web Refacciones Holguín"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/refacciones-holguin.git
   git push -u origin main
   ```
