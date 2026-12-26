import { useEffect, useRef, useState, type CSSProperties } from "react";

import { drawStudio, type DrawFrame } from "@/components/studio-draw";
import {
  ACCEL,
  BALL_HOLD,
  BALL_R,
  CRUISE,
  DESIGN_W,
  DESK_H,
  DESK_W,
  GOAL_H,
  GOAL_W,
  GROUND,
  LAMP_H,
  LAMP_HIT_W,
  LAMP_W,
  LETTER_W,
  MASCOT_H,
  MASCOT_W,
  PAD,
  SCENE_H,
  SIGNATURE,
  ballMaxX,
  ballMinX,
  clamp,
  deskX,
  easeInOut,
  easeOutCubic,
  goalX,
  lampX,
  lerp,
  letterStart,
  lettersInScene,
  parabola,
  pitchHome,
  pitchRight,
  playLeft,
  playRight,
  sceneLeft,
  sceneRight,
  setColLeftX,
  sitDeskX,
} from "@/components/studio-layout";
import { playTone, setStudioBeatMuted, startStudioBeat, stopStudioBeat } from "@/lib/play-tone";

type Letter = { ch: string; rot: number };
type Hint = "ball" | "desk" | "lamp" | "goal" | "mascot" | "soccer" | null;
type Activity = "idle" | "walk" | "desk" | "studio" | "soccer" | "fix";
type FixPass = "approach" | "sweep";
type TrickId = "dribble" | "juggle" | "rainbow" | "around";

const TRICK_ORDER: TrickId[] = ["dribble", "juggle", "rainbow", "dribble", "around"];
const TRICK_DUR: Record<TrickId, number> = {
  dribble: 200,
  juggle: 216,
  rainbow: 160,
  around: 150,
};

type Scene = {
  w: number;
  scale: number;
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  ballSpin: number;
  mascotX: number;
  facing: 1 | -1;
  walkVel: number;
  walkPhase: number;
  idlePhase: number;
  turnT: number;
  bob: number;
  letters: Letter[];
  hint: Hint;
  kicking: boolean;
  hop: number;
  hopVy: number;
  lampOn: boolean;
  coding: number;
  playing: number;
  speech: string;
  speechT: number;
  activity: Activity;
  pending: Activity;
  targetX: number | null;
  lookT: number;
  lifeT: number;
  lift: number;
  hoverMascot: boolean;
  fixIndex: number;
  fixHold: number;
  fixPlayed: boolean;
  lastFixIndex: number;
  fixPass: FixPass;
  letterGuard: number;
  trick: TrickId | null;
  trickT: number;
  trickDur: number;
  trickFromX: number;
  trickCol: number;
  pauseT: number;
  juggleN: number;
  trickI: number;
  queuedTrick: TrickId | null;
};

function knockedLetters(): Letter[] {
  return SIGNATURE.split("").map((ch, i) => ({
    ch,
    rot: ch === " " ? 0 : (i % 2 === 0 ? -1 : 1) * (86 + ((i * 11) % 14)),
  }));
}

function stillLetters(): Letter[] {
  return SIGNATURE.split("").map((ch) => ({ ch, rot: 0 }));
}

function bounce(s: Scene, v: number) {
  if (s.hopVy < v) s.hopVy = v;
}

function letterX(s: Scene, i: number) {
  return letterStart(s.w) + i * LETTER_W;
}

function lettersNeedFix(s: Scene) {
  return s.letters.some((l) => l.ch !== " " && Math.abs(l.rot) > 6);
}

function nextFixIndex(s: Scene, from: number) {
  let i = from;
  while (i < s.letters.length && (s.letters[i]!.ch === " " || Math.abs(s.letters[i]!.rot) <= 6)) {
    i += 1;
  }
  return i;
}

function letterEndX(s: Scene) {
  const last = letterX(s, s.letters.length - 1) + 12;
  return clamp(Math.min(last, pitchRight(s.w)), sceneLeft(), sceneRight(s.w) - MASCOT_W);
}

function letterStartX(s: Scene) {
  return clamp(letterX(s, 0) - MASCOT_W * 0.75, sceneLeft(), sceneRight(s.w) - MASCOT_W);
}

function footBallX(s: Scene) {
  return s.mascotX + MASCOT_W / 2 + s.facing * (MASCOT_W * 0.32 + BALL_HOLD);
}

function stopTrick(s: Scene) {
  s.trick = null;
  s.trickCol = -1;
  s.kicking = false;
  s.trickT = 0;
}

function parkBall(s: Scene) {
  s.ballVx = 0;
  s.ballVy = 0;
  s.ballX = clamp(footBallX(s), ballMinX(), ballMaxX(s.w));
  s.ballY = GROUND + BALL_R;
}

function sendTo(s: Scene, x: number, next: Activity) {
  stopTrick(s);
  s.targetX = clamp(x, sceneLeft(), sceneRight(s.w) - MASCOT_W);
  s.pending = next;
  s.activity = "walk";
  if (next !== "studio") stopStudioBeat();
  if (next !== "fix") {
    s.coding = 0;
    s.playing = 0;
  }
}

