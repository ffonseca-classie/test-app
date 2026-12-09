// Funciones puras de la app, sin acceso al DOM. En el navegador quedan en
// `window.CodeLib`; en Node se importan con require('./lib.js') para los tests.
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.CodeLib = lib;
})(this, function () {
  const QR_QUIET_ZONE = 4; // margen estándar del QR, en módulos
  const QR_MIN_CELL = 2; // px; con módulos más pequeños el QR deja de leerse bien

  // Convierte el valor de un campo en un entero dentro de [min, max];
  // vacío o no numérico → def.
  function clampInt(value, min, max, def) {
    const n = parseInt(value, 10);
    return Number.isNaN(n) ? def : Math.min(max, Math.max(min, n));
  }

  // Calcula cómo dibujar un QR de `modules` módulos en un canvas de `size` px:
  // cada módulo mide un número entero de píxeles y el código queda centrado.
  // Devuelve null si los módulos medirían menos de QR_MIN_CELL px.
  function qrLayout(size, modules) {
    const cell = Math.floor(size / (modules + QR_QUIET_ZONE * 2));
    if (cell < QR_MIN_CELL) return null;
    return { cell, offset: Math.floor((size - cell * modules) / 2) };
  }

  // Comprobaciones previas a JsBarcode: en CODE128 acepta letras como «É» o «Ñ»
  // (las usa como códigos de control internos) y en CODE39 pasa las minúsculas
  // a mayúsculas; en ambos casos el código no contendría lo que se escribió.
  function barcodeTextAllowed(format, text) {
    if (format === 'CODE128') return /^[\x00-\x7F]+$/.test(text);
    if (format === 'CODE39') return !/[a-z]/.test(text);
    return true;
  }

  return { QR_QUIET_ZONE, QR_MIN_CELL, clampInt, qrLayout, barcodeTextAllowed };
});
