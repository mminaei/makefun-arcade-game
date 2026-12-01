// Painted art assets (FLUX-generated, shipped as JPEGs under game/assets/).
// Preloads both images once; render.js asks for an image only when it has
// actually loaded, and falls back to flat colour while it has not, or if
// the load fails, so the game never waits on art to start.
function loadAsset(src) {
  const image = new Image();
  const asset = { image, ready: false, settled: null };
  asset.settled = new Promise((resolve) => {
    image.onload = () => { asset.ready = true; resolve(); };
    image.onerror = () => { resolve(); };
  });
  image.src = src;
  return asset;
}

const seaBackdrop = loadAsset('assets/sea-backdrop.jpg');
const titleArt = loadAsset('assets/title-art.jpg');

// Resolves when every asset has either loaded or failed, so screenshot
// mode can wait for the painted backdrop instead of racing it.
export function artSettled() {
  return Promise.all([seaBackdrop.settled, titleArt.settled]);
}

export function seaBackdropImage() { return seaBackdrop.ready ? seaBackdrop.image : null; }
export function titleArtImage() { return titleArt.ready ? titleArt.image : null; }