function beginFix(s: Scene, replay: boolean, reduced = false) {
  if (reduced) {
    s.letters = stillLetters();
    s.fixPlayed = true;
    return;
  }
  if ((s.activity === "fix" || s.pending === "fix") && !replay) return;
  if (replay || !lettersNeedFix(s)) s.letters = knockedLetters();
  stopTrick(s);
  s.fixIndex = 0;
  s.lastFixIndex = 0;
  s.fixHold = 0;
  s.fixPass = "approach";
  s.pending = "fix";
  s.activity = "walk";
  s.targetX = letterStartX(s);
  s.coding = 0;
  s.playing = 0;
  s.speech = "one sec.";
  s.speechT = 90;
  stopStudioBeat();
}

function dropZone(s: Scene): Activity {
  const mx = s.mascotX + MASCOT_W / 2;
  const deskL = deskX();
  const goalL = goalX(s.w);
  if (mx >= deskL - 10 && mx <= deskL + DESK_W + 24) return "desk";
  if (mx >= goalL - 10 && mx <= goalL + GOAL_W + 16) return "soccer";
  if (mx > playLeft(s.w) - 20 && mx < playRight(s.w) + 12) return "soccer";
  return "idle";
}

function startTrick(s: Scene, id: TrickId, muted: boolean) {
  const left = playLeft(s.w);
  const right = playRight(s.w) - MASCOT_W;
  s.mascotX = clamp(s.mascotX, left, right);
  if (id === "dribble") {
    const roomR = right - s.mascotX;
    const roomL = s.mascotX - left;
    if (s.facing === 1 && roomR < 36 && roomL > roomR) s.facing = -1;
    if (s.facing === -1 && roomL < 36 && roomR > roomL) s.facing = 1;
  }
  s.activity = "soccer";
  s.pending = "soccer";
  s.targetX = null;
  s.trick = id;
  s.trickT = 0;
  s.trickDur = TRICK_DUR[id];
  s.trickFromX = s.mascotX;
  s.pauseT = 0;
  s.queuedTrick = null;
  s.coding = 0;
  s.playing = 0;
  s.juggleN = 0;
  s.letterGuard = Math.max(s.letterGuard, 40);
  stopStudioBeat();
  if (id === "dribble") {
    s.speech = "on the ball.";
    s.speechT = 70;
  } else if (id === "rainbow") {
    s.speech = "rainbow.";
    s.speechT = 130;
  } else if (id === "around") {
    s.speech = "around.";
    s.speechT = 80;
  } else {
    s.speech = "";
  }
  playTone(muted, id === "juggle" ? 280 : 220, 0.04, "sine", 0.03);
}

function requestTrick(s: Scene, muted: boolean, prefer?: TrickId) {
  const id = prefer ?? TRICK_ORDER[s.trickI % TRICK_ORDER.length]!;
  if (prefer == null) s.trickI += 1;
  if (s.activity === "desk" || s.activity === "studio" || s.activity === "fix") {
    s.queuedTrick = id;
    sendTo(s, pitchHome(s.w), "soccer");
    return;
  }
  if (s.pending === "fix") return;
  startTrick(s, id, muted);
}

function settle(s: Scene, next: Activity, muted: boolean) {
  s.activity = next === "studio" ? "desk" : next;
  s.targetX = null;
  s.pending = s.activity;
  s.walkVel = 0;
  s.lifeT = 0;
  if (next === "desk" || next === "studio") {
    stopTrick(s);
    s.mascotX = sitDeskX();
    s.facing = -1;
    if (next === "studio") {
      s.activity = "studio";
      s.pending = "studio";
      s.playing = 80;
      s.speech = muted ? "unmute me." : "one more bar.";
      s.speechT = 140;
      startStudioBeat(muted);
    } else {
      s.coding = 80;
      s.speech = "building Park'r.";
      s.speechT = 140;
      stopStudioBeat();
      playTone(muted, 1400, 0.03, "square", 0.025);
    }
  } else if (next === "soccer") {
    stopStudioBeat();
    s.pauseT = 36;
    if (s.queuedTrick) {
      const id = s.queuedTrick;
      s.queuedTrick = null;
      startTrick(s, id, muted);
    }
  } else if (next === "fix") {
    s.activity = "fix";
  } else {
    stopStudioBeat();
  }
}

function finishTurn(s: Scene, dir: 1 | -1) {
  if (s.facing === dir && s.turnT <= 0) return true;
  if (s.facing !== dir && s.turnT <= 0) s.turnT = 18;
  s.turnT -= 1;
  if (s.turnT === 9) s.facing = dir;
  if (s.turnT <= 0) {
    s.turnT = 0;
    s.facing = dir;
    return true;
  }
  return false;
}

function walkPoseBob(phase: number) {
  const frames = [0.35, 2.1, 0.7, 0.2, 0.35, 2.1, 0.7, 0.2];
  const n = frames.length;
  const p = ((phase % 1) + 1) % 1;
  return frames[Math.floor(p * n) % n]!;
}

