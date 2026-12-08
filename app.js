// Generador de códigos: QR (qrcode-generator) y códigos de barras (JsBarcode),
// dibujados en un <canvas>.
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

const $ = (id) => document.getElementById(id);
const textEl = $('text');
const sizeEl = $('size');
const eclEl = $('ecl');
const formatEl = $('format');
const heightEl = $('height');
const showTextEl = $('show-text');
const formatHint = $('format-hint');
const qrOptions = $('qr-options');
const barcodeOptions = $('barcode-options');
const canvas = $('output');
const placeholder = $('placeholder');
const errorEl = $('error');
const downloadBtn = $('download');
const tabs = document.querySelectorAll('.tab');

const FORMAT_HINTS = {
  CODE128: 'Admite cualquier texto ASCII (letras, números y símbolos).',
  CODE39: 'Mayúsculas A–Z, dígitos 0–9 y los símbolos - . $ / + % y espacio.',
  EAN13: '12 o 13 dígitos (el último es el dígito de control).',
  EAN8: '7 u 8 dígitos (el último es el dígito de control).',
  UPC: '11 o 12 dígitos (el último es el dígito de control).',
  ITF14: '13 o 14 dígitos (el último es el dígito de control).',
};

const MAX_BARCODE_WIDTH = 4096; // px; por encima, los navegadores no pueden dibujar el canvas

let mode = 'qr';

// Lee un campo numérico como entero dentro de [min, max]; vacío o no numérico → def.
function readNumber(el, min, max, def) {
  const n = parseInt(el.value, 10);
  return Number.isNaN(n) ? def : Math.min(max, Math.max(min, n));
}

function showResult(ok, message) {
  canvas.hidden = !ok;
  placeholder.hidden = ok || Boolean(message);
  errorEl.hidden = !message;
  errorEl.textContent = message || '';
  downloadBtn.disabled = !ok;
}

function drawQr(text) {
  let qr;
  try {
    qr = qrcode(0, eclEl.value); // 0 = versión automática según el contenido
    qr.addData(text, 'Byte');
    qr.make();
  } catch (e) {
    if (String(e).includes('code length overflow')) {
      return 'El texto es demasiado largo para un código QR.';
    }
    console.error(e);
    return 'No se pudo generar el código QR.';
  }

  const size = readNumber(sizeEl, 128, 1024, 256);
  const modules = qr.getModuleCount();
  const quiet = 4; // margen estándar en módulos
  // Módulos de un número entero de píxeles: si no, quedan desiguales y el QR puede no leerse.
  const cell = Math.floor(size / (modules + quiet * 2));
  if (cell < 2) {
    return 'El texto es demasiado largo para este tamaño: aumenta el tamaño o acorta el texto.';
  }
  const offset = Math.floor((size - cell * modules) / 2);

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#000';
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }
  return null;
}

function drawBarcode(text) {
  const format = formatEl.value;
  const invalid = `El contenido no es válido para ${formatEl.selectedOptions[0].text}. ${FORMAT_HINTS[format]}`;
  // JsBarcode acepta en CODE128 letras como «É» o «Ñ» (las usa como códigos de control
  // internos) y en CODE39 pasa las minúsculas a mayúsculas: ambos cambian el contenido.
  if (format === 'CODE128' && !/^[\x00-\x7F]+$/.test(text)) return invalid;
  if (format === 'CODE39' && /[a-z]/.test(text)) return invalid;

  // Se dibuja en un canvas temporal: si pasa del tamaño máximo del navegador queda
  // inservible, y reutilizar el canvas visible haría salir en negro el siguiente código.
  const tmp = document.createElement('canvas');
  let valid = true;
  try {
    JsBarcode(tmp, text, {
      format,
      width: 2,
      height: readNumber(heightEl, 30, 300, 100),
      displayValue: showTextEl.checked,
      margin: 10,
      background: '#ffffff',
      lineColor: '#000000',
      valid: (v) => { valid = v; },
    });
  } catch (e) {
    // Con la opción `valid`, JsBarcode solo lanza errores que no son de contenido inválido.
    console.error(e);
    return 'El texto es demasiado largo para un código de barras.';
  }
  if (!valid) return invalid;
  if (tmp.width > MAX_BARCODE_WIDTH || tmp.toDataURL() === 'data:,') {
    return 'El texto es demasiado largo para un código de barras.';
  }
  canvas.width = tmp.width;
  canvas.height = tmp.height;
  canvas.getContext('2d').drawImage(tmp, 0, 0);
  return null;
}

function render() {
  const text = textEl.value; // se codifica tal cual, sin recortar espacios
  formatHint.textContent = FORMAT_HINTS[formatEl.value];

  if (!text.trim()) {
    showResult(false);
    return;
  }

  const error = mode === 'qr' ? drawQr(text) : drawBarcode(text);
  showResult(!error, error);
}

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((t) => {
    const active = t.dataset.mode === mode;
    t.classList.toggle('active', active);
    t.setAttribute('aria-pressed', String(active));
  });
  qrOptions.hidden = mode !== 'qr';
  barcodeOptions.hidden = mode !== 'barcode';
  textEl.placeholder = mode === 'qr' ? 'https://ejemplo.com' : '123456789012';
  render();
}

downloadBtn.addEventListener('click', () => {
  canvas.toBlob((blob) => {
    if (!blob) {
      showResult(false, 'No se pudo crear la imagen PNG.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'qr' ? 'qr.png' : `codigo-barras-${formatEl.value.toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
});

tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
[textEl, sizeEl, eclEl, formatEl, heightEl, showTextEl].forEach((el) =>
  el.addEventListener('input', render)
);
// Al salir del campo, muestra el valor que realmente se usa (entero y dentro del rango).
sizeEl.addEventListener('change', () => { sizeEl.value = readNumber(sizeEl, 128, 1024, 256); });
heightEl.addEventListener('change', () => { heightEl.value = readNumber(heightEl, 30, 300, 100); });
render();
