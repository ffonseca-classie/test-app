// Generador de QR: dibuja el código en un <canvas> usando qrcode-generator.
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

const $ = (id) => document.getElementById(id);
const textEl = $('text');
const sizeEl = $('size');
const eclEl = $('ecl');
const canvas = $('qr');
const placeholder = $('placeholder');
const errorEl = $('error');
const downloadBtn = $('download');

function render() {
  const text = textEl.value.trim();
  errorEl.hidden = true;

  if (!text) {
    canvas.hidden = true;
    placeholder.hidden = false;
    downloadBtn.disabled = true;
    return;
  }

  let qr;
  try {
    qr = qrcode(0, eclEl.value); // 0 = versión automática según el contenido
    qr.addData(text, 'Byte');
    qr.make();
  } catch (e) {
    canvas.hidden = true;
    placeholder.hidden = true;
    errorEl.textContent = 'El texto es demasiado largo para un código QR.';
    errorEl.hidden = false;
    downloadBtn.disabled = true;
    return;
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

  canvas.hidden = false;
  placeholder.hidden = true;
  downloadBtn.disabled = false;
}

downloadBtn.addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'qr.png';
  a.click();
});

[textEl, sizeEl, eclEl].forEach((el) => el.addEventListener('input', render));
render();