function moveToward(s: Scene, x: number, cruise = CRUISE) {
  const dist = x - s.mascotX;
  const dir: 1 | -1 = dist >= 0 ? 1 : -1;
  if (!finishTurn(s, dir)) {
    s.walkVel *= 0.72;
    s.bob *= 0.86;
    return false;
  }
  if (Math.abs(dist) < 0.7 && Math.abs(s.walkVel) < 0.26) {
    s.mascotX = x;
    s.walkVel = 0;
    s.bob *= 0.72;
    return true;
  }
  const abs = Math.abs(dist);
  const slow = abs < 52 ? easeOutCubic(abs / 52) : 1;
  const cap = Math.max(0.18, cruise * slow);
  const speedNow = Math.abs(s.walkVel);
  const easeIn = 0.42 + 0.58 * Math.min(1, speedNow / Math.max(0.2, cruise) + 0.18);
  s.walkVel += ACCEL * dir * easeIn;
  s.walkVel = clamp(s.walkVel, -cap, cap);
  s.mascotX += s.walkVel;
  const spd = Math.abs(s.walkVel) / Math.max(0.2, cruise);
  s.walkPhase += 0.029 * Math.max(0.28, spd);
  s.bob = walkPoseBob(s.walkPhase) * Math.min(1, spd);
  return false;
}

function rightPassedLetters(s: Scene, muted: boolean) {
  if (s.fixPass !== "sweep") return false;
  if (s.fixHold > 0) {
    s.fixHold -= 1;
    s.walkVel *= 0.55;
    return true;
  }
  const i = nextFixIndex(s, s.lastFixIndex);
  if (i >= s.letters.length) return false;
  const hand = s.mascotX + (s.facing === 1 ? MASCOT_W * 0.72 : MASCOT_W * 0.28);
  const lx = letterX(s, i);
  const reached = s.facing === 1 ? hand >= lx - 2 : hand <= lx + 2;
  if (!reached) return false;
  const cur = s.letters[i]!;
  s.letters[i] = { ...cur, rot: 0 };
  s.lastFixIndex = i + 1;
  s.fixIndex = i + 1;
  s.fixHold = 8;
  playTone(muted, 360 + i * 14, 0.03, "square", 0.018);
  if (nextFixIndex(s, s.lastFixIndex) >= s.letters.length) bounce(s, 3.5);
  return true;
}

function applyTrick(s: Scene, muted: boolean) {
  const id = s.trick;
  if (!id) return;
  s.trickT += 1;
  const t = s.trickT / s.trickDur;
  if (t >= 1) {
    parkBall(s);
    s.trick = null;
    s.trickCol = 21;
    s.kicking = false;
    s.pauseT = 70 + Math.floor(Math.random() * 40);
    s.hop = 0;
    s.walkVel = 0;
    if (s.juggleN > 0) {
      s.speech = `${s.juggleN}.`;
      s.speechT = 80;
    }
    return;
  }

  const cx = s.mascotX + MASCOT_W / 2;
  const floor = GROUND + BALL_R;
  const prevX = s.ballX;
  const prevY = s.ballY;

  if (id === "dribble") {
    const dest =
      s.facing === 1
        ? Math.min(s.trickFromX + 72, playRight(s.w) - MASCOT_W)
        : Math.max(s.trickFromX - 72, playLeft(s.w));
    s.mascotX = lerp(s.trickFromX, dest, easeInOut(t));
    s.walkVel = s.mascotX - s.trickFromX > 0 ? 0.8 : -0.8;
    s.walkPhase += 0.028;
    const n = 5;
    const u = t * n;
    const f = u - Math.floor(u);
    const lift = parabola(f, f < 0.5 ? 10 : 7);
    s.ballX = cx + s.facing * (BALL_HOLD + 2 * Math.sin(t * Math.PI * n));
    s.ballY = floor + lift;
    s.kicking = lift > 3;
    s.hop = 0;
    if (f < 0.08 && lift > 4) playTone(muted, 240, 0.025, "sine", 0.018);
  } else if (id === "juggle") {
    const hits = [38, 36, 40, 36, 54, 34];
    const seg = t * hits.length;
    const i = Math.min(hits.length - 1, Math.floor(seg));
    const f = seg - Math.floor(seg);
    const hit = hits[i]!;
    const last = i === hits.length - 1 && f > 0.72;
    s.ballX =
      cx + s.facing * (last ? lerp(BALL_HOLD + 1, BALL_HOLD, (f - 0.72) / 0.28) : BALL_HOLD + 1);
    s.ballY = last
      ? lerp(floor + parabola(0.72, hit), floor, (f - 0.72) / 0.28)
      : floor + parabola(f, hit);
    s.kicking = !last && (f < 0.18 || f > 0.82);
    s.hop = !last && f < 0.2 ? 2.2 : 0;
    s.walkVel = 0;
    if (f < 0.06 && s.juggleN === i) {
      s.juggleN = i + 1;
      s.speech = `${s.juggleN}.`;
      s.speechT = 40;
      playTone(muted, 300 + i * 24, 0.03, "sine", 0.022);
    }
  } else if (id === "rainbow") {
    if (t < 0.2) {
      const u = t / 0.2;
      s.ballX = cx + s.facing * lerp(BALL_HOLD, -(BALL_HOLD + 1), easeInOut(u));
      s.ballY = floor + parabola(u, 4);
      s.kicking = false;
      s.hop = 0;
    } else if (t < 0.78) {
      const u = (t - 0.2) / 0.58;
      s.kicking = u < 0.4;
      s.hop = u < 0.45 ? 8 : 0;
      s.ballX = cx + s.facing * lerp(-(BALL_HOLD + 1), BALL_HOLD + 4, easeInOut(u));
      s.ballY = floor + parabola(u, MASCOT_H + 16);
    } else {
      const u = (t - 0.78) / 0.22;
      s.kicking = false;
      s.hop = 0;
      s.ballX = cx + s.facing * lerp(BALL_HOLD + 2, BALL_HOLD, u);
      s.ballY = lerp(floor + 4, floor, easeInOut(u));
    }
    s.walkVel = 0;
  } else {
    if (t < 0.82) {
      const a = easeInOut(t / 0.82) * Math.PI * 2;
      s.kicking = true;
      s.hop = Math.sin(a) > 0.4 ? 2 : 0;
      s.ballX = cx + s.facing * ((MASCOT_W * 0.42 + BALL_R) * Math.cos(a));
      s.ballY = floor + 4 + 20 * Math.max(0, Math.sin(a));
    } else {
      const u = (t - 0.82) / 0.18;
      s.kicking = false;
      s.hop = 0;
      s.ballX = lerp(s.ballX, cx + s.facing * BALL_HOLD, u);
      s.ballY = lerp(s.ballY, floor, easeInOut(u));
    }
    s.walkVel = 0;
  }

  s.ballX = clamp(s.ballX, ballMinX(), ballMaxX(s.w));
  s.ballY = Math.max(floor, s.ballY);
  s.ballSpin += Math.hypot(s.ballX - prevX, s.ballY - prevY) * 7;

  const gx = goalX(s.w);
  if (s.ballX > gx + 18 && s.ballY < GROUND + GOAL_H - 10 && s.speechT <= 0) {
    s.speech = "goal.";
    s.speechT = 90;
    playTone(muted, 520, 0.08, "triangle", 0.04);
  }
}

