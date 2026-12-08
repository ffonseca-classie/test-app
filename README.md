# test-app

App web sencilla para generar códigos QR en el navegador.

## Uso

Abre `index.html` en el navegador (no requiere servidor ni instalación), o sirve la carpeta:

```bash
python3 -m http.server 8000
```

y visita http://localhost:8000.

## Funcionalidades

- Genera el QR en tiempo real a partir de un texto o URL (UTF-8).
- Tamaño configurable (128–1024 px).
- Nivel de corrección de errores (L, M, Q, H).
- Descarga en PNG.

## Dependencias

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) v1.4.4 (MIT), incluida en `vendor/`.
