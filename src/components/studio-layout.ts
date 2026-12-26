export const SIGNATURE = "built by fabrice";
export const DESIGN_W = 1000;
export const SCENE_H = 420;
export const GROUND = 56;
export const PAD = 22;
export const MASCOT_W = 50;
export const MASCOT_H = 178;
export const BALL_R = 18;
export const BALL_HOLD = 16;
export const DESK_W = 236;
export const DESK_H = 94;
export const CHAIR_W = 46;
export const CHAIR_H = 88;
export const LAMP_W = 42;
export const LAMP_H = 162;
export const LAMP_HIT_W = 56;
export const GOAL_W = 152;
export const GOAL_H = 108;
export const LETTER_W = 8.4;
export const CRUISE = 1.42;
export const ACCEL = 0.055;

let colLeftX = PAD;

export function setColLeftX(x: number) {
  colLeftX = x;
}

export function getColLeftX() {
  return colLeftX;
}

export function compactScene(w: number) {
  return w < 640;
}

export function lampX() {
  return colLeftX;
}

export function deskX() {
  return lampX() + 48;
}

export function chairX() {
  return deskX() + 136;
}

export function sitDeskX() {
  return chairX() - 6;
}

export function goalX(w: number) {
  return Math.max(deskX() + DESK_W + 160, w - GOAL_W - PAD);
}

export function sceneLeft() {
  return lampX();
}

export function sceneRight(w: number) {
  return goalX(w) + GOAL_W;
}

export function pitchLeft() {
  return deskX() + DESK_W + 28;
}

export function pitchRight(w: number) {
  return goalX(w) - 18;
}

export function lettersInScene(_w: number) {
  return false;
}

export function letterStart(w: number) {
  const span = SIGNATURE.length * LETTER_W;
  return (w - span) / 2;
}

export function playLeft(w: number) {
  if (lettersInScene(w)) return letterStart(w) + SIGNATURE.length * LETTER_W + 12;
  return pitchLeft();
}

export function playRight(w: number) {
  return goalX(w) - 8;
}

export function pitchHome(w: number) {
  const left = playLeft(w);
  const right = playRight(w) - MASCOT_W;
  return clamp((left + right) / 2, left, right);
}

export function ballMaxX(w: number) {
  return goalX(w) + GOAL_W * 0.55;
}

export function ballMinX() {
  return sceneLeft() + BALL_R;
}

export function clamp(n: number, min: number, max: number) {
  if (max < min) return min;
  return Math.min(max, Math.max(min, n));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function easeInOut(t: number) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

export function parabola(u: number, h: number) {
  const t = clamp(u, 0, 1);
  return h * 4 * t * (1 - t);
}

export function easeOutCubic(t: number) {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) ** 3;
}