function poseForReduced(s: Scene) {
  s.walkVel = 0;
  s.bob = 0;
  s.turnT = 0;
  s.hop = 0;
  s.hopVy = 0;
  stopTrick(s);
  s.activity = "soccer";
  s.pending = "soccer";
  s.targetX = null;
  s.mascotX = pitchHome(s.w);
  s.facing = 1;
  parkBall(s);
  s.letters = stillLetters();
}

function initialScene(light: boolean): Scene {
  return {
    w: DESIGN_W,
    scale: 1,
    ballX: 520,
    ballY: GROUND + BALL_R,
    ballVx: 0,
    ballVy: 0,
    ballSpin: 0,
    mascotX: sitDeskX(),
    facing: -1,
    walkVel: 0,
    walkPhase: 0,
    idlePhase: 0,
    turnT: 0,
    bob: 0,
    letters: stillLetters(),
    hint: null,
    kicking: false,
    hop: 0,
    hopVy: 0,
    lampOn: !light,
    coding: 80,
    playing: 0,
    speech: "building Park'r.",
    speechT: 140,
    activity: "desk",
    pending: "desk",
    targetX: null,
    lookT: 220,
    lifeT: 0,
    lift: 0,
    hoverMascot: false,
    fixIndex: 0,
    fixHold: 0,
    fixPlayed: false,
    lastFixIndex: 0,
    fixPass: "approach",
    letterGuard: 0,
    trick: null,
    trickT: 0,
    trickDur: 0,
    trickFromX: 0,
    trickCol: -1,
    pauseT: 0,
    juggleN: 0,
    trickI: 0,
    queuedTrick: null,
  };
}

function pickLine() {
  const mascot = ["make it obvious.", "one more touch.", "ship it.", "trust the scan."];
  return mascot[Math.floor(Math.random() * mascot.length)] ?? "ship it.";
}

function dwellFor(next: Activity) {
  if (next === "soccer") return 80;
  if (next === "desk") return 360 + Math.floor(Math.random() * 160);
  if (next === "studio") return 320 + Math.floor(Math.random() * 140);
  return 90;
}

