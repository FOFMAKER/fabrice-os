export type TrackId = "blue-hour" | "night-drive" | "slow-orbit";

type Voice = {
  osc: OscillatorNode;
  gain: GainNode;
  filter?: BiquadFilterNode;
};

export type StudioAudio = {
  ensure: () => Promise<void>;
  play: (track: TrackId) => void;
  stop: () => void;
  setMuted: (muted: boolean) => void;
  getLevel: () => number;
  current: () => TrackId | null;
  dispose: () => void;
};

export function createStudioAudio(): StudioAudio {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let analyser: AnalyserNode | null = null;
  let bins: Uint8Array<ArrayBuffer> | null = null;
  let voices: Voice[] = [];
  let lfo: OscillatorNode | null = null;
  let lfoGain: GainNode | null = null;
  let muted = true;
  let track: TrackId | null = null;
  let interval: number | null = null;

  const data = () => {
    if (!ctx) {
      const ac = new AudioContext();
      ctx = ac;
      master = ac.createGain();
      master.gain.value = 0;
      analyser = ac.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      bins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      master.connect(analyser);
      analyser.connect(ac.destination);
    }
    return { ctx, master, analyser, bins };
  };

  const clearVoices = () => {
    if (interval != null) {
      window.clearInterval(interval);
      interval = null;
    }
    for (const v of voices) {
      try {
        v.osc.stop();
      } catch {
        /* already stopped */
      }
      v.osc.disconnect();
      v.gain.disconnect();
      v.filter?.disconnect();
    }
    voices = [];
    if (lfo) {
      try {
        lfo.stop();
      } catch {
        /* already stopped */
      }
      lfo.disconnect();
      lfoGain?.disconnect();
      lfo = null;
      lfoGain = null;
    }
  };

  const addVoice = (
    ac: AudioContext,
    dest: GainNode,
    freq: number,
    type: OscillatorType,
    gain: number,
    filterHz?: number,
  ) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    if (filterHz != null) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = filterHz;
      f.Q.value = 0.7;
      osc.connect(f);
      f.connect(g);
      g.connect(dest);
      osc.start();
      voices.push({ osc, gain: g, filter: f });
      return { osc, gain: g, filter: f };
    }
    osc.connect(g);
    g.connect(dest);
    osc.start();
    const voice = { osc, gain: g };
    voices.push(voice);
    return voice;
  };

  const startBlueHour = (ac: AudioContext, dest: GainNode) => {
    addVoice(ac, dest, 146.83, "sine", 0.07, 520);
    addVoice(ac, dest, 220.0, "triangle", 0.045, 680);
    addVoice(ac, dest, 329.63, "sine", 0.028, 900);
    lfo = ac.createOscillator();
    lfoGain = ac.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 80;
    lfo.connect(lfoGain);
    const pad = voices[0]?.filter;
    if (pad) lfoGain.connect(pad.frequency);
    lfo.start();
  };

  const startNightDrive = (ac: AudioContext, dest: GainNode) => {
    addVoice(ac, dest, 49.0, "sine", 0.09, 180);
    addVoice(ac, dest, 98.0, "triangle", 0.04, 320);
    addVoice(ac, dest, 392.0, "sine", 0.012, 1400);
    const bass = voices[0];
    if (!bass) return;
    const pulse = () => {
      const t = ac.currentTime;
      bass.gain.gain.cancelScheduledValues(t);
      bass.gain.gain.setValueAtTime(0.02, t);
      bass.gain.gain.exponentialRampToValueAtTime(0.1, t + 0.04);
      bass.gain.gain.exponentialRampToValueAtTime(0.02, t + 0.42);
    };
    pulse();
    interval = window.setInterval(pulse, 480);
  };

  const startSlowOrbit = (ac: AudioContext, dest: GainNode) => {
    addVoice(ac, dest, 73.42, "sine", 0.06, 240);
    addVoice(ac, dest, 174.61, "sine", 0.02, 1100);
    const bell = voices[1];
    if (!bell) return;
    const chime = () => {
      const t = ac.currentTime;
      bell.osc.frequency.setValueAtTime(174.61 + (Math.random() * 40 - 8), t);
      bell.gain.gain.cancelScheduledValues(t);
      bell.gain.gain.setValueAtTime(0.001, t);
      bell.gain.gain.exponentialRampToValueAtTime(0.035, t + 0.02);
      bell.gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    };
    chime();
    interval = window.setInterval(chime, 2800);
  };

  const applyMute = () => {
    if (!master || !ctx) return;
    const t = ctx.currentTime;
    const target = muted || !track ? 0 : 0.22;
    master.gain.cancelScheduledValues(t);
    master.gain.linearRampToValueAtTime(target, t + 0.12);
  };

  return {
    async ensure() {
      const { ctx: ac } = data();
      if (ac.state === "suspended") await ac.resume();
    },
    play(next) {
      const { ctx: ac, master: dest } = data();
      if (!ac || !dest) return;
      if (ac.state === "suspended") void ac.resume();
      if (track === next) {
        track = next;
        applyMute();
        return;
      }
      clearVoices();
      track = next;
      if (next === "blue-hour") startBlueHour(ac, dest);
      else if (next === "night-drive") startNightDrive(ac, dest);
      else startSlowOrbit(ac, dest);
      applyMute();
    },
    stop() {
      track = null;
      applyMute();
      clearVoices();
    },
    setMuted(next) {
      muted = next;
      applyMute();
    },
    getLevel() {
      const { analyser: an, bins: b } = data();
      if (!an || !b || muted || !track) return 0;
      an.getByteFrequencyData(b);
      let sum = 0;
      for (let i = 0; i < b.length; i += 1) sum += b[i] ?? 0;
      return Math.min(1, sum / (b.length * 180));
    },
    current: () => track,
    dispose() {
      clearVoices();
      master?.disconnect();
      analyser?.disconnect();
      if (ctx && ctx.state !== "closed") void ctx.close();
      ctx = null;
      master = null;
      analyser = null;
      bins = null;
      track = null;
    },
  };
}
