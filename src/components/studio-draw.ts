import {
  BALL_R,
  CHAIR_H,
  CHAIR_W,
  DESK_H,
  DESK_W,
  GOAL_H,
  GOAL_W,
  GROUND,
  LAMP_H,
  LAMP_W,
  MASCOT_W,
  SCENE_H,
  chairX,
  deskX,
  goalX,
  lampX,
} from "@/components/studio-layout";

export type DrawLetter = { ch: string; rot: number };

export type DrawFrame = {
  w: number;
  ballX: number;
  ballY: number;
  ballSpin: number;
  mascotX: number;
  facing: 1 | -1;
  walkPhase: number;
  idlePhase: number;
  turnT: number;
  bob: number;
  hop: number;
  lift: number;
  kicking: boolean;
  lampOn: boolean;
  activity: string;
  sit: boolean;
  producing: boolean;
  typing: boolean;
  bending: boolean;
  letters: DrawLetter[];
  light: boolean;
  reduced: boolean;
  trickCol: number;
};

let plaid: CanvasPattern | null = null;
let denim: CanvasPattern | null = null;
let grain: CanvasPattern | null | undefined;

function ensurePatterns(ctx: CanvasRenderingContext2D) {
  if (plaid && denim && grain) return;
  plaid = makePlaid(ctx);
  denim = makeDenim(ctx);
  grain = makeGrain(ctx);
}

function makePlaid(ctx: CanvasRenderingContext2D) {
  const c = document.createElement("canvas");
  c.width = 12;
  c.height = 12;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#d9a441";
  g.fillRect(0, 0, 12, 12);
  g.fillStyle = "#b07a28";
  g.fillRect(0, 0, 12, 2);
  g.fillRect(0, 6, 12, 2);
  g.fillStyle = "#8a5a1c";
  g.fillRect(0, 0, 2, 12);
  g.fillRect(6, 0, 2, 12);
  g.fillStyle = "#e8c56a";
  g.fillRect(3, 0, 1, 12);
  return ctx.createPattern(c, "repeat");
}

function makeDenim(ctx: CanvasRenderingContext2D) {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 8;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#3a5c8f";
  g.fillRect(0, 0, 8, 8);
  g.fillStyle = "#2f4d7a";
  g.fillRect(0, 0, 8, 1);
  g.fillRect(4, 4, 8, 1);
  g.fillStyle = "#4a6ea3";
  g.fillRect(2, 2, 1, 1);
  g.fillRect(6, 6, 1, 1);
  return ctx.createPattern(c, "repeat");
}

