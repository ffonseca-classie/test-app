# Documentación de test-app

Guía breve para quien vaya a usar o modificar la app. Para el inicio rápido, ver el [README](../README.md).

## Qué es

Una página web estática que genera **códigos QR** y **códigos de barras** en el navegador. No tiene backend, no necesita build ni instalación, y funciona sin conexión: las dos librerías que usa están incluidas en `vendor/`.

## Uso

1. Abre `index.html` en el navegador.
2. Elige la pestaña **Código QR** o **Código de barras**.
3. Escribe el contenido. El código se genera mientras escribes.
4. Ajusta las opciones y pulsa **Descargar PNG**.

| Modo | Opciones | Contenido aceptado |
|------|----------|--------------------|
| Código QR | Tamaño (128–1024 px), corrección de errores (L/M/Q/H) | Cualquier texto o URL (UTF-8) |
| Código de barras | Formato, alto de barras (30–300 px), mostrar texto | Depende del formato (ver abajo) |

### Formatos de código de barras

| Formato | Contenido | Ejemplo |
|---------|-----------|---------|
| CODE128 | Cualquier texto ASCII | `ABC-123 hola` |
| CODE39 | `A–Z`, `0–9`, espacio y `- . $ / + %` | `HELLO-39` |
| EAN-13 | 12 o 13 dígitos | `590123412345` |
| EAN-8 | 7 u 8 dígitos | `9638507` |
| UPC-A | 11 o 12 dígitos | `12345678901` |
| ITF-14 | 13 o 14 dígitos | `1234567890123` |

En EAN, UPC e ITF-14 el último dígito es el de control. Si lo omites, se calcula automáticamente; si lo incluyes y es incorrecto, el código se marca como no válido.

## Estructura del proyecto

```
test-app/
├── index.html               # Interfaz: pestañas, formulario y vista previa
├── app.js                   # Interfaz: eventos, dibujo en el canvas y descarga
├── lib.js                   # Funciones puras (sin DOM), compartidas con los tests
├── style.css                # Estilos
├── package.json             # Script `npm test`
├── test/
│   └── lib.test.js          # Tests unitarios de lib.js
├── vendor/
│   ├── qrcode.js            # qrcode-generator v1.4.4 (MIT)
│   └── JsBarcode.all.min.js # JsBarcode v3.11.6 (MIT)
└── docs/
    └── DOCUMENTACION.md     # Este documento
```

## Cómo funciona

Todo se dibuja en un único `<canvas id="output">`. Cualquier cambio en el formulario llama a `render()`:

```
input / cambio de pestaña
        │
        ▼
     render() ── texto vacío ──▶ muestra el placeholder
        │
        ├── modo "qr"      ──▶ drawQr(text)      ── qrcode-generator → píxeles en el canvas
        └── modo "barcode" ──▶ drawBarcode(text) ── JsBarcode → canvas
        │
        ▼
  showResult(ok, error) ── muestra el canvas o el error y activa o desactiva la descarga
```

Funciones principales de `app.js`:

- **`drawQr(text)`**: genera la matriz QR (con la versión elegida automáticamente) y pinta cada módulo con un número entero de píxeles, centrado y con un margen de al menos 4 módulos. Devuelve un mensaje de error si el texto no cabe en un QR o si, con el tamaño elegido, cada módulo mediría menos de 2 px.
- **`drawBarcode(text)`**: valida antes el contenido de CODE128 (solo ASCII) y CODE39 (sin minúsculas), porque JsBarcode los acepta pero cambia los datos. Después dibuja con `JsBarcode` en un canvas temporal, usa la opción `valid` para detectar contenido no válido, rechaza códigos de más de 4096 px de ancho y solo entonces copia el resultado al canvas visible.
- **`setMode(mode)`**: cambia de pestaña, muestra u oculta las opciones de cada modo y vuelve a renderizar.
- **Descarga**: convierte el canvas a PNG con `canvas.toBlob()`. El archivo se llama `qr.png` o `codigo-barras-<formato>.png`.

## Tareas habituales

### Añadir un formato de código de barras

JsBarcode ya incluye más formatos (por ejemplo `EAN5`, `MSI` o `pharmacode`). Para exponer uno:

1. En `index.html`, añade una opción en `<select id="format">`:
   ```html
   <option value="MSI">MSI</option>
   ```
2. En `app.js`, añade su descripción en `FORMAT_HINTS`:
   ```js
   MSI: 'Solo dígitos.',
   ```
3. Si quieres que aparezca en la documentación, añádelo a la tabla de formatos de este documento y al README.

### Actualizar una librería

Descarga la nueva versión desde npm y reemplaza el archivo correspondiente en `vendor/`:

```bash
npm pack jsbarcode@<versión>
```

```bash
tar xzf jsbarcode-<versión>.tgz
```

```bash
cp package/dist/JsBarcode.all.min.js vendor/
```

Actualiza la versión indicada en el README y en este documento.

## Tests unitarios

`lib.js` reúne la lógica que no depende del navegador: `clampInt` (lectura de los campos numéricos), `qrLayout` (tamaño y posición de los módulos del QR) y `barcodeTextAllowed` (comprobaciones previas a JsBarcode). Funciona como script en el navegador (`window.CodeLib`) y como módulo en Node.

Los tests están en `test/` y usan el runner nativo de Node (`node:test`), sin dependencias:

```bash
npm test
```

Si añades lógica que no necesite el DOM, ponla en `lib.js` y añade su test en `test/`.

## Pruebas manuales

Los tests no cubren el dibujo en el canvas ni la interfaz. Antes de fusionar un cambio, comprueba al menos:

- [ ] Un QR con caracteres especiales (`https://ejemplo.com/ñandú`) se lee con la cámara del móvil.
- [ ] CODE128, EAN-13 y CODE39 con los ejemplos de la tabla se leen correctamente.
- [ ] Un contenido no válido (por ejemplo `abc` en EAN-13) muestra el error y desactiva la descarga.
- [ ] Al cambiar de pestaña se regenera el código con el texto actual.
- [ ] El PNG descargado se abre y se lee.
- [ ] La consola del navegador no muestra errores.

## Limitaciones conocidas

- Solo exporta en PNG (no hay SVG).
- Los colores son fijos: negro sobre blanco.
- La capacidad del QR depende del nivel de corrección (con H cabe menos texto que con L) y del tamaño: los textos largos necesitan un tamaño mayor.
- Los códigos de barras no pueden superar los 4096 px de ancho (unos 180 caracteres en CODE128).
- El contenido se codifica tal cual, incluidos los espacios al principio y al final.