function step(s: Scene, dragging: "ball" | "mascot" | null, muted: boolean, reduced = false) {
  const sitting = s.activity === "desk" || s.activity === "studio";
  const fixing = s.activity === "fix" || s.pending === "fix";

  if (s.speechT > 0) s.speechT -= 1;
  else s.speech = "";
  if (s.playing > 0) s.playing -= 1;
  if (s.coding > 0) s.coding -= 1;
  if (sitting) {
    s.hop = 0;
    s.hopVy = 0;
  } else if (!s.trick && (s.hop > 0 || s.hopVy !== 0)) {
    s.hop += s.hopVy;
    s.hopVy -= 0.4;
    if (s.hop <= 0) {
      s.hop = 0;
      s.hopVy = 0;
    }
  }
  s.idlePhase += reduced ? 0 : 0.04;

  if (s.activity === "desk") s.coding = Math.max(s.coding, 4);
  if (s.activity === "studio") s.playing = Math.max(s.playing, 4);

  if (reduced) {
    poseForReduced(s);
  } else if (dragging === "mascot") {
    s.walkPhase += 0.16;
  } else if (s.trick) {
    applyTrick(s, muted);
  } else if (s.targetX != null) {
    s.activity = "walk";
    const pushing = fixing ? rightPassedLetters(s, muted) : false;
    const arrived = moveToward(s, s.targetX, pushing ? 0.22 : fixing ? 1.05 : CRUISE);
    if (arrived) {
      if (s.pending === "fix") {
        if (s.fixPass === "approach") {
          s.fixPass = "sweep";
          s.targetX = letterEndX(s);
          bounce(s, 2.6);
        } else {
          s.letters = s.letters.map((l) => (l.ch === " " ? l : { ...l, rot: 0 }));
          s.speech = "there.";
          s.speechT = 100;
          s.fixPass = "approach";
          s.fixHold = 42;
          s.activity = "fix";
          s.pending = "soccer";
          s.targetX = null;
          s.walkVel = 0;
          s.letterGuard = 200;
          bounce(s, 3.6);
        }
      } else {
        settle(s, s.pending, muted);
      }
    }
  } else if (s.activity === "fix" && s.targetX == null) {
    s.walkVel *= 0.78;
    s.bob *= 0.85;
    if (s.fixHold > 0) s.fixHold -= 1;
    else sendTo(s, pitchHome(s.w), "soccer");
  } else if (s.activity === "soccer" && !reduced) {
    if (s.pauseT > 0) {
      s.pauseT -= 1;
      s.walkVel *= 0.8;
      s.bob *= 0.86;
      parkBall(s);
    } else {
      startTrick(s, TRICK_ORDER[s.trickI % TRICK_ORDER.length]!, muted);
      s.trickI += 1;
    }
  } else if (sitting) {
    s.lifeT += 1;
    s.walkVel = 0;
    s.bob = 0;
    if (s.activity === "desk" && s.lifeT % 42 === 0) playTone(muted, 1400, 0.02, "square", 0.012);
    if (s.activity === "desk" && s.lifeT % 520 === 0 && s.speechT <= 0) {
      s.speech = Math.random() < 0.55 ? "building Park'r." : pickLine();
      s.speechT = 130;
    }
    if (s.lifeT > dwellFor(s.activity) && s.targetX == null) {
      sendTo(s, pitchHome(s.w), "soccer");
    }
  } else {
    s.walkVel *= 0.84;
    s.bob *= 0.9;
    s.lookT -= 1;
    if (s.lookT <= 0) {
      finishTurn(s, s.facing === 1 ? -1 : 1);
      if (s.turnT <= 0) s.lookT = 220 + Math.floor(Math.random() * 240);
    }
  }

  if (!s.trick) s.kicking = false;

  if (dragging !== "ball" && !s.trick) {
    s.ballVy -= 0.42;
    s.ballX += s.ballVx;
    s.ballY += s.ballVy;
    s.ballVx *= 0.988;
    s.ballSpin += s.ballVx * 6;
    const floor = GROUND + BALL_R;
    if (s.ballY <= floor) {
      s.ballY = floor;
      if (s.ballVy < 0) s.ballVy *= -0.52;
      s.ballVx *= 0.9;
      if (Math.abs(s.ballVy) < 0.32) s.ballVy = 0;
    }
    if (s.ballX < ballMinX()) {
      s.ballX = ballMinX();
      s.ballVx *= -0.65;
    }
    if (s.ballX > ballMaxX(s.w)) {
      s.ballX = ballMaxX(s.w);
      s.ballVx *= -0.65;
    }
  }

  if (s.letterGuard > 0) s.letterGuard -= 1;
  if (!fixing && !reduced && s.letterGuard <= 0 && lettersInScene(s.w)) {
    const mx = s.mascotX + MASCOT_W / 2;
    const start = letterStart(s.w);
    s.letters = s.letters.map((l, i) => {
      if (l.ch === " " || Math.abs(l.rot) > 6) return l;
      const lx = start + i * LETTER_W;
      const hitBall =
        Math.abs(s.ballX - lx) < 10 && s.ballY < GROUND + BALL_R + 10 && Math.abs(s.ballVx) > 0.9;
      const hitMascot =
        !sitting && !s.trick && Math.abs(mx - lx) < 10 && Math.abs(s.walkVel) > 0.55;
      if (hitBall || hitMascot) {
        const dir = (hitBall ? s.ballX < lx : mx < lx) ? 1 : -1;
        return { ...l, rot: dir * (76 + Math.min(18, Math.abs(s.ballVx) * 4)) };
      }
      return l;
    });
  }
}

