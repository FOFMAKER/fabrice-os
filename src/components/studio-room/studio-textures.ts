import * as THREE from "three";

function canvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(c);
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function carpetTexture(): THREE.CanvasTexture {
  const tex = canvasTex(512, 512, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        const n =
          (Math.sin(x * 0.37) + Math.sin(y * 0.29) + Math.sin((x + y) * 0.11)) * 4 +
          (Math.random() - 0.5) * 18;
        d[i] = 122 + n;
        d[i + 1] = 120 + n;
        d[i + 2] = 114 + n;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = "#9a9894";
    for (let i = 0; i < 80; i += 1) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function slatTexture(): THREE.CanvasTexture {
  return canvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1a1614";
    ctx.fillRect(0, 0, w, h);
    const slatW = 18;
    for (let x = 0; x < w; x += slatW) {
      const shade = 22 + ((x / slatW) % 3) * 6;
      ctx.fillStyle = `rgb(${shade + 8},${shade},${shade - 4})`;
      ctx.fillRect(x, 0, slatW - 4, h);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(x + slatW - 4, 0, 4, h);
    }
  });
}

export function fabricTexture(): THREE.CanvasTexture {
  const tex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#9c9a96";
    ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 16;
      img.data[i] = 156 + n;
      img.data[i + 1] = 154 + n;
      img.data[i + 2] = 150 + n;
    }
    ctx.putImageData(img, 0, 0);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function grooveTexture(): THREE.CanvasTexture {
  return canvasTex(1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const maxR = w / 2 - 4;
    ctx.fillStyle = "#1c1c1e";
    ctx.fillRect(0, 0, w, h);
    for (let r = 18; r < maxR; r += 7) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 14 < 7 ? "#141416" : "#262628";
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = "#151516";
    ctx.fill();
  });
}

type ScreenApi = {
  texture: THREE.CanvasTexture;
  draw: (t: number, active: boolean) => void;
};

export function displayScreen(): ScreenApi {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext("2d");
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const draw = (t: number, active: boolean) => {
    if (!ctx) return;
    ctx.fillStyle = "#0c0e12";
    ctx.fillRect(0, 0, 768, 480);
    ctx.fillStyle = "#14181f";
    ctx.fillRect(0, 0, 768, 36);
    ctx.fillStyle = active ? "#8fd4f0" : "#5a6a78";
    ctx.font = "600 18px ui-monospace, monospace";
    ctx.fillText("STUDIO 01  ·  session live", 20, 24);

    const lanes = 8;
    for (let i = 0; i < lanes; i += 1) {
      const y = 58 + i * 48;
      ctx.fillStyle = "#181c24";
      ctx.fillRect(16, y, 736, 40);
      ctx.fillStyle = "#2a3140";
      ctx.fillRect(24, y + 16, 120, 8);
      const level = active
        ? 0.35 + Math.abs(Math.sin(t * 1.8 + i * 0.7)) * 0.6
        : 0.12 + (i % 3) * 0.04;
      const col = active ? `hsl(${186 + i * 8} 70% 62%)` : "#3d4a58";
      ctx.fillStyle = col;
      ctx.fillRect(160, y + 12, 580 * level, 16);
    }

    ctx.strokeStyle = active ? "rgba(143,212,240,0.35)" : "rgba(90,110,128,0.25)";
    ctx.beginPath();
    for (let x = 0; x < 768; x += 4) {
      const y =
        430 +
        Math.sin(x * 0.04 + t * (active ? 3.2 : 0.6)) * (active ? 18 : 6) +
        Math.sin(x * 0.11 + t) * (active ? 8 : 2);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    texture.needsUpdate = true;
  };

  draw(0, false);
  return { texture, draw };
}
