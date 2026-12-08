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

let mode = 'qr';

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
    return 'El texto es demasiado largo para un código QR.';
  }

  const size = Math.min(1024, Math.max(128, Number(sizeEl.value) || 256));
  const modules = qr.getModuleCount();
  const quiet = 4; // margen estándar en módulos
  const cell = size / (modules + quiet * 2);

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#000';
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (qr.isDark(r, c)) {
        const x = Math.round((c + quiet) * cell);
        const y = Math.round((r + quiet) * cell);
        const w = Math.round((c + quiet + 1) * cell) - x;
        const h = Math.round((r + quiet + 1) * cell) - y;
        ctx.fillRect(x, y, w, h);
      }
    }
  }
  return null;
}

function drawBarcode(text) {
  const format = formatEl.value;
  let valid = true;
  try {
    JsBarcode(canvas, text, {
      format,
      width: 2,
      height: Math.min(300, Math.max(30, Number(heightEl.value) || 100)),
      displayValue: showTextEl.checked,
      margin: 10,
      background: '#ffffff',
      lineColor: '#000000',
      valid: (v) => { valid = v; },
    });
  } catch (e) {
    valid = false;
  }
  return valid ? null : `El contenido no es válido para ${formatEl.selectedOptions[0].text}. ${FORMAT_HINTS[format]}`;
}

function render() {
  const text = textEl.value.trim();
  formatHint.textContent = FORMAT_HINTS[formatEl.value];

  if (!text) {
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
    t.setAttribute('aria-selected', String(active));
  });
  qrOptions.hidden = mode !== 'qr';
  barcodeOptions.hidden = mode !== 'barcode';
  textEl.placeholder = mode === 'qr' ? 'https://ejemplo.com' : '123456789012';
  render();
}

downloadBtn.addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = mode === 'qr' ? 'qr.png' : `codigo-barras-${formatEl.value.toLowerCase()}.png`;
  a.click();
});

tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
[textEl, sizeEl, eclEl, formatEl, heightEl, showTextEl].forEach((el) =>
  el.addEventListener('input', render)
);
render();
