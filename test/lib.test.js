// Tests unitarios de lib.js. Ejecutar con: npm test  (o: node --test)
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const {
  QR_QUIET_ZONE,
  QR_MIN_CELL,
  clampInt,
  qrLayout,
  barcodeTextAllowed,
} = require('../lib.js');
const qrcode = require(path.join(__dirname, '..', 'vendor', 'qrcode.js'));

test('clampInt: devuelve el entero si está dentro del rango', () => {
  assert.equal(clampInt('200', 128, 1024, 256), 200);
});

test('clampInt: ajusta al mínimo y al máximo', () => {
  assert.equal(clampInt('5', 30, 300, 100), 30);
  assert.equal(clampInt('0', 30, 300, 100), 30); // 0 no se trata como vacío
  assert.equal(clampInt('2000', 128, 1024, 256), 1024);
});

test('clampInt: usa el valor por defecto si el campo está vacío o no es un número', () => {
  assert.equal(clampInt('', 128, 1024, 256), 256);
  assert.equal(clampInt('abc', 128, 1024, 256), 256);
});

test('clampInt: trunca los decimales', () => {
  assert.equal(clampInt('200.7', 128, 1024, 256), 200);
});

test('qrLayout: módulos enteros, centrados y con margen suficiente', () => {
  for (const size of [128, 256, 300, 512, 1024]) {
    for (const modules of [21, 25, 41, 57]) {
      const layout = qrLayout(size, modules);
      if (!layout) continue;
      const { cell, offset } = layout;
      assert.ok(Number.isInteger(cell) && cell >= QR_MIN_CELL, `cell=${cell}`);
      assert.ok(Number.isInteger(offset), `offset=${offset}`);
      assert.ok(offset >= QR_QUIET_ZONE * cell, `margen insuficiente en ${size}px/${modules}`);
      assert.ok(offset + cell * modules <= size, `el QR se sale del canvas en ${size}px/${modules}`);
    }
  }
});

test('qrLayout: devuelve null cuando los módulos medirían menos de 2 px', () => {
  // 128 px y 61 módulos (versión 11) → 128 / 69 ≈ 1,85 px por módulo
  assert.equal(qrLayout(128, 61), null);
  assert.deepEqual(qrLayout(160, 61), { cell: 2, offset: 19 });
});

test('qrLayout: un QR real de 2900 caracteres no cabe en 128 px pero sí en 1024 px', () => {
  const qr = qrcode(0, 'L');
  qr.addData('A'.repeat(2900), 'Byte');
  qr.make();
  const modules = qr.getModuleCount();
  assert.equal(modules, 177); // versión 40, la máxima

  assert.equal(qrLayout(128, modules), null);
  assert.ok(qrLayout(1024, modules));
});

test('barcodeTextAllowed: CODE128 solo acepta ASCII', () => {
  assert.equal(barcodeTextAllowed('CODE128', 'ABC-123 hola'), true);
  assert.equal(barcodeTextAllowed('CODE128', 'CAFÉ'), false);
  assert.equal(barcodeTextAllowed('CODE128', 'Ñandú'), false);
});

test('barcodeTextAllowed: CODE39 rechaza minúsculas', () => {
  assert.equal(barcodeTextAllowed('CODE39', 'HELLO-39'), true);
  assert.equal(barcodeTextAllowed('CODE39', 'hello-39'), false);
});

test('barcodeTextAllowed: el resto de formatos lo valida JsBarcode', () => {
  assert.equal(barcodeTextAllowed('EAN13', 'abc'), true);
});
