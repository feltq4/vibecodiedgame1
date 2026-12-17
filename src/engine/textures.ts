import * as THREE from 'three';

export interface ProceduralTextures {
  grassTexture: THREE.CanvasTexture;
  cliffTexture: THREE.CanvasTexture;
  waterTexture: THREE.CanvasTexture;
  shadowTexture: THREE.CanvasTexture;
  woodTexture: THREE.CanvasTexture;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Stylized painted grass texture
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 256;
  grassCanvas.height = 256;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#ffffff';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 3 + Math.random() * 10;
    gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)';
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  const grassTexture = new THREE.CanvasTexture(grassCanvas);
  grassTexture.colorSpace = THREE.SRGBColorSpace;
  grassTexture.wrapS = THREE.RepeatWrapping;
  grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(3, 3);
  grassTexture.anisotropy = maxAnisotropy;

  // 2. Layered cliff rock texture
  const cliffCanvas = document.createElement('canvas');
  cliffCanvas.width = 256;
  cliffCanvas.height = 256;
  const cCtx = cliffCanvas.getContext('2d')!;
  cCtx.fillStyle = '#e5e0d8';
  cCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    cCtx.fillStyle = y % 48 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
    cCtx.fillRect(0, y, 256, 12);
  }
  for (let i = 0; i < 160; i++) {
    cCtx.fillStyle = 'rgba(0,0,0,0.05)';
    cCtx.fillRect(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 20, 4);
  }
  const cliffTexture = new THREE.CanvasTexture(cliffCanvas);
  cliffTexture.colorSpace = THREE.SRGBColorSpace;
  cliffTexture.wrapS = THREE.RepeatWrapping;
  cliffTexture.wrapT = THREE.RepeatWrapping;
  cliffTexture.anisotropy = maxAnisotropy;

  // 3. Flowing waterfall streak texture
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 128;
  waterCanvas.height = 256;
  const wCtx = waterCanvas.getContext('2d')!;
  const wGrad = wCtx.createLinearGradient(0, 0, 128, 0);
  wGrad.addColorStop(0, '#38bdf8');
  wGrad.addColorStop(0.5, '#7dd3fc');
  wGrad.addColorStop(1, '#38bdf8');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 128, 256);
  wCtx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 36; i++) {
    const x = Math.random() * 116;
    const y = Math.random() * 220;
    wCtx.fillRect(x, y, 4 + Math.random() * 5, 22 + Math.random() * 36);
  }
  const waterTexture = new THREE.CanvasTexture(waterCanvas);
  waterTexture.colorSpace = THREE.SRGBColorSpace;
  waterTexture.wrapS = THREE.RepeatWrapping;
  waterTexture.wrapT = THREE.RepeatWrapping;
  waterTexture.anisotropy = maxAnisotropy;

  // 4. Soft radial contact shadow decal texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const rad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  rad.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  rad.addColorStop(0.6, 'rgba(15, 23, 42, 0.22)');
  rad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  sCtx.fillStyle = rad;
  sCtx.fillRect(0, 0, 128, 128);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  shadowTexture.colorSpace = THREE.SRGBColorSpace;

  // 5. Stylized plank grain
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 128;
  woodCanvas.height = 128;
  const wdCtx = woodCanvas.getContext('2d')!;
  wdCtx.fillStyle = '#ffffff';
  wdCtx.fillRect(0, 0, 128, 128);
  wdCtx.fillStyle = 'rgba(80, 40, 10, 0.14)';
  for (let y = 0; y < 128; y += 16) {
    wdCtx.fillRect(0, y, 128, 2);
  }
  const woodTexture = new THREE.CanvasTexture(woodCanvas);
  woodTexture.colorSpace = THREE.SRGBColorSpace;
  woodTexture.wrapS = THREE.RepeatWrapping;
  woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.anisotropy = maxAnisotropy;

  return { grassTexture, cliffTexture, waterTexture, shadowTexture, woodTexture };
}
