let controls = null;

export async function startScanner(videoEl, onCode) {
  stopScanner();
  const mod = await import('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm');
  const reader = new mod.BrowserMultiFormatReader();
  controls = await reader.decodeFromVideoDevice(undefined, videoEl, (result) => {
    if (result) onCode(result.getText());
  });
  return controls;
}

export function stopScanner() {
  try {
    if (controls && typeof controls.stop === 'function') controls.stop();
  } catch (e) { /* ignorieren */ }
  controls = null;
  const v = document.getElementById('scanVideo');
  if (v) v.srcObject = null;
}