function SignatureRow({
  letters,
  onActivate,
  onHover,
  className,
  style,
  letterWidth,
}: {
  letters: Letter[];
  onActivate: () => void;
  onHover?: () => void;
  className?: string;
  style?: CSSProperties;
  letterWidth?: number;
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label="built by fabrice. Activate to straighten the letters."
      className={className}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onActivate();
      }}
      onPointerEnter={() => onHover?.()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
    >
      {letters.map((l, i) => (
        <span
          key={`${l.ch}-${i}`}
          className="inline-block"
          style={{
            width: letterWidth,
            transformOrigin: "center bottom",
            transform: `rotate(${l.rot}deg)`,
            transition: "transform 280ms cubic-bezier(0.2, 0.9, 0.32, 1)",
          }}
        >
          {l.ch === " " ? "\u00A0" : l.ch}
        </span>
      ))}
    </span>
  );
}

function HintChip({ text, x, y, show }: { text: string; x: number; y: number; show: boolean }) {
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-full border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] whitespace-nowrap text-muted-ink lowercase"
      style={{
        left: x,
        bottom: y,
        opacity: show ? 1 : 0,
        transform: "translateX(-50%)",
        transition: "opacity 180ms",
      }}
    >
      {text}
    </div>
  );
}

export function SoccerPlayground({
  muted,
  light,
  onTheme,
  captionClock,
}: {
  muted: boolean;
  light: boolean;
  onTheme: (light: boolean) => void;
  captionClock?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const drag = useRef<"ball" | "mascot" | null>(null);
  const last = useRef({ x: 0, y: 0, t: 0 });
  const visible = useRef(true);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const reducedRef = useRef(false);
  const lightRef = useRef(light);
  lightRef.current = light;
  const [ready, setReady] = useState(false);
  const [frame, setFrame] = useState<Scene>(() => initialScene(light));

  useEffect(() => {
    setStudioBeatMuted(muted);
  }, [muted]);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedMotion = mq.matches;
    reducedRef.current = reducedMotion;
    const onMq = () => {
      reducedRef.current = mq.matches;
      const sc = scene.current;
      if (sc && mq.matches) poseForReduced(sc);
    };
    mq.addEventListener("change", onMq);

    const paint = (s: Scene) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = DESIGN_W;
      const cssH = SCENE_H;
      if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const draw: DrawFrame = {
        w: s.w,
        ballX: s.ballX,
        ballY: s.ballY,
        ballSpin: s.ballSpin,
        mascotX: s.mascotX,
        facing: s.facing,
        walkPhase: s.walkPhase,
        idlePhase: s.idlePhase,
        turnT: s.turnT,
        bob: s.bob,
        hop: s.hop,
        lift: s.lift,
        kicking: s.kicking,
        lampOn: s.lampOn,
        activity: s.activity,
        sit: (s.activity === "desk" || s.activity === "studio") && s.lift === 0,
        producing: s.activity === "studio" && s.lift === 0,
        typing: s.activity === "desk" && Math.sin(s.idlePhase * 3.1) > 0,
        bending:
          (s.activity === "fix" || s.pending === "fix") && s.fixPass === "sweep" && s.fixHold > 0,
        letters: s.letters,
        light: lightRef.current,
        reduced: reducedRef.current,
        trickCol: s.trickCol,
      };
      drawStudio(ctx, draw);
    };

    const measure = () => {
      const clientW = el.clientWidth || DESIGN_W;
      setColLeftX(PAD);
      const scale = Math.max(0.22, clientW / DESIGN_W);
      const s = scene.current;
      if (s) {
        s.w = DESIGN_W;
        s.scale = scale;
        if (drag.current == null && s.targetX == null && !s.trick) {
          if (s.activity === "desk" || s.activity === "studio") s.mascotX = sitDeskX();
        }
      } else {
        const next = initialScene(lightRef.current);
        next.w = DESIGN_W;
        next.scale = scale;
        next.mascotX = sitDeskX();
        next.ballX = pitchHome(DESIGN_W) + MASCOT_W;
        if (reducedMotion) poseForReduced(next);
        scene.current = next;
      }
    };
    measure();
    setReady(true);
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry?.isIntersecting ?? false;
      const s = scene.current;
      if (!s || !entry?.isIntersecting) return;
      if (reducedRef.current) {
        poseForReduced(s);
        s.fixPlayed = true;
        return;
      }
      if (!s.fixPlayed) {
        s.fixPlayed = true;
        beginFix(s, false, reducedRef.current);
      }
    });
    io.observe(el);

    let raf = 0;
    const tick = () => {
      const s = scene.current;
      if (s && visible.current) {
        step(s, drag.current, mutedRef.current, reducedRef.current);
        paint(s);
        setFrame({ ...s, letters: s.letters.map((l) => ({ ...l })) });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      io.disconnect();
      stopStudioBeat();
    };
  }, []);

  useEffect(() => {
    if (scene.current) scene.current.lampOn = !light;
  }, [light]);

  const tap = useRef(true);

  const replayLetters = () => {
    const s = scene.current;
    if (!s) return;
    if (reducedRef.current) {
      s.letters = stillLetters();
      return;
    }
    beginFix(s, true, reducedRef.current);
  };

  const hoverLetters = () => {
    const s = scene.current;
    if (!s || reducedRef.current) return;
    if (lettersNeedFix(s)) beginFix(s, false, false);
  };

  const onPointerDown = (kind: "ball" | "mascot") => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = kind;
    tap.current = true;
    last.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    const s = scene.current;
    if (!s) return;
    s.hint = null;
    s.lift = kind === "mascot" ? 10 : 0;
    s.targetX = null;
    if (kind === "mascot") stopTrick(s);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = scene.current;
    const kind = drag.current;
    if (!s || !kind) return;
    const rect = root.current?.getBoundingClientRect();
    if (!rect) return;
    const scale = s.scale || 1;
    const x = (e.clientX - rect.left) / scale;
    const y = (rect.height - (e.clientY - rect.top)) / scale;
    if (Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y) > 5) tap.current = false;
    if (kind === "ball") {
      s.ballX = clamp(x, ballMinX(), ballMaxX(s.w));
      s.ballY = clamp(y, GROUND + BALL_R, GROUND + MASCOT_H + 24);
      s.ballVx = 0;
      s.ballVy = 0;
      stopTrick(s);
    } else {
      const prevX = s.mascotX;
      s.mascotX = clamp(x - MASCOT_W / 2, sceneLeft(), sceneRight(s.w) - MASCOT_W);
      s.walkVel = s.mascotX - prevX;
      s.walkPhase += 0.08 * Math.min(1.4, Math.abs(s.walkVel) / CRUISE);
      s.facing = e.clientX >= last.current.x ? 1 : -1;
      s.activity = "walk";
      s.targetX = null;
      s.lift = 10;
      stopStudioBeat();
      const zone = dropZone(s);
      s.hint = zone === "desk" ? "desk" : zone === "soccer" ? "soccer" : null;
    }
    last.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  const onPointerUp = () => {
    const s = scene.current;
    const kind = drag.current;
    drag.current = null;
    if (!s) return;
    if (kind === "mascot") {
      s.lift = 0;
      s.hint = null;
      s.walkVel = 0;
      if (tap.current) {
        if (reducedRef.current) {
          s.speech = pickLine();
          s.speechT = 100;
        } else {
          requestTrick(s, mutedRef.current);
        }
      } else {
        const zone = dropZone(s);
        if (zone === "idle") {
          const inPitch = s.mascotX > playLeft(s.w) - 20 && s.mascotX < playRight(s.w) + 20;
          settle(s, inPitch ? "soccer" : "idle", mutedRef.current);
        } else {
          settle(s, zone, mutedRef.current);
        }
      }
    } else if (kind === "ball") {
      if (tap.current && !reducedRef.current) {
        const pick: TrickId = s.trickI % 2 === 0 ? "juggle" : "rainbow";
        s.trickI += 1;
        requestTrick(s, mutedRef.current, pick);
      } else {
        s.ballY = Math.max(s.ballY, GROUND + BALL_R);
      }
    }
  };

  const onGroundPointerDown = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget && (e.target as HTMLElement).tagName !== "CANVAS") return;
    const s = scene.current;
    const rect = root.current?.getBoundingClientRect();
    if (!s || !rect) return;
    const scale = s.scale || 1;
    const x = (e.clientX - rect.left) / scale - MASCOT_W / 2;
    const mid = x + MASCOT_W / 2;
    const next: Activity =
      mid > playLeft(s.w) - 10 && mid < playRight(s.w) + 10 ? "soccer" : "idle";
    sendTo(s, x, next);
  };

  const s = frame;
  const dx = deskX();
  const gx = goalX(s.w);
  const lampCX = lampX() + LAMP_W / 2;
  const deskCX = dx + DESK_W / 2;
  const mascotCX = s.mascotX + MASCOT_W / 2;
  const place =
    s.activity === "desk"
      ? "he's at the desk."
      : s.activity === "studio"
        ? "he's producing."
        : s.activity === "soccer" || s.trick
          ? "he's on the pitch."
          : s.activity === "fix" || s.pending === "fix"
            ? "he's setting type."
            : "he's around.";

  return (
    <>
      <div className="relative mt-6 w-full overflow-x-clip">
        <div
          ref={root}
          className="relative w-full overflow-hidden rounded-[28px] border border-line"
          style={{ height: SCENE_H * (s.scale || 1) }}
          aria-label="Studio playground. He codes at the Apple desk, then juggles in the open floor. Grab him or the ball. Tap the signature to straighten the letters."
        >
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{
              width: DESIGN_W,
              height: SCENE_H,
              transform: `scale(${s.scale || 1})`,
            }}
            onPointerDown={onGroundPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            <button
              type="button"
              className="absolute z-[6] cursor-pointer"
              style={{
                left: lampX() - (LAMP_HIT_W - LAMP_W) / 2,
                bottom: GROUND,
                width: LAMP_HIT_W,
                height: LAMP_H,
              }}
              aria-label={light ? "Turn lamp on, dark mode" : "Turn lamp off, light mode"}
              onClick={(e) => {
                e.stopPropagation();
                if (!scene.current) return;
                const nextOn = !scene.current.lampOn;
                scene.current.lampOn = nextOn;
                scene.current.facing = -1;
                scene.current.speech = nextOn ? "dark." : "light.";
                scene.current.speechT = 80;
                onTheme(!nextOn);
                playTone(muted, nextOn ? 880 : 420, 0.06, "sine", 0.035);
              }}
              onPointerEnter={() => {
                if (scene.current) scene.current.hint = "lamp";
              }}
              onPointerLeave={() => {
                if (scene.current) scene.current.hint = null;
              }}
            />

            <button
              type="button"
              className="absolute z-[4] cursor-pointer"
              style={{ left: dx, bottom: GROUND, width: DESK_W, height: DESK_H }}
              aria-label="Coding desk"
              onClick={(e) => {
                e.stopPropagation();
                if (!scene.current) return;
                const next = scene.current.activity === "desk" ? "studio" : "desk";
                sendTo(scene.current, sitDeskX(), next);
                playTone(muted, 1400, 0.03, "square", 0.025);
              }}
              onPointerEnter={() => {
                if (scene.current) scene.current.hint = "desk";
              }}
              onPointerLeave={() => {
                if (scene.current) scene.current.hint = null;
              }}
            />

            <button
              type="button"
              className="absolute z-[4] cursor-pointer"
              style={{ left: gx, bottom: GROUND, width: GOAL_W, height: GOAL_H }}
              aria-label="Soccer goal"
              onClick={(e) => {
                e.stopPropagation();
                if (!scene.current) return;
                sendTo(scene.current, pitchHome(scene.current.w), "soccer");
              }}
              onPointerEnter={() => {
                if (scene.current) scene.current.hint = "goal";
              }}
              onPointerLeave={() => {
                if (scene.current) scene.current.hint = null;
              }}
            />

            <div
              className="absolute z-10 touch-none"
              style={{
                left: s.mascotX,
                bottom: GROUND + s.lift + s.hop,
                width: MASCOT_W,
                height: MASCOT_H,
                cursor: s.lift > 0 ? "grabbing" : "grab",
              }}
              onPointerDown={onPointerDown("mascot")}
              onPointerEnter={() => {
                if (scene.current) scene.current.hoverMascot = true;
              }}
              onPointerLeave={() => {
                if (scene.current) scene.current.hoverMascot = false;
              }}
            >
              {s.speech && (
                <span
                  className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] whitespace-nowrap lowercase text-ink"
                  style={{ bottom: MASCOT_H + 8 }}
                >
                  {s.speech}
                </span>
              )}
            </div>

            <div
              className="absolute z-20 touch-none"
              style={{
                left: s.ballX - BALL_R,
                bottom: s.ballY - BALL_R,
                width: BALL_R * 2,
                height: BALL_R * 2,
                cursor: "grab",
              }}
              onPointerDown={onPointerDown("ball")}
              onPointerEnter={() => {
                if (scene.current) scene.current.hint = "ball";
              }}
              onPointerLeave={() => {
                if (scene.current && !drag.current) scene.current.hint = null;
              }}
            />

            {ready && (
              <>
                <HintChip
                  text="grab."
                  x={mascotCX}
                  y={GROUND + MASCOT_H + 10}
                  show={s.hoverMascot && s.lift === 0 && !s.speech}
                />
                <HintChip
                  text="light."
                  x={lampCX}
                  y={GROUND + LAMP_H + 8}
                  show={s.hint === "lamp"}
                />
                <HintChip
                  text={s.lift > 0 ? "drop to code." : "the work."}
                  x={deskCX}
                  y={GROUND + DESK_H + 72}
                  show={s.hint === "desk"}
                />
                <HintChip
                  text="try a trick."
                  x={s.ballX}
                  y={s.ballY + 16}
                  show={s.hint === "ball"}
                />
                <HintChip
                  text="the goal."
                  x={gx + GOAL_W / 2}
                  y={GROUND + GOAL_H + 8}
                  show={s.hint === "goal"}
                />
                <HintChip
                  text="drop to play."
                  x={mascotCX}
                  y={GROUND + MASCOT_H + 8}
                  show={s.hint === "soccer" && s.lift > 0}
                />
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 text-center">
        <SignatureRow
          letters={s.letters}
          onActivate={replayLetters}
          onHover={hoverLetters}
          letterWidth={8.6}
          className="mb-2 flex h-10 w-full cursor-pointer items-end justify-center overflow-visible font-mono text-[12px] tracking-[0.28em] text-muted-ink lowercase leading-none whitespace-nowrap"
        />
        <p className="font-mono text-[11px] lowercase text-muted-ink">
          {captionClock ? `${captionClock} ${place}` : place}
        </p>
      </div>
    </>
  );
}
