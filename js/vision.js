const XFORMERS = 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js';
const WASM_PATHS = 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/';
const TFJS = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js';
const MOBILENET = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js';

const FOOD_MODEL = 'juan1211/pratos-convnext-tiny-food101';

let classifyFnPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('CDN nicht erreichbar: ' + src));
    document.head.appendChild(s);
  });
}

async function tryFoodModel(onStatus) {
  if (!window.transformers) {
    onStatus?.('Lade KI-Bibliothek (transformers.js)…');
    await loadScript(XFORMERS);
  }
  const { pipeline, env } = window.transformers;
  env.allowLocalModels = false;
  env.backends.onnx.wasm.wasmPaths = WASM_PATHS;
  onStatus?.('Lade Food-Modell (ca. 34 MB, nur beim ersten Mal)…');
  const clf = await pipeline('image-classification', FOOD_MODEL, {
    quantized: true,
    progress_callback: (p) => {
      if (p && (p.status === 'progress' || p.status === 'downloading') && typeof p.progress === 'number') {
        onStatus?.(`Modell-Download… ${Math.round(p.progress)} %`);
      }
    },
  });
  return async (img) => {
    const out = await clf(img, { topk: 5 });
    return out.map((r) => ({ label: r.label, score: r.score }));
  };
}

async function tryMobileNet(onStatus) {
  onStatus?.('Fallback: lade MobileNet…');
  if (!window.tf) await loadScript(TFJS);
  if (!window.mobilenet) await loadScript(MOBILENET);
  const model = await window.mobilenet.load({ version: 2, alpha: 1.0 });
  return async (img) => {
    let input = img;
    if (typeof input === 'string') {
      // tf.browser.fromPixels() akzeptiert keine Strings -> in Image umwandeln
      input = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = input;
      });
    }
    return (await model.classify(input, 5)).map((p) => ({ label: p.className, score: p.probability }));
  };
}

async function createClassifier(onStatus) {
  const stages = [tryFoodModel, tryMobileNet];
  const errors = [];
  for (const stage of stages) {
    for (let i = 0; i < 2; i++) {
      try {
        return await stage(onStatus);
      } catch (e) {
        errors.push(String((e && e.message) || e));
        console.warn('KI-Modell Ladeversuch fehlgeschlagen:', e);
        if (i === 0) onStatus?.('Fehler beim Laden – versuche erneut…');
      }
    }
  }
  throw new Error(errors.join(' | '));
}

function getClassifier(onStatus) {
  if (!classifyFnPromise) {
    classifyFnPromise = createClassifier(onStatus).catch((e) => {
      classifyFnPromise = null;
      throw e;
    });
  }
  return classifyFnPromise;
}

export function preloadClassifier(onStatus) {
  getClassifier(onStatus).catch(() => {});
}

export function resetClassifier() {
  classifyFnPromise = null;
}

function downscale(imgEl, max = 1024) {
  const w = imgEl.naturalWidth || imgEl.width;
  const h = imgEl.naturalHeight || imgEl.height;
  if (!w || !h) throw new Error('Bild hat keine gültige Größe (0×0) – bitte Foto erneut aufnehmen.');
  const s = Math.min(1, max / Math.max(w, h));
  if (s === 1) return imgEl;
  const c = document.createElement('canvas');
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  c.getContext('2d').drawImage(imgEl, 0, 0, c.width, c.height);
  return c;
}

function gridCrops(imgEl, n) {
  const w = imgEl.naturalWidth || imgEl.width;
  const h = imgEl.naturalHeight || imgEl.height;
  if (!w || !h) return [];
  const cw = w / n;
  const ch = h / n;
  const crops = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // jedes Crop als eigenes Canvas (String/dataURL wuerde tfjs.fromPixels ablehnen)
      const c = document.createElement('canvas');
      c.width = 224;
      c.height = 224;
      c.getContext('2d').drawImage(imgEl, x * cw, y * ch, cw, ch, 0, 0, 224, 224);
      crops.push(c);
    }
  }
  return crops;
}

// Analysiert das Foto als Ganzes (Gewicht 1.5) plus 3x3 Ausschnitte (Gewicht 1).
export async function analyzeDish(imgEl, onProgress, onStatus) {
  const classify = await getClassifier(onStatus);
  const src = downscale(imgEl);
  const results = [];
  onStatus?.('Analysiere Vollbild…');
  const full = await classify(src);
  results.push({ weight: 1.5, preds: full });
  onProgress?.(1, 10);
  const crops = gridCrops(src, 3);
  for (let i = 0; i < crops.length; i++) {
    const preds = await classify(crops[i]);
    results.push({ weight: 1, preds });
    onProgress?.(i + 2, 1 + crops.length);
  }
  return results;
}