function makeGrain(ctx: CanvasRenderingContext2D) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  if (!g) return null;
  const img = g.createImageData(64, 64);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 80 + Math.random() * 40;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  return ctx.createPattern(c, "repeat");
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function limb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number,
  color: string | CanvasPattern,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function shadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  a: number,
) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStudio(ctx: CanvasRenderingContext2D, s: DrawFrame) {
  ensurePatterns(ctx);
  const w = s.w;
  const h = SCENE_H;
  const gy = h - GROUND;
  ctx.clearRect(0, 0, w, h);
  drawStage(ctx, w, h, gy, s);
  drawLampGlow(ctx, gy, s);
  drawGoal(ctx, w, gy, s);
  drawDesk(ctx, gy, s);
  drawChair(ctx, gy, s);
  drawCharacter(ctx, gy, s);
  drawBall(ctx, gy, s);
  drawLamp(ctx, gy, s);
  if (grain) {
    ctx.save();
    ctx.globalAlpha = s.light ? 0.07 : 0.12;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function drawStage(ctx: CanvasRenderingContext2D, w: number, h: number, gy: number, s: DrawFrame) {
  const bg = s.light ? ctx.createLinearGradient(0, 0, 0, h) : ctx.createLinearGradient(0, 0, 0, h);
  if (s.light) {
    bg.addColorStop(0, "#f4f1ea");
    bg.addColorStop(0.55, "#ebe6dc");
    bg.addColorStop(1, "#d9d2c6");
  } else {
    bg.addColorStop(0, "#0c0c10");
    bg.addColorStop(0.5, "#101014");
    bg.addColorStop(1, "#16151a");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const floor = ctx.createLinearGradient(0, gy - 8, 0, h);
  if (s.light) {
    floor.addColorStop(0, "#cfc8bb");
    floor.addColorStop(1, "#b7b0a3");
  } else {
    floor.addColorStop(0, "#1a191e");
    floor.addColorStop(1, "#121116");
  }
  ctx.fillStyle = floor;
  ctx.fillRect(0, gy, w, h - gy);

  ctx.fillStyle = s.light ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.45)";
  ctx.fillRect(0, gy, w, 1.2);

  const vig = ctx.createRadialGradient(w * 0.45, gy - 40, 40, w * 0.5, gy, w * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, s.light ? "rgba(40,30,20,0.12)" : "rgba(0,0,0,0.55)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawLampGlow(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  if (!s.lampOn) return;
  const lx = lampX() + 50;
  const ly = gy - LAMP_H + 28;
  ctx.save();
  const cone = ctx.createRadialGradient(lx, ly, 4, lx, ly + 90, 130);
  cone.addColorStop(0, "rgba(255, 214, 140, 0.42)");
  cone.addColorStop(0.45, "rgba(255, 180, 90, 0.14)");
  cone.addColorStop(1, "rgba(255, 160, 60, 0)");
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(lx - 10, ly);
  ctx.lineTo(lx + 10, ly);
  ctx.lineTo(lx + 78, gy);
  ctx.lineTo(lx - 36, gy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLamp(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  const x = lampX();
  const y = gy;
  ctx.save();
  shadow(ctx, x + 16, y - 2, 18, 5, s.light ? 0.1 : 0.28);
  const marble = ctx.createRadialGradient(x + 10, y - 10, 2, x + 16, y - 6, 18);
  marble.addColorStop(0, "#ece8e2");
  marble.addColorStop(0.55, "#cfc8be");
  marble.addColorStop(1, "#9e968c");
  ctx.fillStyle = marble;
  ctx.beginPath();
  ctx.ellipse(x + 16, y - 5, 16, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#c9cdd4";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 8);
  ctx.lineTo(x + 16, y - LAMP_H + 36);
  ctx.quadraticCurveTo(x + 18, y - LAMP_H + 8, x + 46, y - LAMP_H + 22);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 15, y - 8);
  ctx.lineTo(x + 15, y - LAMP_H + 36);
  ctx.stroke();

  ctx.fillStyle = "#161618";
  ctx.beginPath();
  ctx.ellipse(x + 50, y - LAMP_H + 26, 14, 7, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a2a2e";
  ctx.beginPath();
  ctx.ellipse(x + 48, y - LAMP_H + 24, 10, 4.5, -0.55, 0, Math.PI * 2);
  ctx.fill();
  if (s.lampOn) {
    ctx.fillStyle = "rgba(255, 224, 170, 0.9)";
    ctx.beginPath();
    ctx.ellipse(x + 52, y - LAMP_H + 30, 8, 3.6, -0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDesk(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  const x = deskX();
  const y = gy;
  const topY = y - DESK_H + 18;
  ctx.save();
  shadow(ctx, x + DESK_W / 2, y - 2, DESK_W * 0.4, 6, s.light ? 0.1 : 0.3);

  ctx.fillStyle = "#1c1c1f";
  rr(ctx, x + 18, topY + 8, 4, DESK_H - 26, 1);
  ctx.fill();
  rr(ctx, x + DESK_W - 22, topY + 8, 4, DESK_H - 26, 1);
  ctx.fill();
  ctx.fillStyle = "#2a2a2e";
  rr(ctx, x + 16, y - 8, DESK_W - 32, 3, 1);
  ctx.fill();

  const top = ctx.createLinearGradient(x, topY, x, topY + 10);
  top.addColorStop(0, "#f3f1ec");
  top.addColorStop(0.45, "#e4e0d8");
  top.addColorStop(1, "#c9c4bb");
  ctx.fillStyle = top;
  rr(ctx, x, topY, DESK_W, 10, 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 4, topY + 1);
  ctx.lineTo(x + DESK_W - 4, topY + 1);
  ctx.stroke();
  ctx.fillStyle = "#a8a49c";
  rr(ctx, x, topY + 9, DESK_W, 2, 0.5);
  ctx.fill();

  drawSpeakers(ctx, x + 6, topY, s);
  drawMacStudio(ctx, x + 24, topY);
  drawStudioDisplay(ctx, x + 48, topY, s);
  drawSpeakers(ctx, x + 142, topY, s);
  drawKeyboard(ctx, x + 90, topY);
  drawTrackpad(ctx, x + 154, topY);
  drawPad(ctx, x + 198, topY, s);
  ctx.restore();
}

function drawStudioDisplay(ctx: CanvasRenderingContext2D, x: number, topY: number, s: DrawFrame) {
  const screenW = 96;
  const screenH = 62;
  const chin = 2;
  const neckH = 20;
  ctx.save();
  ctx.fillStyle = "#d4d7dc";
  rr(ctx, x + screenW / 2 - 20, topY - 3, 40, 3, 1.4);
  ctx.fill();
  const stem = ctx.createLinearGradient(
    x + screenW / 2 - 5,
    topY - neckH,
    x + screenW / 2 + 5,
    topY,
  );
  stem.addColorStop(0, "#f2f3f5");
  stem.addColorStop(0.45, "#c5c9d0");
  stem.addColorStop(1, "#8e939c");
  ctx.fillStyle = stem;
  rr(ctx, x + screenW / 2 - 3.5, topY - neckH, 7, neckH - 2, 1.4);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  rr(ctx, x + screenW / 2 - 3, topY - neckH, 2, neckH - 3, 1);
  ctx.fill();

  const frameY = topY - screenH - chin - neckH;
  const alu = ctx.createLinearGradient(x - 3, frameY, x + screenW + 3, frameY + screenH);
  alu.addColorStop(0, "#f4f5f7");
  alu.addColorStop(0.4, "#d5d8de");
  alu.addColorStop(1, "#aeb3bb");
  ctx.fillStyle = alu;
  rr(ctx, x - 3, frameY, screenW + 6, screenH + chin + 5, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#0b0c10";
  rr(ctx, x, frameY + 3, screenW, screenH, 3);
  ctx.fill();

  ctx.fillStyle = "#1a1b20";
  ctx.beginPath();
  ctx.ellipse(x + screenW / 2, frameY + 6.5, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a4e58";
  ctx.beginPath();
  ctx.arc(x + screenW / 2, frameY + 6.5, 0.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  rr(ctx, x + 2.5, frameY + 9, screenW - 5, screenH - 10, 2);
  ctx.clip();
  if (s.producing) drawDaw(ctx, x, frameY + 3, screenW, screenH, s);
  else drawCode(ctx, x, frameY + 3, screenW, screenH, s);
  ctx.restore();

  const glass = ctx.createLinearGradient(x, frameY, x + screenW, frameY + screenH);
  glass.addColorStop(0, "rgba(255,255,255,0.12)");
  glass.addColorStop(0.4, "rgba(255,255,255,0)");
  ctx.fillStyle = glass;
  rr(ctx, x, frameY + 3, screenW, screenH, 3);
  ctx.fill();
  ctx.restore();
}

function drawCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  s: DrawFrame,
) {
  const rows = [
    ["#7aa2f7", "func", "#c0caf5", " scan() {"],
    ["#9ece6a", "  lot", "#c0caf5", ".live()"],
    ["#bb9af7", "  if", "#c0caf5", " full {"],
    ["#7dcfff", "    trust", "#c0caf5", "()"],
    ["#c0caf5", "  }", "", ""],
    ["#f7768e", "  return", "#e0af68", " ok"],
  ];
  ctx.fillStyle = "#12131a";
  ctx.fillRect(x, y, w, h);
  ctx.font = "6px ui-monospace, SFMono-Regular, Menlo, monospace";
  rows.forEach((row, i) => {
    const flicker = s.typing && Math.floor(s.idlePhase * 8) % 7 === i ? 0.55 : 1;
    ctx.globalAlpha = flicker;
    ctx.fillStyle = row[0] ?? "#c0caf5";
    ctx.fillText(row[1] ?? "", x + 8, y + 18 + i * 8);
    ctx.fillStyle = row[2] || "#c0caf5";
    ctx.fillText(row[3] ?? "", x + 8 + ctx.measureText(row[1] ?? "").width, y + 18 + i * 8);
  });
  ctx.globalAlpha = 1;
  if (s.typing) {
    ctx.fillStyle = "#c0caf5";
    ctx.fillRect(x + 70, y + 18 + (Math.floor(s.idlePhase * 3) % 6) * 8, 3, 6);
  }
}

function drawDaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  s: DrawFrame,
) {
  ctx.fillStyle = "#141416";
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 8; i++) {
    const ht = 10 + ((Math.sin(s.idlePhase * 2 + i) + 1) / 2) * 28;
    ctx.fillStyle = i % 2 === 0 ? "#7aa2f7" : "#9ece6a";
    ctx.globalAlpha = 0.85;
    rr(ctx, x + 10 + i * 10, y + 48 - ht, 7, ht, 1);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#3a3a40";
  rr(ctx, x + 8, y + 52, w - 16, 6, 2);
  ctx.fill();
  ctx.fillStyle = "#e0af68";
  rr(ctx, x + 8, y + 52, 28 + Math.sin(s.idlePhase) * 8, 6, 2);
  ctx.fill();
}

function drawMacStudio(ctx: CanvasRenderingContext2D, x: number, topY: number) {
  const w = 34;
  const h = 14;
  ctx.save();
  const body = ctx.createLinearGradient(x, topY - h, x, topY);
  body.addColorStop(0, "#f0f1f3");
  body.addColorStop(0.35, "#d8dbe0");
  body.addColorStop(1, "#b0b4bb");
  ctx.fillStyle = body;
  rr(ctx, x, topY - h, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = "#2c2c30";
  ctx.beginPath();
  ctx.arc(x + 7, topY - h / 2, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  rr(ctx, x + w - 10, topY - 4, 7, 2, 0.6);
  ctx.fill();
  ctx.restore();
}

function drawKeyboard(ctx: CanvasRenderingContext2D, x: number, topY: number) {
  ctx.fillStyle = "#d8dbe0";
  rr(ctx, x, topY - 5, 60, 5, 1.4);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.fillStyle = "#1c1c1e";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 11; c++) {
      rr(ctx, x + 2.4 + c * 5, topY - 4.2 + r * 1.15, 4.1, 0.85, 0.25);
      ctx.fill();
    }
  }
}

function drawTrackpad(ctx: CanvasRenderingContext2D, x: number, topY: number) {
  ctx.fillStyle = "#d8dade";
  rr(ctx, x, topY - 8, 22, 8, 1.5);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
}

function drawSpeakers(ctx: CanvasRenderingContext2D, x: number, topY: number, s: DrawFrame) {
  ctx.save();
  ctx.fillStyle = "#1a1a1c";
  rr(ctx, x, topY - 28, 16, 22, 2);
  ctx.fill();
  ctx.fillStyle = "#0e0e10";
  ctx.beginPath();
  ctx.arc(x + 8, topY - 19, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 8, topY - 11, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (s.producing) {
    ctx.fillStyle = `rgba(80,180,255,${0.25 + Math.sin(s.idlePhase * 3) * 0.15})`;
    ctx.beginPath();
    ctx.arc(x + 8, topY - 19, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPad(ctx: CanvasRenderingContext2D, x: number, topY: number, s: DrawFrame) {
  ctx.fillStyle = "#141416";
  rr(ctx, x, topY - 18, 28, 16, 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const c = i % 4;
    const r = Math.floor(i / 4);
    const on = s.producing && Math.floor(s.idlePhase * 4 + i) % 5 === 0;
    ctx.fillStyle = on ? "#7aa2f7" : "#2a2a30";
    rr(ctx, x + 3 + c * 6, topY - 15 + r * 6, 5, 5, 1);
    ctx.fill();
  }
}

function drawChair(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  const x = chairX();
  const y = gy;
  const cx = x + CHAIR_W / 2;
  ctx.save();
  shadow(ctx, cx, y - 2, 18, 5, s.light ? 0.1 : 0.26);
  ctx.strokeStyle = "#c5c9d0";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 16, y - 3);
  ctx.lineTo(cx + 16, y - 3);
  ctx.moveTo(cx, y - 3);
  ctx.lineTo(cx - 12, y - 1);
  ctx.moveTo(cx, y - 3);
  ctx.lineTo(cx + 12, y - 1);
  ctx.stroke();
  ctx.fillStyle = "#b8bcc4";
  ctx.beginPath();
  ctx.arc(cx - 16, y - 2, 2.2, 0, Math.PI * 2);
  ctx.arc(cx + 16, y - 2, 2.2, 0, Math.PI * 2);
  ctx.arc(cx - 11, y - 1, 2.2, 0, Math.PI * 2);
  ctx.arc(cx + 11, y - 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d5d8de";
  rr(ctx, cx - 2.2, y - 30, 4.4, 27, 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a1d";
  rr(ctx, x + 7, y - 40, CHAIR_W - 14, 12, 5);
  ctx.fill();
  ctx.fillStyle = "#222226";
  rr(ctx, x + CHAIR_W - 18, y - CHAIR_H + 6, 11, 46, 5);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + CHAIR_W - 16, y - CHAIR_H + 12 + i * 6);
    ctx.lineTo(x + CHAIR_W - 9, y - CHAIR_H + 12 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoal(ctx: CanvasRenderingContext2D, w: number, gy: number, s: DrawFrame) {
  const x = goalX(w);
  const y = gy;
  ctx.save();
  shadow(ctx, x + GOAL_W * 0.45, y - 2, 48, 6, s.light ? 0.1 : 0.28);
  const alu = ctx.createLinearGradient(x, y - GOAL_H, x + 16, y);
  alu.addColorStop(0, "#e8eaee");
  alu.addColorStop(0.4, "#b8bcc4");
  alu.addColorStop(1, "#8e939c");
  ctx.strokeStyle = alu;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + 18, y - GOAL_H + 8);
  ctx.lineTo(x + GOAL_W - 22, y - GOAL_H + 8);
  ctx.lineTo(x + GOAL_W - 8, y);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 18, y - GOAL_H + 8);
  ctx.lineTo(x + 34, y - GOAL_H + 22);
  ctx.lineTo(x + GOAL_W - 36, y - GOAL_H + 22);
  ctx.lineTo(x + GOAL_W - 22, y - GOAL_H + 8);
  ctx.stroke();

  ctx.strokeStyle = s.light ? "rgba(255,255,255,0.7)" : "rgba(230,230,235,0.55)";
  ctx.lineWidth = 0.7;
  const nx = 8;
  const ny = 6;
  for (let i = 0; i <= nx; i++) {
    const t = i / nx;
    ctx.beginPath();
    ctx.moveTo(x + 22 + t * (GOAL_W - 52), y - GOAL_H + 10);
    ctx.lineTo(x + 14 + t * (GOAL_W - 28), y - 4);
    ctx.stroke();
  }
  for (let j = 0; j <= ny; j++) {
    const t = j / ny;
    ctx.beginPath();
    ctx.moveTo(x + 16, y - GOAL_H + 12 + t * (GOAL_H - 18));
    ctx.quadraticCurveTo(
      x + GOAL_W / 2,
      y - GOAL_H + 18 + t * (GOAL_H - 16),
      x + GOAL_W - 18,
      y - GOAL_H + 12 + t * (GOAL_H - 18),
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawBall(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  const x = s.ballX;
  const y = gy - (s.ballY - GROUND);
  const r = BALL_R;
  const lift = Math.max(0, s.ballY - (GROUND + BALL_R));
  ctx.save();
  shadow(
    ctx,
    x,
    gy - 2,
    r * (0.85 - lift / 120),
    4,
    (s.light ? 0.12 : 0.32) * (1 - Math.min(0.7, lift / 80)),
  );
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  const skin = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 2, x, y, r);
  skin.addColorStop(0, "#f7f4ee");
  skin.addColorStop(0.55, "#e4ddd2");
  skin.addColorStop(1, "#b7aea0");
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate((s.ballSpin * Math.PI) / 180);
  ctx.fillStyle = "#1a1a1c";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    pent(ctx, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.22);
  }
  pent(ctx, 0, 0, r * 0.2);
  ctx.strokeStyle = "rgba(30,30,32,0.35)";
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i) * r, Math.sin(i) * r);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(90,70,50,0.18)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, r * 0.15, 4, 2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.2)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.28, y - r * 0.32, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function pent(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawCharacter(ctx: CanvasRenderingContext2D, gy: number, s: DrawFrame) {
  const cx = s.mascotX + MASCOT_W / 2;
  const groundY = gy - s.lift - s.hop - (s.sit ? 0 : s.bob * 0.35);
  const phase = ((s.walkPhase % 1) + 1) % 1;
  const moving = !s.sit && !s.reduced && Math.abs(s.bob) > 0.18 && !s.bending && !s.kicking;
  const sw = Math.sin(phase * Math.PI * 2);
  const idle = Math.sin(s.idlePhase);

  let hipY = 80;
  let lThigh = moving ? sw * 24 : idle * 4;
  let rThigh = moving ? -sw * 24 : -idle * 4;
  let lShinB = moving ? 14 + Math.max(0, -sw) * 26 : 10;
  let rShinB = moving ? 14 + Math.max(0, sw) * 26 : 10;
  let lArm = moving ? -sw * 22 : -16;
  let rArm = moving ? sw * 22 : 16;
  let lFore = moving ? 8 : 8;
  let rFore = moving ? 8 : 8;
  if (s.sit) {
    hipY = 44;
    lThigh = 88;
    rThigh = 92;
    lShinB = -82;
    rShinB = -78;
    lArm = 78;
    rArm = 70;
    lFore = -8;
    rFore = -4;
  } else if (s.bending) {
    hipY = 62;
    lThigh = 38;
    rThigh = 22;
    lShinB = 18;
    rShinB = 12;
    lArm = 40;
    rArm = 8;
    lFore = 20;
    rFore = 50;
  } else if (s.kicking) {
    lThigh = 12;
    rThigh = -48;
    lShinB = 10;
    rShinB = 22;
    rArm = -10;
    lArm = 28;
    lFore = 20;
    rFore = 16;
  }

  ctx.save();
  shadow(ctx, cx, gy - 2, 16, 5, s.light ? 0.12 : 0.3);
  ctx.translate(cx, groundY);
  ctx.scale(s.facing, 1);
  const squash = s.turnT > 0 ? 0.88 + 0.12 * (Math.abs(s.turnT - 9) / 9) : 1;
  ctx.scale(squash, 1);

  const skin = "#c9956a";
  const skinD = "#a8744a";
  const hip = { x: 0, y: -hipY };
  const lHip = { x: -7, y: hip.y + 3 };
  const rHip = { x: 7, y: hip.y + 3 };
  const lKnee = joint(lHip, 36, lThigh);
  const rKnee = joint(rHip, 36, rThigh);
  const lAnk = joint(lKnee, 34, lThigh + lShinB);
  const rAnk = joint(rKnee, 34, rThigh + rShinB);

  const jeans = denim ?? "#3a5c8f";
  limb(ctx, lHip.x, lHip.y, lKnee.x, lKnee.y, 8, jeans);
  limb(ctx, rHip.x, rHip.y, rKnee.x, rKnee.y, 8, jeans);
  limb(ctx, lKnee.x, lKnee.y, lAnk.x, lAnk.y, 6.2, jeans);
  limb(ctx, rKnee.x, rKnee.y, rAnk.x, rAnk.y, 6.2, jeans);
  drawShoe(ctx, lAnk, s.facing);
  drawShoe(ctx, rAnk, s.facing);

  const torsoTop = { x: 0, y: hip.y - 44 };
  ctx.fillStyle = plaid ?? "#d9a441";
  rr(ctx, -15, torsoTop.y + 8, 30, 38, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,50,16,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, torsoTop.y + 10);
  ctx.lineTo(-4, hip.y - 4);
  ctx.moveTo(4, torsoTop.y + 10);
  ctx.lineTo(4, hip.y - 4);
  ctx.stroke();

  ctx.fillStyle = denim ?? "#3a5c8f";
  rr(ctx, -14, hip.y - 16, 28, 26, 6);
  ctx.fill();
  rr(ctx, -12, torsoTop.y + 12, 24, 26, 6);
  ctx.fill();
  ctx.strokeStyle = "#c9b48a";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, torsoTop.y + 14);
  ctx.lineTo(-11, hip.y - 8);
  ctx.moveTo(9, torsoTop.y + 14);
  ctx.lineTo(11, hip.y - 8);
  ctx.stroke();
  ctx.save();
  ctx.scale(s.facing, 1);
  ctx.fillStyle = "#d9c9a0";
  ctx.font = "bold 10px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("28", 0, torsoTop.y + 28);
  ctx.restore();

  ctx.fillStyle = skin;
  rr(ctx, -4.5, torsoTop.y - 2, 9, 12, 3);
  ctx.fill();

  const lSh = { x: -14, y: torsoTop.y + 12 };
  const rSh = { x: 14, y: torsoTop.y + 12 };
  const lElb = joint(lSh, 22, lArm);
  const rElb = joint(rSh, 22, rArm);
  const lHnd = joint(lElb, 20, lArm + lFore);
  const rHnd = joint(rElb, 20, rArm + rFore);

  const shirt = plaid ?? "#d9a441";
  limb(ctx, lSh.x, lSh.y, lElb.x, lElb.y, 5.2, shirt);
  limb(ctx, rSh.x, rSh.y, rElb.x, rElb.y, 5.2, shirt);
  limb(ctx, lElb.x, lElb.y, lHnd.x, lHnd.y, 4, skin);
  limb(ctx, rElb.x, rElb.y, rHnd.x, rHnd.y, 4, skin);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(lHnd.x, lHnd.y, 4.2, 0, Math.PI * 2);
  ctx.arc(rHnd.x, rHnd.y, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#c43c32";
  ctx.beginPath();
  ctx.moveTo(-9, torsoTop.y + 8);
  ctx.lineTo(9, torsoTop.y + 9);
  ctx.lineTo(5, torsoTop.y + 20);
  ctx.lineTo(-6, torsoTop.y + 19);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, torsoTop.y + 9);
  ctx.lineTo(13, torsoTop.y + 3);
  ctx.lineTo(8, torsoTop.y + 16);
  ctx.fill();

  drawHead(ctx, 0, torsoTop.y + 2, skin, skinD, idle);
  ctx.restore();
}

function joint(o: { x: number; y: number }, len: number, fromDown: number) {
  const a = (fromDown * Math.PI) / 180;
  return { x: o.x + Math.sin(a) * len, y: o.y + Math.cos(a) * len };
}

function drawShoe(ctx: CanvasRenderingContext2D, ank: { x: number; y: number }, facing: number) {
  ctx.save();
  ctx.translate(ank.x, ank.y + 2);
  ctx.fillStyle = "#f3eee6";
  rr(ctx, -6, -4, 18, 8, 3);
  ctx.fill();
  ctx.fillStyle = "#c9a06a";
  rr(ctx, -6, 2, 18, 3, 1);
  ctx.fill();
  ctx.strokeStyle = "#2a2a2e";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, -3);
  ctx.lineTo(8, -3);
  ctx.moveTo(2, -1);
  ctx.lineTo(8, -1);
  ctx.moveTo(2, 1);
  ctx.lineTo(8, 1);
  ctx.stroke();
  ctx.restore();
  void facing;
}

function drawHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  skin: string,
  skinD: string,
  idle: number,
) {
  ctx.save();
  ctx.translate(x, y - 18);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13.5, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skinD;
  ctx.beginPath();
  ctx.ellipse(-13, 2, 3.2, 4.2, 0.2, 0, Math.PI * 2);
  ctx.ellipse(13, 2, 3.2, 4.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(-13, 2, 2.6, 3.6, 0.2, 0, Math.PI * 2);
  ctx.ellipse(13, 2, 2.6, 3.6, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1a1210";
  ctx.beginPath();
  ctx.ellipse(0, -8.5, 13, 8.4, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, -8);
  ctx.quadraticCurveTo(-12.5, -2.2, -11.2, 3.5);
  ctx.quadraticCurveTo(-10, -1, -9.4, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(13, -8);
  ctx.quadraticCurveTo(12.5, -2.2, 11.2, 3.5);
  ctx.quadraticCurveTo(10, -1, 9.4, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4efe8";
  ctx.beginPath();
  ctx.ellipse(-4.4, 1.2, 2.0, 2.1, 0, 0, Math.PI * 2);
  ctx.ellipse(4.4, 1.2, 2.0, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a2e1c";
  ctx.beginPath();
  ctx.arc(-4.4, 1.35, 0.95, 0, Math.PI * 2);
  ctx.arc(4.4, 1.35, 0.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1210";
  ctx.beginPath();
  ctx.arc(-4.4, 1.4, 0.45, 0, Math.PI * 2);
  ctx.arc(4.4, 1.4, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-4.05, 1.0, 0.32, 0, Math.PI * 2);
  ctx.arc(4.75, 1.0, 0.32, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1c1410";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-7.2, -1.6);
  ctx.quadraticCurveTo(-5.2, -2.8 - idle * 0.25, -2.6, -1.5);
  ctx.moveTo(7.2, -1.6);
  ctx.quadraticCurveTo(5.2, -2.8 - idle * 0.25, 2.6, -1.5);
  ctx.stroke();

  ctx.fillStyle = skinD;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(2.2, 7.2);
  ctx.lineTo(-1.6, 7.2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#2a1c16";
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4.2, 8.4);
  ctx.quadraticCurveTo(0, 10.2, 4.2, 8.4);
  ctx.stroke();
  ctx.fillStyle = "#3a2418";
  ctx.beginPath();
  ctx.ellipse(0, 11.4, 2.4, 1.1, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}
