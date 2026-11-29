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

async function createClassifier() {
  try {
    if (!window.transformers) {
      await loadScript('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js');
    }
    const { pipeline, env } = window.transformers;
    env.allowLocalModels = false;
    env.backends.onnx.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/';
    const clf = await pipeline('image-classification', 'juan1211/pratos-convnext-tiny-food101', { quantized: true });
    return async (img) => {
      const out = await clf(img, { topk: 5 });
      return out.map((r) => ({ label: r.label, score: r.score }));
    };
  } catch (e) {
    console.warn('Food-101-Modell nicht ladbar, Fallback auf MobileNet:', e);
  }
  if (!window.tf) {
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js');
  }
  if (!window.mobilenet) {
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js');
  }
  const model = await window.mobilenet.load({ version: 2, alpha: 1.0 });
  return async (img) => (await model.classify(img, 5)).map((p) => ({ label: p.className, score: p.probability }));
}

function getClassifier() {
  if (!classifyFnPromise) classifyFnPromise = createClassifier();
  return classifyFnPromise;
}

export function preloadClassifier() {
  getClassifier().catch(() => {});
}

function gridCrops(imgEl, n) {
  const w = imgEl.naturalWidth || imgEl.width;
  const h = imgEl.naturalHeight || imgEl.height;
  if (!w || !h) return [];
  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  const cw = w / n;
  const ch = h / n;
  const crops = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      ctx.drawImage(imgEl, x * cw, y * ch, cw, ch, 0, 0, 224, 224);
      crops.push(canvas.toDataURL('image/jpeg', 0.8));
    }
  }
  return crops;
}

// Analysiert das Foto als Ganzes (Gewicht 1.5) plus 3x3 Ausschnitte (Gewicht 1).
export async function analyzeDish(imgEl, onProgress) {
  const classify = await getClassifier();
  const results = [];
  const full = await classify(imgEl);
  results.push({ weight: 1.5, preds: full });
  onProgress?.(1, 10);
  const crops = gridCrops(imgEl, 3);
  for (let i = 0; i < crops.length; i++) {
    const preds = await classify(crops[i]);
    results.push({ weight: 1, preds });
    onProgress?.(i + 2, 1 + crops.length);
  }
  return results;
}
