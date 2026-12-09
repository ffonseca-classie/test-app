# test-app

App web sencilla para generar códigos QR y códigos de barras en el navegador.

## Uso

Abre `index.html` en el navegador (no requiere servidor ni instalación), o sirve la carpeta:

```bash
python3 -m http.server 8000
```

y visita http://localhost:8000.

## Funcionalidades

- Genera el código en tiempo real a partir de un texto o URL (UTF-8).
- QR: tamaño configurable (128–1024 px) y nivel de corrección de errores (L, M, Q, H).
- Códigos de barras en los formatos CODE128, CODE39, EAN-13, EAN-8, UPC-A e ITF-14, con validación del contenido según el formato.
- Alto de barras configurable y opción de mostrar el texto debajo.
- Descarga en PNG.

## Tests

Requieren Node.js 18 o superior y no tienen dependencias:

```bash
npm test
```

## Documentación

Ver [docs/DOCUMENTACION.md](docs/DOCUMENTACION.md) para el detalle de formatos, cómo funciona el código y cómo añadir formatos nuevos.

## Dependencias

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) v1.4.4 (MIT), incluida en `vendor/`.
- [JsBarcode](https://github.com/lindell/JsBarcode) v3.11.6 (MIT), incluida en `vendor/`.
