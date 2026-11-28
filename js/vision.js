let modelPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('CDN nicht erreichbar: ' + src));
    document.head.appendChild(s);
  });
}

export async function classifyDish(imgEl) {
  if (!window.tf) {
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js');
  }
  if (!window.mobilenet) {
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js');
  }
  if (!modelPromise) {
    modelPromise = window.mobilenet.load({ version: 2, alpha: 1.0 });
  }
  const model = await modelPromise;
  return model.classify(imgEl, 5);
}
