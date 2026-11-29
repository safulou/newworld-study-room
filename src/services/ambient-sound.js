/**
 * Ambient Soundscapes Synthesizer
 * Pure Web Audio API procedural generation for rain, wind, campfire, brown noise,
 * and scientific binaural beats (Alpha & Gamma flow waves).
 * Requires 0 external audio assets.
 */

export const AMBIENT_SOUND_TYPES = [
  "rain",
  "wind",
  "campfire",
  "brown_noise",
  "pink_noise",
  "ocean_waves",
  "vinyl",
  "binaural_theta",
  "binaural_alpha",
  "binaural_gamma",
  "keyboard",
  "pencil",
  "crickets",
];

export const SOUNDSCAPE_PRESETS = {
  cozy_fireplace: {
    id: "cozy_fireplace",
    name: "雨夜壁爐",
    icon: "flame",
    tracks: { rain: 0.35, campfire: 0.3 },
    pans: { rain: -0.65, campfire: 0.65 },
  },
  forest_breeze: {
    id: "forest_breeze",
    name: "林間微風",
    icon: "wind",
    tracks: { wind: 0.35, brown_noise: 0.25 },
    pans: { wind: -0.45, brown_noise: 0.45 },
  },
  deep_flow: {
    id: "deep_flow",
    name: "深度心流",
    icon: "sparkles",
    tracks: { binaural_alpha: 0.22, rain: 0.2 },
    pans: { binaural_alpha: 0, rain: -0.35 },
  },
  ocean_tide: {
    id: "ocean_tide",
    name: "潮汐漫步",
    icon: "waves",
    tracks: { ocean_waves: 0.38, pink_noise: 0.22 },
    pans: { ocean_waves: 0.15, pink_noise: -0.35 },
  },
  zen_meditation: {
    id: "zen_meditation",
    name: "禪修冥想",
    icon: "moon",
    tracks: { binaural_theta: 0.25, ocean_waves: 0.2 },
    pans: { binaural_theta: 0, ocean_waves: -0.25 },
  },
  study_library: {
    id: "study_library",
    name: "圖書館自習",
    icon: "book-open",
    tracks: { keyboard: 0.28, pencil: 0.25, rain: 0.15 },
    pans: { keyboard: -0.45, pencil: 0.45, rain: -0.65 },
  },
  cathedral_study: {
    id: "cathedral_study",
    name: "大教堂古典研讀",
    icon: "sparkles",
    tracks: { pencil: 0.28, rain: 0.18, binaural_alpha: 0.2 },
    pans: { pencil: 0.35, rain: -0.5, binaural_alpha: 0 },
    acoustic: "cathedral",
    eq: { bass: 1, mid: 2, treble: 3 },
    reverb: { preset: "cathedral", wet: 0.3 },
  },
  blizzard_cabin: {
    id: "blizzard_cabin",
    name: "暴風雪暖爐小木屋",
    icon: "flame",
    tracks: { wind: 0.38, campfire: 0.32, pink_noise: 0.2 },
    pans: { wind: -0.65, campfire: 0.6, pink_noise: 0 },
    acoustic: "cabin",
    eq: { bass: 3, mid: 0, treble: -1 },
    reverb: { preset: "cabin", wet: 0.35 },
  },
  vinyl_cafe: {
    id: "vinyl_cafe",
    name: "黑膠咖啡館",
    icon: "disc",
    tracks: { vinyl: 0.38, keyboard: 0.22, rain: 0.26 },
    pans: { vinyl: -0.2, keyboard: 0.5, rain: -0.65 },
    acoustic: "cabin",
    eq: { bass: 2, mid: 1, treble: -1 },
    reverb: { preset: "cabin", wet: 0.22 },
  },
  summer_night: {
    id: "summer_night",
    name: "夏夜鳴蟬",
    icon: "bug",
    tracks: { crickets: 0.35, wind: 0.22, binaural_alpha: 0.18 },
    pans: { crickets: 0.45, wind: -0.4, binaural_alpha: 0 },
    acoustic: "cathedral",
    eq: { bass: 0.5, mid: 1.0, treble: 2.0 },
    reverb: { preset: "cathedral", wet: 0.25 },
  },
};

export const SPATIAL_SCENARIOS = {
  cabin_realism: {
    id: "cabin_realism",
    name: "小木屋真實音場",
    pans: {
      rain: -0.7,
      wind: -0.45,
      campfire: 0.65,
      keyboard: -0.3,
      pencil: 0.3,
      brown_noise: 0.4,
      pink_noise: -0.25,
      ocean_waves: 0.25,
      vinyl: -0.25,
      crickets: 0.7,
      binaural_theta: 0,
      binaural_alpha: 0,
      binaural_gamma: 0,
    },
  },
  forest_walk: {
    id: "forest_walk",
    name: "林間漫步",
    pans: {
      wind: -0.6,
      rain: 0.4,
      campfire: 0.7,
      keyboard: 0,
      pencil: -0.2,
      brown_noise: 0.3,
      pink_noise: -0.5,
      ocean_waves: -0.3,
      vinyl: 0.2,
      crickets: 0.5,
      binaural_theta: 0,
      binaural_alpha: 0,
      binaural_gamma: 0,
    },
  },
  ocean_breeze: {
    id: "ocean_breeze",
    name: "潮間凝神",
    pans: {
      ocean_waves: 0,
      wind: 0.75,
      rain: -0.6,
      campfire: -0.5,
      keyboard: 0.2,
      pencil: -0.3,
      brown_noise: -0.4,
      pink_noise: 0.4,
      vinyl: 0.5,
      crickets: 0.4,
      binaural_theta: 0,
      binaural_alpha: 0,
      binaural_gamma: 0,
    },
  },
  campfire_night: {
    id: "campfire_night",
    name: "圍爐夜讀",
    pans: {
      campfire: 0.6,
      rain: -0.7,
      wind: -0.5,
      vinyl: -0.35,
      keyboard: 0.2,
      pencil: 0.4,
      brown_noise: 0.3,
      pink_noise: -0.2,
      ocean_waves: 0.1,
      crickets: -0.45,
      binaural_theta: 0,
      binaural_alpha: 0,
      binaural_gamma: 0,
    },
  },
  centered: {
    id: "centered",
    name: "全軌道居中平衡",
    pans: {
      rain: 0,
      wind: 0,
      campfire: 0,
      keyboard: 0,
      pencil: 0,
      brown_noise: 0,
      pink_noise: 0,
      ocean_waves: 0,
      vinyl: 0,
      crickets: 0,
      binaural_theta: 0,
      binaural_alpha: 0,
      binaural_gamma: 0,
    },
  },
};

export const DISTANCE_MODELS = {
  intimate: {
    id: "intimate",
    name: "親密暖音",
    desc: "衰減柔和，高頻保真，近距離親和包覆",
    minCutoff: 4800,
    minGain: 0.6,
  },
  realistic: {
    id: "realistic",
    name: "真實物理",
    desc: "標準空間聲學平滑過渡",
    minCutoff: 2600,
    minGain: 0.35,
  },
  deep_space: {
    id: "deep_space",
    name: "深邃遼闊",
    desc: "遠距強烈衰減與深沉悶音，空間感深遠",
    minCutoff: 1600,
    minGain: 0.15,
  },
};

export const SURFACE_MATERIALS = {
  wood: {
    id: "wood",
    name: "原木壁板",
    desc: "溫潤柔和木質漫反射，平衡吸收極高頻",
    cutoff: 3400,
    delayL: 0.015,
    delayR: 0.023,
    gain: 0.28,
  },
  fabric: {
    id: "fabric",
    name: "厚織布簾",
    desc: "強力吸收中高頻，空間感乾淨純粹安靜",
    cutoff: 2100,
    delayL: 0.019,
    delayR: 0.027,
    gain: 0.18,
  },
  stone: {
    id: "stone",
    name: "岩石石壁",
    desc: "剛性反射，明亮清亮回聲，空間感空靈廣闊",
    cutoff: 5600,
    delayL: 0.012,
    delayR: 0.018,
    gain: 0.38,
  },
};

export const ROOM_DIMENSIONS = {
  nook: {
    id: "nook",
    name: "隱密書龕",
    desc: "3m x 3m 緊緻包覆，極短反射延遲，親暱溫暖",
    delayMult: 0.55,
    gainMult: 1.25,
    radarScale: 0.68,
  },
  studio: {
    id: "studio",
    name: "書齋琴室",
    desc: "6m x 5m 標準書房物理尺寸，通透立體",
    delayMult: 1.0,
    gainMult: 1.0,
    radarScale: 1.0,
  },
  hall: {
    id: "hall",
    name: "挑高書殿",
    desc: "12m x 9m 宏大穹頂，悠長空間反射，深遠漫射",
    delayMult: 2.2,
    gainMult: 0.72,
    radarScale: 1.38,
  },
};

export const ACOUSTIC_PRESETS = {
  bypass: {
    id: "bypass",
    name: "原音純淨",
    icon: "sliders",
    eq: { bass: 0, mid: 0, treble: 0 },
    reverb: { wet: 0.0, duration: 1.0, decay: 2.0 },
  },
  cabin: {
    id: "cabin",
    name: "原木小木屋",
    icon: "home",
    eq: { bass: 2.5, mid: 1.0, treble: -1.5 },
    reverb: { wet: 0.22, duration: 1.2, decay: 2.4 },
  },
  library: {
    id: "library",
    name: "寂靜圖書館",
    icon: "book-open",
    eq: { bass: -2.0, mid: 0.5, treble: 2.0 },
    reverb: { wet: 0.12, duration: 0.7, decay: 3.2 },
  },
  cathedral: {
    id: "cathedral",
    name: "星空大廳",
    icon: "sparkles",
    eq: { bass: 1.5, mid: 1.5, treble: 2.5 },
    reverb: { wet: 0.38, duration: 2.6, decay: 1.8 },
  },
};

export const REVERB_DECAY_PRESETS = {
  dry: { id: "dry", label: "乾爽錄音室 (0.6s)", multiplier: 0.5 },
  natural: { id: "natural", label: "舒適起居室 (1.4s)", multiplier: 1.0 },
  cathedral: { id: "cathedral", label: "宏偉大殿 (2.8s)", multiplier: 2.0 },
};

export const REVERB_DAMPING_PRESETS = {
  warm: {
    id: "warm",
    label: "暖調木質",
    filterType: "lowpass",
    frequency: 2400,
    gain: 0,
  },
  transparent: {
    id: "transparent",
    label: "純淨平衡",
    filterType: "allpass",
    frequency: 1000,
    gain: 0,
  },
  airy: {
    id: "airy",
    label: "空靈天籟",
    filterType: "highshelf",
    frequency: 5800,
    gain: 2.4,
  },
};

export const ELEVATION_PRESETS = {
  ground: {
    id: "ground",
    label: "地面沉降 (-20°)",
    icon: "campfire",
    pitchAngle: -20,
    filterType: "peaking",
    frequency: 4200,
    gain: -3.5,
    Q: 1.8,
    desc: "低位地面聲源（篝火、溪流、足音），胸腔微反射，低頻沉穩",
  },
  ear_level: {
    id: "ear_level",
    label: "齊耳平視 (0°)",
    icon: "headphones",
    pitchAngle: 0,
    filterType: "allpass",
    frequency: 1000,
    gain: 0,
    Q: 1.0,
    desc: "標準水平耳齊（書桌伴讀、白噪音），平直自然聲像",
  },
  elevated: {
    id: "elevated",
    label: "空中穹頂 (+30°)",
    icon: "wind",
    pitchAngle: 30,
    filterType: "peaking",
    frequency: 7800,
    gain: 4.2,
    Q: 2.2,
    desc: "高位仰角聲源（頂棚雨聲、樹梢鳥語、微風），耳廓高頻反射增強",
  },
};

export function createProceduralImpulseResponse(ctx, duration = 1.2, decay = 2.2) {
  if (!ctx || !ctx.createBuffer) return null;
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.round(sampleRate * Math.max(0.1, duration)));
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);
  for (let i = 0; i < length; i++) {
    const envelope = Math.pow(1 - i / length, Math.max(0.5, decay));
    left[i] = (Math.random() * 2 - 1) * envelope;
    right[i] = (Math.random() * 2 - 1) * envelope;
  }
  return impulse;
}

export class AmbientSoundscapeManager {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.nodes = new Map();
    this.isMuted = false;
    this.masterVolume = 0.5;
    this.trackVolumes = {};
    this.trackPans = {};
    this.binauralFrequencies = {
      binaural_theta: { base: 196, diff: 6 },
      binaural_alpha: { base: 210, diff: 10 },
      binaural_gamma: { base: 220, diff: 40 },
    };
    this.masterEQ = { bass: 0, mid: 0, treble: 0 };
    this.masterReverb = { wet: 0.0, preset: "bypass", duration: 1.0, decay: 2.0 };
    this.eqBass = null;
    this.eqMid = null;
    this.eqTreble = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.analyser = null;
    this.orbitingBreeze = false;
    this.orbitBreezeOptions = { speed: 0.04, depth: 0.6 };
    this.orbitLfoMap = new Map();
    this.autoAtmosphereSync = false;
    this.atmosphereMode = "neutral";
    this.tidalSurge = true;
    this.distanceDamping = true;
    this.distanceModel = "realistic";
    this.stageRotation = 0;
    this.trackCoordinates = {};
    this.currentSpatialScenario = "cabin_realism";
    this.binauralCrossfeed = false;
    this.masterSumGain = null;
    this.crossfeedNodes = null;
    this.stereoWidth = 1.0;
    this.stereoWidthNodes = null;
    this.earlyReflections = true;
    this.surfaceMaterial = "wood";
    this.roomDimension = "studio";
    this.reverbDecayTime = "natural";
    this.reverbDamping = "transparent";
    this.reverbDampingFilter = null;
    this.elevationModel = "ear_level";
    this.proximityEffect = true;
    this.dynamicHeadYaw = 0;
    this.headTrackingEnabled = false;
    this.earlyReflectionNodes = null;
    this.sleepTimerRemainingSec = 0;
    this.sleepTimerDurationSec = 0;
    this.sleepTimerInterval = null;
    this.onSleepTimerTick = null;
    this.onSleepTimerComplete = null;
  }

  setBinauralBeatFrequency(name, baseFreq, diffFreq) {
    if (!this.binauralFrequencies[name]) return false;
    const clampedBase = Math.max(100, Math.min(400, Number(baseFreq) || 200));
    const clampedDiff = Math.max(1, Math.min(60, Number(diffFreq) || 10));
    this.binauralFrequencies[name] = { base: clampedBase, diff: clampedDiff };

    const track = this.nodes.get(name);
    if (track && track.sources && track.sources.length >= 2 && this.audioCtx) {
      const [oscL, oscR] = track.sources;
      const now = this.audioCtx.currentTime;
      if (oscL.frequency?.setTargetAtTime) {
        oscL.frequency.setTargetAtTime(clampedBase, now, 0.05);
        oscR.frequency.setTargetAtTime(clampedBase + clampedDiff, now, 0.05);
      } else {
        oscL.frequency.setValueAtTime(clampedBase, now);
        oscR.frequency.setValueAtTime(clampedBase + clampedDiff, now);
      }
    }
    return true;
  }

  getBinauralBeatFrequency(name) {
    return this.binauralFrequencies[name] ? { ...this.binauralFrequencies[name] } : null;
  }

  setupAcousticChain() {
    if (!this.audioCtx || !this.masterGain) return;
    try {
      if (
        this.audioCtx.createBiquadFilter &&
        this.audioCtx.createGain &&
        this.audioCtx.createConvolver &&
        this.audioCtx.destination
      ) {
        this.eqBass = this.audioCtx.createBiquadFilter();
        this.eqBass.type = "lowshelf";
        this.eqBass.frequency.value = 200;
        this.eqBass.gain.value = this.masterEQ.bass;

        this.eqMid = this.audioCtx.createBiquadFilter();
        this.eqMid.type = "peaking";
        this.eqMid.frequency.value = 1000;
        this.eqMid.Q.value = 1.0;
        this.eqMid.gain.value = this.masterEQ.mid;

        this.eqTreble = this.audioCtx.createBiquadFilter();
        this.eqTreble.type = "highshelf";
        this.eqTreble.frequency.value = 3200;
        this.eqTreble.gain.value = this.masterEQ.treble;

        this.dryGain = this.audioCtx.createGain();
        this.dryGain.gain.value = Math.max(0, 1 - this.masterReverb.wet);

        this.wetGain = this.audioCtx.createGain();
        this.wetGain.gain.value = Math.max(0, this.masterReverb.wet);

        this.convolver = this.audioCtx.createConvolver();
        this.reverbDampingFilter = this.audioCtx.createBiquadFilter();
        this.updateDampingFilter();
        if (this.masterReverb.wet > 0) {
          const decayMult = REVERB_DECAY_PRESETS[this.reverbDecayTime]?.multiplier ?? 1.0;
          this.convolver.buffer = createProceduralImpulseResponse(
            this.audioCtx,
            this.masterReverb.duration * decayMult,
            this.masterReverb.decay,
          );
        }

        this.masterSumGain = this.audioCtx.createGain();
        this.masterSumGain.gain.value = 1.0;

        this.masterGain.connect(this.eqBass);
        this.eqBass.connect(this.eqMid);
        this.eqMid.connect(this.eqTreble);

        // Dry path
        this.eqTreble.connect(this.dryGain);
        this.dryGain.connect(this.masterSumGain);

        // Reverb wet path with frequency-dependent damping EQ
        this.eqTreble.connect(this.convolver);
        this.convolver.connect(this.reverbDampingFilter);
        this.reverbDampingFilter.connect(this.wetGain);
        this.wetGain.connect(this.masterSumGain);

        this.updateOutputRouting();

        // Tap for real-time visualizer
        if (this.analyser && this.masterGain.connect) {
          try {
            this.masterGain.connect(this.analyser);
          } catch {}
        }
        return;
      }
    } catch {
      // Fallback on limitation
    }
    this.masterSumGain = this.masterGain;
    this.updateOutputRouting();
  }

  setBinauralCrossfeed(enabled) {
    this.binauralCrossfeed = Boolean(enabled);
    this.updateOutputRouting();
    return this.binauralCrossfeed;
  }

  isBinauralCrossfeed() {
    return Boolean(this.binauralCrossfeed);
  }

  setEarlyReflections(enabled) {
    this.earlyReflections = Boolean(enabled);
    this.updateOutputRouting();
    return this.earlyReflections;
  }

  isEarlyReflections() {
    return Boolean(this.earlyReflections);
  }

  setSurfaceMaterial(material) {
    if (!SURFACE_MATERIALS[material]) return this.surfaceMaterial;
    this.surfaceMaterial = material;
    const config = SURFACE_MATERIALS[material];
    const room = ROOM_DIMENSIONS[this.roomDimension] || ROOM_DIMENSIONS.studio;

    if (this.earlyReflectionNodes && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      try {
        if (this.earlyReflectionNodes.filterL?.frequency?.setValueAtTime) {
          this.earlyReflectionNodes.filterL.frequency.setValueAtTime(config.cutoff, now);
        }
        if (this.earlyReflectionNodes.filterR?.frequency?.setValueAtTime) {
          this.earlyReflectionNodes.filterR.frequency.setValueAtTime(config.cutoff, now);
        }
        const delayL = config.delayL * room.delayMult;
        const delayR = config.delayR * room.delayMult;
        const gain = Math.max(0.05, Math.min(0.6, config.gain * room.gainMult));

        if (this.earlyReflectionNodes.delayL?.delayTime?.setValueAtTime) {
          this.earlyReflectionNodes.delayL.delayTime.setValueAtTime(delayL, now);
        }
        if (this.earlyReflectionNodes.delayR?.delayTime?.setValueAtTime) {
          this.earlyReflectionNodes.delayR.delayTime.setValueAtTime(delayR, now);
        }
        if (this.earlyReflectionNodes.reflectGainL?.gain?.setValueAtTime) {
          this.earlyReflectionNodes.reflectGainL.gain.setValueAtTime(gain, now);
        }
        if (this.earlyReflectionNodes.reflectGainR?.gain?.setValueAtTime) {
          this.earlyReflectionNodes.reflectGainR.gain.setValueAtTime(gain, now);
        }
      } catch {
        this.updateOutputRouting();
      }
    } else {
      this.updateOutputRouting();
    }
    return this.surfaceMaterial;
  }

  getSurfaceMaterial() {
    return this.surfaceMaterial;
  }

  setRoomDimension(dimension) {
    if (!ROOM_DIMENSIONS[dimension]) return this.roomDimension;
    this.roomDimension = dimension;
    const config = SURFACE_MATERIALS[this.surfaceMaterial] || SURFACE_MATERIALS.wood;
    const room = ROOM_DIMENSIONS[dimension];

    if (this.earlyReflectionNodes && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      try {
        const delayL = Number((config.delayL * room.delayMult).toFixed(4));
        const delayR = Number((config.delayR * room.delayMult).toFixed(4));
        const gain = Number(Math.max(0.05, Math.min(0.6, config.gain * room.gainMult)).toFixed(4));

        if (this.earlyReflectionNodes.delayL?.delayTime?.setValueAtTime) {
          this.earlyReflectionNodes.delayL.delayTime.setValueAtTime(delayL, now);
        }
        if (this.earlyReflectionNodes.delayR?.delayTime?.setValueAtTime) {
          this.earlyReflectionNodes.delayR.delayTime.setValueAtTime(delayR, now);
        }
        if (this.earlyReflectionNodes.reflectGainL?.gain?.setValueAtTime) {
          this.earlyReflectionNodes.reflectGainL.gain.setValueAtTime(gain, now);
        }
        if (this.earlyReflectionNodes.reflectGainR?.gain?.setValueAtTime) {
          this.earlyReflectionNodes.reflectGainR.gain.setValueAtTime(gain, now);
        }
      } catch {
        this.updateOutputRouting();
      }
    } else {
      this.updateOutputRouting();
    }
    return this.roomDimension;
  }

  getRoomDimension() {
    return this.roomDimension || "studio";
  }

  setReverbDecayTime(decayPreset) {
    if (!REVERB_DECAY_PRESETS[decayPreset]) return this.reverbDecayTime;
    this.reverbDecayTime = decayPreset;
    if (this.audioCtx && this.convolver && this.masterReverb.wet > 0) {
      try {
        const decayMult = REVERB_DECAY_PRESETS[this.reverbDecayTime]?.multiplier ?? 1.0;
        this.convolver.buffer = createProceduralImpulseResponse(
          this.audioCtx,
          this.masterReverb.duration * decayMult,
          this.masterReverb.decay,
        );
      } catch {}
    }
    return this.reverbDecayTime;
  }

  getReverbDecayTime() {
    return this.reverbDecayTime || "natural";
  }

  setReverbDamping(dampingPreset) {
    if (!REVERB_DAMPING_PRESETS[dampingPreset]) return this.reverbDamping;
    this.reverbDamping = dampingPreset;
    this.updateDampingFilter();
    return this.reverbDamping;
  }

  getReverbDamping() {
    return this.reverbDamping || "transparent";
  }

  updateDampingFilter() {
    if (!this.reverbDampingFilter || !this.audioCtx) return;
    const config = REVERB_DAMPING_PRESETS[this.reverbDamping] || REVERB_DAMPING_PRESETS.transparent;
    const now = this.audioCtx.currentTime;
    try {
      this.reverbDampingFilter.type = config.filterType;
      if (this.reverbDampingFilter.frequency?.setValueAtTime) {
        this.reverbDampingFilter.frequency.setValueAtTime(config.frequency, now);
      }
      if (this.reverbDampingFilter.gain?.setValueAtTime) {
        this.reverbDampingFilter.gain.setValueAtTime(config.gain, now);
      }
    } catch {}
  }

  setStereoWidth(widthFactor) {
    const clamped = Math.max(0, Math.min(2, Number(widthFactor ?? 1.0) || 0));
    this.stereoWidth = clamped;

    if (this.stereoWidthNodes && this.audioCtx) {
      const cd = (1 + clamped) / 2;
      const cc = (1 - clamped) / 2;
      const now = this.audioCtx.currentTime;
      try {
        this.stereoWidthNodes.gainLL.gain.setValueAtTime(cd, now);
        this.stereoWidthNodes.gainRR.gain.setValueAtTime(cd, now);
        this.stereoWidthNodes.gainLR.gain.setValueAtTime(cc, now);
        this.stereoWidthNodes.gainRL.gain.setValueAtTime(cc, now);
      } catch {
        this.updateOutputRouting();
      }
    } else {
      this.updateOutputRouting();
    }
    return this.stereoWidth;
  }

  getStereoWidth() {
    return this.stereoWidth;
  }

  updateOutputRouting() {
    const targetSource = this.masterSumGain || this.masterGain;
    if (!this.audioCtx || !targetSource || !this.audioCtx.destination) return;

    try {
      targetSource.disconnect();
    } catch {}

    if (this.stereoWidthNodes) {
      try {
        this.stereoWidthNodes.merger.disconnect();
      } catch {}
      this.stereoWidthNodes = null;
    }

    if (this.crossfeedNodes) {
      try {
        this.crossfeedNodes.merger.disconnect();
      } catch {}
      this.crossfeedNodes = null;
    }

    if (this.earlyReflectionNodes) {
      try {
        this.earlyReflectionNodes.merger.disconnect();
      } catch {}
      this.earlyReflectionNodes = null;
    }

    let currentOut = targetSource;

    // 1. Stereo Width Imager Stage (Mid-Side Matrix)
    const needsStereoWidth =
      Math.abs(this.stereoWidth - 1.0) > 0.001 &&
      typeof this.audioCtx.createChannelSplitter === "function" &&
      typeof this.audioCtx.createChannelMerger === "function";

    if (needsStereoWidth) {
      try {
        const splitter = this.audioCtx.createChannelSplitter(2);
        const merger = this.audioCtx.createChannelMerger(2);
        const cd = (1 + this.stereoWidth) / 2;
        const cc = (1 - this.stereoWidth) / 2;

        const gainLL = this.audioCtx.createGain();
        const gainLR = this.audioCtx.createGain();
        const gainRL = this.audioCtx.createGain();
        const gainRR = this.audioCtx.createGain();

        gainLL.gain.value = cd;
        gainRR.gain.value = cd;
        gainLR.gain.value = cc;
        gainRL.gain.value = cc;

        currentOut.connect(splitter);

        splitter.connect(gainLL, 0);
        splitter.connect(gainLR, 0);
        splitter.connect(gainRL, 1);
        splitter.connect(gainRR, 1);

        gainLL.connect(merger, 0, 0);
        gainRL.connect(merger, 0, 0);
        gainLR.connect(merger, 0, 1);
        gainRR.connect(merger, 0, 1);

        this.stereoWidthNodes = {
          splitter,
          merger,
          gainLL,
          gainLR,
          gainRL,
          gainRR,
        };
        currentOut = merger;
      } catch {
        // Fallback on limitation
      }
    }

    // 2. Binaural Crossfeed Stage
    if (
      this.binauralCrossfeed &&
      typeof this.audioCtx.createChannelSplitter === "function" &&
      typeof this.audioCtx.createChannelMerger === "function" &&
      typeof this.audioCtx.createDelay === "function" &&
      typeof this.audioCtx.createBiquadFilter === "function"
    ) {
      try {
        const splitter = this.audioCtx.createChannelSplitter(2);
        const merger = this.audioCtx.createChannelMerger(2);

        // Direct paths
        const directL = this.audioCtx.createGain();
        directL.gain.value = 0.95;
        const directR = this.audioCtx.createGain();
        directR.gain.value = 0.95;

        // Head shadow lowpass filter (~720 Hz)
        const filterL = this.audioCtx.createBiquadFilter();
        filterL.type = "lowpass";
        filterL.frequency.value = 720;
        filterL.Q.value = 0.7;

        const filterR = this.audioCtx.createBiquadFilter();
        filterR.type = "lowpass";
        filterR.frequency.value = 720;
        filterR.Q.value = 0.7;

        // Interaural micro-delay (~0.32 ms)
        const delayL = this.audioCtx.createDelay(0.01);
        delayL.delayTime.value = 0.00032;

        const delayR = this.audioCtx.createDelay(0.01);
        delayR.delayTime.value = 0.00032;

        // Attenuated crossfeed gains (-4.8 dB ≈ 0.58)
        const crossGainL = this.audioCtx.createGain();
        crossGainL.gain.value = 0.58;

        const crossGainR = this.audioCtx.createGain();
        crossGainR.gain.value = 0.58;

        currentOut.connect(splitter);

        // Left channel splits into direct Left output and delayed crossfeed to Right ear
        splitter.connect(directL, 0);
        directL.connect(merger, 0, 0);

        splitter.connect(filterL, 0);
        filterL.connect(delayL);
        delayL.connect(crossGainL);
        crossGainL.connect(merger, 0, 1);

        // Right channel splits into direct Right output and delayed crossfeed to Left ear
        splitter.connect(directR, 1);
        directR.connect(merger, 0, 1);

        splitter.connect(filterR, 1);
        filterR.connect(delayR);
        delayR.connect(crossGainR);
        crossGainR.connect(merger, 0, 0);

        this.crossfeedNodes = {
          splitter,
          merger,
          directL,
          directR,
          filterL,
          filterR,
          delayL,
          delayR,
          crossGainL,
          crossGainR,
        };
        currentOut = merger;
      } catch {
        // Fallback to direct routing if any node creation fails
      }
    }

    // 3. Early Reflection Room Simulator Stage (Surface Absorption & Wall Bounce)
    if (
      this.earlyReflections &&
      typeof this.audioCtx.createChannelSplitter === "function" &&
      typeof this.audioCtx.createChannelMerger === "function" &&
      typeof this.audioCtx.createDelay === "function" &&
      typeof this.audioCtx.createBiquadFilter === "function"
    ) {
      try {
        const material = SURFACE_MATERIALS[this.surfaceMaterial] || SURFACE_MATERIALS.wood;
        const room = ROOM_DIMENSIONS[this.roomDimension] || ROOM_DIMENSIONS.studio;
        const splitter = this.audioCtx.createChannelSplitter(2);
        const merger = this.audioCtx.createChannelMerger(2);

        // Direct path
        const directL = this.audioCtx.createGain();
        directL.gain.value = 1.0;
        const directR = this.audioCtx.createGain();
        directR.gain.value = 1.0;

        // Reflection filters (wall material absorption)
        const filterL = this.audioCtx.createBiquadFilter();
        filterL.type = "lowpass";
        filterL.frequency.value = material.cutoff;
        filterL.Q.value = 0.7;

        const filterR = this.audioCtx.createBiquadFilter();
        filterR.type = "lowpass";
        filterR.frequency.value = material.cutoff;
        filterR.Q.value = 0.7;

        // Wall reflection micro-delays scaled by room dimension
        const effectiveDelayL = Number((material.delayL * room.delayMult).toFixed(4));
        const effectiveDelayR = Number((material.delayR * room.delayMult).toFixed(4));
        const effectiveGain = Number(Math.max(0.05, Math.min(0.6, material.gain * room.gainMult)).toFixed(4));

        const delayL = this.audioCtx.createDelay(0.2);
        delayL.delayTime.value = effectiveDelayL;

        const delayR = this.audioCtx.createDelay(0.2);
        delayR.delayTime.value = effectiveDelayR;

        // Reflected cross-feed gains
        const reflectGainL = this.audioCtx.createGain();
        reflectGainL.gain.value = effectiveGain;

        const reflectGainR = this.audioCtx.createGain();
        reflectGainR.gain.value = effectiveGain;

        currentOut.connect(splitter);

        // Direct signal passed straight through
        splitter.connect(directL, 0);
        directL.connect(merger, 0, 0);

        splitter.connect(directR, 1);
        directR.connect(merger, 0, 1);

        // Left ear early wall bounce crosses to Right
        splitter.connect(filterL, 0);
        filterL.connect(delayL);
        delayL.connect(reflectGainL);
        reflectGainL.connect(merger, 0, 1);

        // Right ear early wall bounce crosses to Left
        splitter.connect(filterR, 1);
        filterR.connect(delayR);
        delayR.connect(reflectGainR);
        reflectGainR.connect(merger, 0, 0);

        this.earlyReflectionNodes = {
          splitter,
          merger,
          directL,
          directR,
          filterL,
          filterR,
          delayL,
          delayR,
          reflectGainL,
          reflectGainR,
        };
        currentOut = merger;
      } catch {
        // Fallback on error
      }
    }

    try {
      currentOut.connect(this.audioCtx.destination);
    } catch {}
  }

  setMasterEQ({ bass = 0, mid = 0, treble = 0 }) {
    this.masterEQ = {
      bass: Math.max(-12, Math.min(12, Number(bass) || 0)),
      mid: Math.max(-12, Math.min(12, Number(mid) || 0)),
      treble: Math.max(-12, Math.min(12, Number(treble) || 0)),
    };
    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      if (this.eqBass?.gain) this.eqBass.gain.setValueAtTime(this.masterEQ.bass, now);
      if (this.eqMid?.gain) this.eqMid.gain.setValueAtTime(this.masterEQ.mid, now);
      if (this.eqTreble?.gain) this.eqTreble.gain.setValueAtTime(this.masterEQ.treble, now);
    }
    return { ...this.masterEQ };
  }

  getMasterEQ() {
    return { ...this.masterEQ };
  }

  setMasterReverb({ wet = 0, preset = "custom", duration = 1.2, decay = 2.2 }) {
    const clampedWet = Math.max(0, Math.min(0.7, Number(wet) || 0));
    this.masterReverb = {
      wet: clampedWet,
      preset: String(preset || "custom"),
      duration: Math.max(0.2, Math.min(4.0, Number(duration) || 1.2)),
      decay: Math.max(0.5, Math.min(5.0, Number(decay) || 2.2)),
    };
    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      if (this.wetGain?.gain) this.wetGain.gain.setValueAtTime(clampedWet, now);
      if (this.dryGain?.gain) this.dryGain.gain.setValueAtTime(Math.max(0, 1 - clampedWet), now);
      if (this.convolver && clampedWet > 0) {
        try {
          const decayMult = REVERB_DECAY_PRESETS[this.reverbDecayTime]?.multiplier ?? 1.0;
          this.convolver.buffer = createProceduralImpulseResponse(
            this.audioCtx,
            this.masterReverb.duration * decayMult,
            this.masterReverb.decay,
          );
        } catch {}
      }
    }
    return { ...this.masterReverb };
  }

  getMasterReverb() {
    return { ...this.masterReverb };
  }

  applyAcousticPreset(presetKey) {
    const config = ACOUSTIC_PRESETS[presetKey];
    if (!config) return false;
    this.setMasterEQ(config.eq);
    this.setMasterReverb({
      wet: config.reverb.wet,
      preset: config.id,
      duration: config.reverb.duration,
      decay: config.reverb.decay,
    });
    return true;
  }

  ensureContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.audioCtx.currentTime);
      if (this.audioCtx.createAnalyser) {
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.8;
      }
      this.setupAcousticChain();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  getAnalyserData() {
    if (!this.analyser) return null;
    const bufferLength = this.analyser.frequencyBinCount;
    const freqData = new Uint8Array(bufferLength);
    const timeData = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(freqData);
    this.analyser.getByteTimeDomainData(timeData);
    return { freqData, timeData, bufferLength };
  }

  createNoiseBuffer(seconds = 5) {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      // Pink / Brown noise synthesis
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Gain compensation
    }
    return buffer;
  }

  createPinkNoiseBuffer(seconds = 4) {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  startTrack(name, volume = 0.3, pan = 0, fadeDuration = 0.8) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.nodes.has(name)) return true;

    const initialVolume = this.trackVolumes[name] !== undefined ? this.trackVolumes[name] : volume;
    this.trackVolumes[name] = initialVolume;
    const initialPan = this.trackPans[name] !== undefined ? this.trackPans[name] : pan;
    this.trackPans[name] = initialPan;

    const trackGain = ctx.createGain();
    const now = ctx.currentTime;
    if (fadeDuration > 0 && trackGain.gain.linearRampToValueAtTime) {
      trackGain.gain.setValueAtTime(0.0001, now);
      trackGain.gain.linearRampToValueAtTime(initialVolume, now + fadeDuration);
    } else {
      trackGain.gain.setValueAtTime(initialVolume, now);
    }

    let distanceFilter = null;
    if (ctx.createBiquadFilter) {
      distanceFilter = ctx.createBiquadFilter();
      distanceFilter.type = "lowpass";
      const initialCoords = this.getTrackCoordinates(name);
      const cutoff = this.calculateDistanceCutoff(initialCoords.y);
      distanceFilter.frequency.setValueAtTime(cutoff, ctx.currentTime);
      distanceFilter.Q.setValueAtTime(0.7, ctx.currentTime);
    }

    let elevationFilter = null;
    if (ctx.createBiquadFilter) {
      elevationFilter = ctx.createBiquadFilter();
      const elevConfig = ELEVATION_PRESETS[this.elevationModel] || ELEVATION_PRESETS.ear_level;
      elevationFilter.type = elevConfig.filterType;
      elevationFilter.frequency.setValueAtTime(elevConfig.frequency, ctx.currentTime);
      if (elevationFilter.gain?.setValueAtTime) {
        elevationFilter.gain.setValueAtTime(elevConfig.gain, ctx.currentTime);
      }
      if (elevationFilter.Q?.setValueAtTime) {
        elevationFilter.Q.setValueAtTime(elevConfig.Q, ctx.currentTime);
      }
    }

    let proximityFilter = null;
    if (ctx.createBiquadFilter) {
      proximityFilter = ctx.createBiquadFilter();
      proximityFilter.type = "lowshelf";
      proximityFilter.frequency.setValueAtTime(140, ctx.currentTime);
      const initialCoords = this.getTrackCoordinates(name);
      const proxGain = this.calculateProximityGain(initialCoords.y);
      if (proximityFilter.gain?.setValueAtTime) {
        proximityFilter.gain.setValueAtTime(proxGain, ctx.currentTime);
      }
    }

    let panner = null;
    let lastNode = trackGain;
    if (distanceFilter) {
      lastNode.connect(distanceFilter);
      lastNode = distanceFilter;
    }
    if (elevationFilter) {
      lastNode.connect(elevationFilter);
      lastNode = elevationFilter;
    }
    if (proximityFilter) {
      lastNode.connect(proximityFilter);
      lastNode = proximityFilter;
    }

    if (ctx.createStereoPanner) {
      panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, initialPan)), ctx.currentTime);
      lastNode.connect(panner);
      panner.connect(this.masterGain);
    } else {
      lastNode.connect(this.masterGain);
    }

    // Procedural Binaural Beat Synthesis (Theta 6Hz, Alpha 10Hz, or Gamma 40Hz)
    if (name === "binaural_theta" || name === "binaural_alpha" || name === "binaural_gamma") {
      const freqConfig = this.binauralFrequencies[name] || {
        base: name === "binaural_theta" ? 196 : name === "binaural_alpha" ? 210 : 220,
        diff: name === "binaural_theta" ? 6 : name === "binaural_alpha" ? 10 : 40,
      };
      const baseFreq = freqConfig.base;
      const diffFreq = freqConfig.diff;

      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      oscL.type = "sine";
      oscR.type = "sine";
      oscL.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      oscR.frequency.setValueAtTime(baseFreq + diffFreq, ctx.currentTime);

      if (ctx.createStereoPanner) {
        const panL = ctx.createStereoPanner();
        const panR = ctx.createStereoPanner();
        panL.pan.setValueAtTime(-1, ctx.currentTime);
        panR.pan.setValueAtTime(1, ctx.currentTime);
        oscL.connect(panL);
        oscR.connect(panR);
        panL.connect(trackGain);
        panR.connect(trackGain);
      } else {
        oscL.connect(trackGain);
        oscR.connect(trackGain);
      }

      oscL.start();
      oscR.start();

      this._registerTrack(
        name,
        {
          sources: [oscL, oscR],
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural ASMR Mechanical Keyboard Typing Track
    if (name === "keyboard") {
      let active = true;
      const playKey = () => {
        if (!active) return;
        this.playSingleKeyPress(trackGain);
        const isPause = Math.random() < 0.12;
        const delay = isPause ? 600 + Math.random() * 500 : 90 + Math.random() * 140;
        timerId = window.setTimeout(playKey, delay);
      };
      let timerId = window.setTimeout(playKey, 120);

      this._registerTrack(
        name,
        {
          timerId,
          stopTimer: () => {
            active = false;
            window.clearTimeout(timerId);
          },
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural ASMR Pencil Sketching / Writing Track
    if (name === "pencil") {
      const noiseBuffer = this.createNoiseBuffer(3);
      if (!noiseBuffer) return false;
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const hpFilter = ctx.createBiquadFilter();
      hpFilter.type = "highpass";
      hpFilter.frequency.setValueAtTime(2200, ctx.currentTime);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(2.6, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.5, ctx.currentTime);

      const strokeGain = ctx.createGain();
      strokeGain.gain.setValueAtTime(0.5, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(strokeGain.gain);

      noiseSource.connect(hpFilter);
      hpFilter.connect(strokeGain);
      strokeGain.connect(trackGain);

      noiseSource.start();
      lfo.start();

      this._registerTrack(
        name,
        {
          source: noiseSource,
          lfo,
          filter: hpFilter,
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural Lo-Fi Vinyl Turntable (Hiss + Analog Groove Micro-Crackles)
    if (name === "vinyl") {
      // 1. Continuous Surface Friction Hiss & Turntable Contact
      const hissBuffer = this.createPinkNoiseBuffer(4);
      if (!hissBuffer) return false;
      const hissSource = ctx.createBufferSource();
      hissSource.buffer = hissBuffer;
      hissSource.loop = true;

      // Warm bandpass capturing vinyl needle contact
      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = "bandpass";
      hissFilter.frequency.setValueAtTime(1600, ctx.currentTime);
      hissFilter.Q.setValueAtTime(1.1, ctx.currentTime);

      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime(0.35, ctx.currentTime);

      hissSource.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(trackGain);
      hissSource.start();

      // 2. Procedural Dust Pops & Crackles Scheduler
      let active = true;
      let timerId = null;

      const scheduleCrackle = () => {
        if (!active) return;
        const now = ctx.currentTime;

        try {
          const clickOsc = ctx.createOscillator();
          const clickGain = ctx.createGain();
          const clickFilter = ctx.createBiquadFilter();

          clickFilter.type = "bandpass";
          clickFilter.frequency.setValueAtTime(2800 + Math.random() * 1800, now);
          clickFilter.Q.setValueAtTime(3.8, now);

          clickOsc.type = Math.random() < 0.5 ? "triangle" : "square";
          clickOsc.frequency.setValueAtTime(120 + Math.random() * 450, now);

          const clickVol = (0.08 + Math.random() * 0.16) * (Math.random() < 0.15 ? 1.8 : 1.0);
          clickGain.gain.setValueAtTime(0.0001, now);
          clickGain.gain.linearRampToValueAtTime(clickVol, now + 0.001);
          clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

          clickOsc.connect(clickFilter);
          clickFilter.connect(clickGain);
          clickGain.connect(trackGain);

          clickOsc.start(now);
          clickOsc.stop(now + 0.025);
        } catch {}

        const isCluster = Math.random() < 0.22;
        const delay = isCluster ? 45 + Math.random() * 75 : 140 + Math.random() * 380;
        timerId = window.setTimeout(scheduleCrackle, delay);
      };

      timerId = window.setTimeout(scheduleCrackle, 80);

      this._registerTrack(
        name,
        {
          source: hissSource,
          filter: hissFilter,
          timerId,
          stopTimer: () => {
            active = false;
            window.clearTimeout(timerId);
          },
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural ASMR Night Crickets Stridulation Track
    if (name === "crickets") {
      let active = true;
      let timerId = null;
      const playChirp = () => {
        if (!active) return;
        this.playCricketChirpBurst(trackGain);
        const isDouble = Math.random() < 0.28;
        const delay = isDouble ? 240 + Math.random() * 90 : 850 + Math.random() * 950;
        timerId = window.setTimeout(playChirp, delay);
      };
      timerId = window.setTimeout(playChirp, 100);

      this._registerTrack(
        name,
        {
          timerId,
          stopTimer: () => {
            active = false;
            window.clearTimeout(timerId);
          },
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural Pink Noise (1/f Power Spectrum)
    if (name === "pink_noise") {
      const pinkBuffer = this.createPinkNoiseBuffer(4);
      if (!pinkBuffer) return false;
      const pinkSource = ctx.createBufferSource();
      pinkSource.buffer = pinkBuffer;
      pinkSource.loop = true;

      const lpFilter = ctx.createBiquadFilter();
      lpFilter.type = "lowpass";
      lpFilter.frequency.setValueAtTime(3200, ctx.currentTime);

      pinkSource.connect(lpFilter);
      lpFilter.connect(trackGain);
      pinkSource.start();

      this._registerTrack(
        name,
        {
          source: pinkSource,
          filter: lpFilter,
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural Ocean Waves with Dual-Harmonic Tidal Swell & Stereo Migration
    if (name === "ocean_waves") {
      const waveBuffer = this.createPinkNoiseBuffer(4);
      if (!waveBuffer) return false;
      const waveSource = ctx.createBufferSource();
      waveSource.buffer = waveBuffer;
      waveSource.loop = true;

      // 1. Deep Oceanic Body (lowpass filter)
      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = "lowpass";
      waveFilter.frequency.setValueAtTime(360, ctx.currentTime);
      waveFilter.Q.setValueAtTime(2.2, ctx.currentTime);

      // Primary Tidal Swell LFO (0.05 Hz deep rhythmic breathing surge)
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.05, ctx.currentTime);

      const lfoFilterGain = ctx.createGain();
      lfoFilterGain.gain.setValueAtTime(300, ctx.currentTime);
      lfo.connect(lfoFilterGain);
      lfoFilterGain.connect(waveFilter.frequency);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.55, ctx.currentTime);
      const lfoVolumeGain = ctx.createGain();
      lfoVolumeGain.gain.setValueAtTime(0.35, ctx.currentTime);
      lfo.connect(lfoVolumeGain);
      lfoVolumeGain.connect(waveGain.gain);

      waveSource.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(trackGain);

      // 2. Surf Spray & Whitecap Foam (bandpass froth layer)
      const foamFilter = ctx.createBiquadFilter();
      foamFilter.type = "bandpass";
      foamFilter.frequency.setValueAtTime(1600, ctx.currentTime);
      foamFilter.Q.setValueAtTime(1.8, ctx.currentTime);

      const foamGain = ctx.createGain();
      foamGain.gain.setValueAtTime(0.12, ctx.currentTime);

      // Secondary Crest Froth LFO (0.11 Hz staggered wave crest breaker)
      const foamLfo = ctx.createOscillator();
      foamLfo.type = "triangle";
      foamLfo.frequency.setValueAtTime(0.11, ctx.currentTime);

      const foamLfoGain = ctx.createGain();
      foamLfoGain.gain.setValueAtTime(0.09, ctx.currentTime);
      foamLfo.connect(foamLfoGain);
      foamLfoGain.connect(foamGain.gain);

      waveSource.connect(foamFilter);
      foamFilter.connect(foamGain);
      foamGain.connect(trackGain);

      // 3. Binaural Tidal Swell Stereo Pan Migration
      let panLfo = null;
      if (this.tidalSurge && panner?.pan) {
        panLfo = ctx.createOscillator();
        panLfo.type = "sine";
        panLfo.frequency.setValueAtTime(0.05, ctx.currentTime);

        const panLfoGain = ctx.createGain();
        panLfoGain.gain.setValueAtTime(0.28, ctx.currentTime);

        panLfo.connect(panLfoGain);
        panLfoGain.connect(panner.pan);
        panLfo.start();
      }

      waveSource.start();
      lfo.start();
      foamLfo.start();

      const allLfos = [lfo, foamLfo];
      if (panLfo) allLfos.push(panLfo);

      this._registerTrack(
        name,
        {
          source: waveSource,
          lfo,
          lfos: allLfos,
          filter: waveFilter,
          gain: trackGain,
          panner,
          volume,
          pan: initialPan,
        },
        distanceFilter,
        elevationFilter,
        proximityFilter,
      );
      return true;
    }

    // Procedural Noise-based Ambient Sound Synthesis
    const noiseBuffer = this.createNoiseBuffer(4);
    if (!noiseBuffer) return false;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();

    switch (name) {
      case "rain":
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        break;
      case "wind":
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(350, ctx.currentTime);
        filter.Q.setValueAtTime(2.0, ctx.currentTime);
        break;
      case "campfire":
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(450, ctx.currentTime);
        break;
      case "brown_noise":
      default:
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(250, ctx.currentTime);
        break;
    }

    noiseSource.connect(filter);
    filter.connect(trackGain);
    noiseSource.start();

    this._registerTrack(
      name,
      {
        source: noiseSource,
        filter,
        gain: trackGain,
        panner,
        volume,
        pan: initialPan,
      },
      distanceFilter,
      elevationFilter,
      proximityFilter,
    );
    return true;
  }

  _registerTrack(name, trackNode, distanceFilter = null, elevationFilter = null, proximityFilter = null) {
    if (distanceFilter) {
      trackNode.distanceFilter = distanceFilter;
    }
    if (elevationFilter) {
      trackNode.elevationFilter = elevationFilter;
    }
    if (proximityFilter) {
      trackNode.proximityFilter = proximityFilter;
    }
    this.nodes.set(name, trackNode);
    if (this.orbitingBreeze) {
      this._attachOrbitLfo(name, trackNode);
    }
  }

  _attachOrbitLfo(trackName, trackNode) {
    if (!this.audioCtx || !trackNode || !trackNode.panner || !this.audioCtx.createOscillator) {
      return;
    }
    if (this.orbitLfoMap.has(trackName)) {
      return;
    }

    try {
      const lfo = this.audioCtx.createOscillator();
      lfo.type = "sine";
      const trackIndex = Array.from(this.nodes.keys()).indexOf(trackName);
      const freqOffset = 1 + (trackIndex % 5) * 0.15;
      const freq = (this.orbitBreezeOptions.speed || 0.04) * freqOffset;
      if (lfo.frequency?.setValueAtTime) {
        lfo.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      }

      const lfoGain = this.audioCtx.createGain();
      const depth = Math.max(0.1, Math.min(0.95, this.orbitBreezeOptions.depth || 0.6));
      if (lfoGain.gain?.setValueAtTime) {
        lfoGain.gain.setValueAtTime(depth, this.audioCtx.currentTime);
      }

      lfo.connect(lfoGain);
      if (trackNode.panner.pan && lfoGain.connect) {
        lfoGain.connect(trackNode.panner.pan);
      }
      if (lfo.start) lfo.start();

      this.orbitLfoMap.set(trackName, { lfo, lfoGain });
    } catch {}
  }

  _detachOrbitLfo(trackName) {
    const entry = this.orbitLfoMap.get(trackName);
    if (!entry) return;
    try {
      if (entry.lfo) {
        if (entry.lfo.stop) entry.lfo.stop();
        if (entry.lfo.disconnect) entry.lfo.disconnect();
      }
      if (entry.lfoGain && entry.lfoGain.disconnect) {
        entry.lfoGain.disconnect();
      }
    } catch {}
    this.orbitLfoMap.delete(trackName);

    const track = this.nodes.get(trackName);
    if (track && track.panner && this.audioCtx) {
      const staticPan = this.trackPans[trackName] !== undefined ? this.trackPans[trackName] : track.pan || 0;
      try {
        if (track.panner.pan?.setValueAtTime) {
          track.panner.pan.setValueAtTime(staticPan, this.audioCtx.currentTime);
        }
      } catch {}
    }
  }

  cleanupTrack(track) {
    if (!track) return;
    try {
      if (track.stopTimer) track.stopTimer();
      if (track.lfo) {
        try {
          track.lfo.stop();
          track.lfo.disconnect();
        } catch {}
      }
      if (track.lfos) {
        track.lfos.forEach((l) => {
          try {
            l.stop();
            l.disconnect();
          } catch {}
        });
      }
      if (track.source) {
        track.source.stop();
        track.source.disconnect();
      }
      if (track.sources) {
        track.sources.forEach((s) => {
          s.stop();
          s.disconnect();
        });
      }
      if (track.filter) track.filter.disconnect();
      if (track.distanceFilter) track.distanceFilter.disconnect();
      if (track.elevationFilter) track.elevationFilter.disconnect();
      if (track.proximityFilter) track.proximityFilter.disconnect();
      if (track.gain) track.gain.disconnect();
      if (track.panner) track.panner.disconnect();
    } catch {}
  }

  stopTrack(name, fadeDuration = 0.8) {
    const track = this.nodes.get(name);
    if (!track) return false;

    this._detachOrbitLfo(name);
    this.nodes.delete(name);

    const ctx = this.audioCtx;
    if (ctx && track.gain && fadeDuration > 0 && track.gain.gain.linearRampToValueAtTime) {
      const now = ctx.currentTime;
      try {
        track.gain.gain.setValueAtTime(track.gain.gain.value, now);
        track.gain.gain.linearRampToValueAtTime(0.0001, now + fadeDuration);
      } catch {}
      window.setTimeout(
        () => {
          this.cleanupTrack(track);
        },
        fadeDuration * 1000 + 40,
      );
      return true;
    }

    this.cleanupTrack(track);
    return true;
  }

  playSingleKeyPress(targetGain = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const clickFilter = ctx.createBiquadFilter();

      const freq = 1200 + Math.random() * 800;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.035);

      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(1400, now);
      clickFilter.Q.setValueAtTime(1.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(clickFilter);
      clickFilter.connect(gain);
      gain.connect(targetGain || this.masterGain);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch {}
  }

  playCricketChirpBurst(targetGain = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const pulses = 3 + Math.floor(Math.random() * 2);
      const pulseLen = 0.016;
      const pulseGap = 0.014;
      const baseFreq = 4700 + (Math.random() - 0.5) * 200;

      for (let i = 0; i < pulses; i++) {
        const pulseStart = now + i * (pulseLen + pulseGap);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(baseFreq, pulseStart);
        filter.Q.setValueAtTime(5.5, pulseStart);

        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, pulseStart);

        const peakGain = 0.22 + Math.random() * 0.12;
        gain.gain.setValueAtTime(0.0001, pulseStart);
        gain.gain.linearRampToValueAtTime(peakGain, pulseStart + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, pulseStart + pulseLen);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(targetGain || this.masterGain);

        osc.start(pulseStart);
        osc.stop(pulseStart + pulseLen + 0.01);
      }
    } catch {}
  }

  setTrackVolume(name, volume, rampDuration = 0.3) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.trackVolumes[name] = clamped;
    const track = this.nodes.get(name);
    if (!track || !this.audioCtx) return true;
    track.volume = clamped;
    if (rampDuration > 0 && track.gain?.gain?.linearRampToValueAtTime) {
      try {
        const now = this.audioCtx.currentTime;
        track.gain.gain.setValueAtTime(track.gain.gain.value, now);
        track.gain.gain.linearRampToValueAtTime(clamped, now + rampDuration);
      } catch {
        track.gain.gain.setValueAtTime(clamped, this.audioCtx.currentTime);
      }
    } else if (track.gain?.gain) {
      track.gain.gain.setValueAtTime(clamped, this.audioCtx.currentTime);
    }
    return true;
  }

  getTrackVolume(name) {
    if (this.trackVolumes[name] !== undefined) {
      return this.trackVolumes[name];
    }
    const track = this.nodes.get(name);
    return track ? track.volume : 0.3;
  }

  setTrackPan(name, pan) {
    const clamped = Math.max(-1, Math.min(1, Number(pan) || 0));
    this.trackPans[name] = clamped;
    const track = this.nodes.get(name);
    if (!track || !this.audioCtx || !track.panner) return true;
    track.pan = clamped;
    const effPan = this.getEffectiveTrackPan(name);
    track.panner.pan.setValueAtTime(effPan, this.audioCtx.currentTime);
    return true;
  }

  getTrackPan(name) {
    if (this.trackPans[name] !== undefined) {
      return this.trackPans[name];
    }
    const track = this.nodes.get(name);
    return track && track.panner ? track.panner.pan.value : 0;
  }

  getCurrentTrackPans() {
    const pans = {};
    for (const name of this.getActiveTracks()) {
      pans[name] = this.getTrackPan(name);
    }
    return pans;
  }

  applySpatialScenario(scenarioKey = "cabin_realism") {
    const scenario = SPATIAL_SCENARIOS[scenarioKey];
    if (!scenario) return false;
    this.currentSpatialScenario = scenarioKey;
    for (const [name, panVal] of Object.entries(scenario.pans)) {
      this.setTrackPan(name, panVal);
      this.trackCoordinates[name] = { x: panVal, y: 0.4 };
    }
    return true;
  }

  getSpatialScenarios() {
    return Object.values(SPATIAL_SCENARIOS);
  }

  calculateDistanceCutoff(y = 0.5) {
    if (!this.distanceDamping) return 20000;
    const clampedY = Math.max(0, Math.min(1, Number(y ?? 0.5)));
    if (this.distanceModel === "intimate") {
      return Math.round(4800 + clampedY * 15200);
    } else if (this.distanceModel === "deep_space") {
      return Math.round(1600 + clampedY * 18400);
    }
    return Math.round(2600 + clampedY * 17400);
  }

  calculateDistanceGain(y = 0.5) {
    if (!this.distanceDamping) return 1.0;
    const clampedY = Math.max(0, Math.min(1, Number(y ?? 0.5)));
    if (this.distanceModel === "intimate") {
      return Math.round((0.6 + 0.4 * Math.pow(clampedY, 0.8)) * 1000) / 1000;
    } else if (this.distanceModel === "deep_space") {
      return Math.round((0.15 + 0.85 * Math.pow(clampedY, 1.8)) * 1000) / 1000;
    }
    return Math.round((0.35 + 0.65 * Math.pow(clampedY, 1.2)) * 1000) / 1000;
  }

  setDistanceModel(model) {
    if (!DISTANCE_MODELS[model]) return this.distanceModel;
    this.distanceModel = model;
    if (this.audioCtx) {
      for (const [name, track] of this.nodes.entries()) {
        if (track && track.distanceFilter && track.distanceFilter.frequency) {
          const coords = this.getTrackCoordinates(name);
          const cutoff = this.calculateEffectiveCutoff(name, coords.y);
          track.distanceFilter.frequency.setValueAtTime(cutoff, this.audioCtx.currentTime);
        }
      }
    }
    return this.distanceModel;
  }

  getDistanceModel() {
    return this.distanceModel;
  }

  setElevationModel(model) {
    if (!ELEVATION_PRESETS[model]) return this.elevationModel;
    this.elevationModel = model;
    this.updateTrackElevationFilters();
    return this.elevationModel;
  }

  getElevationModel() {
    return this.elevationModel;
  }

  updateTrackElevationFilters() {
    if (!this.audioCtx) return;
    const config = ELEVATION_PRESETS[this.elevationModel] || ELEVATION_PRESETS.ear_level;
    const now = this.audioCtx.currentTime;
    for (const [, track] of this.nodes.entries()) {
      if (track && track.elevationFilter) {
        track.elevationFilter.type = config.filterType;
        track.elevationFilter.frequency.setValueAtTime(config.frequency, now);
        if (track.elevationFilter.gain?.setValueAtTime) {
          track.elevationFilter.gain.setValueAtTime(config.gain, now);
        }
        if (track.elevationFilter.Q?.setValueAtTime) {
          track.elevationFilter.Q.setValueAtTime(config.Q, now);
        }
      }
    }
  }

  calculateProximityGain(distance) {
    if (!this.proximityEffect) return 0;
    const d = Math.max(0, Math.min(1, Number(distance) || 0));
    // Acoustic proximity effect: steep warmth boost (0dB up to +4.5dB) when close to listener
    if (d <= 0.45) return 0;
    const t = (d - 0.45) / 0.55;
    return Math.round(t * t * 4.5 * 10) / 10;
  }

  isProximityEffect() {
    return Boolean(this.proximityEffect);
  }

  setProximityEffect(enabled) {
    this.proximityEffect = Boolean(enabled);
    this.updateTrackProximityFilters();
    return this.proximityEffect;
  }

  updateTrackProximityFilters() {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    for (const [name, track] of this.nodes.entries()) {
      if (track && track.proximityFilter && track.proximityFilter.gain?.setValueAtTime) {
        const coords = this.getTrackCoordinates(name);
        const gain = this.calculateProximityGain(coords.y);
        track.proximityFilter.gain.setValueAtTime(gain, now);
      }
    }
  }

  setDistanceDamping(enabled) {
    this.distanceDamping = Boolean(enabled);
    if (this.audioCtx) {
      for (const [name, track] of this.nodes.entries()) {
        if (track && track.distanceFilter && track.distanceFilter.frequency) {
          const coords = this.getTrackCoordinates(name);
          const cutoff = this.calculateEffectiveCutoff(name, coords.y);
          track.distanceFilter.frequency.setValueAtTime(cutoff, this.audioCtx.currentTime);
        }
      }
    }
    return this.distanceDamping;
  }

  isDistanceDamping() {
    return this.distanceDamping;
  }

  getStageRotation() {
    return this.stageRotation;
  }

  setStageRotation(rotRad) {
    this.stageRotation = Number(rotRad) || 0;
    if (this.audioCtx) {
      for (const [name, track] of this.nodes.entries()) {
        const effPan = this.getEffectiveTrackPan(name);
        if (track && track.panner && track.panner.pan?.setValueAtTime) {
          track.panner.pan.setValueAtTime(effPan, this.audioCtx.currentTime);
        }
        if (track && track.distanceFilter && track.distanceFilter.frequency?.setValueAtTime) {
          const coords = this.getTrackCoordinates(name);
          const cutoff = this.calculateEffectiveCutoff(name, coords.y);
          track.distanceFilter.frequency.setValueAtTime(cutoff, this.audioCtx.currentTime);
        }
      }
    }
    return this.stageRotation;
  }

  getEffectiveTrackPan(name) {
    const pan = this.getTrackPan(name);
    const headOffset = this.headTrackingEnabled && this.dynamicHeadYaw ? -this.dynamicHeadYaw : 0;
    if (!this.stageRotation && !headOffset) return pan;
    const baseAngle = (pan * Math.PI) / 2.5;
    const rotatedAngle = baseAngle + this.stageRotation + headOffset;
    return Math.max(-1, Math.min(1, Math.round(Math.sin(rotatedAngle) * 1000) / 1000));
  }

  calculateEffectiveCutoff(name, y = 0.5) {
    let cutoff = this.calculateDistanceCutoff(y);
    const headOffset = this.headTrackingEnabled && this.dynamicHeadYaw ? -this.dynamicHeadYaw : 0;
    if (!this.stageRotation && !headOffset) return cutoff;
    const pan = this.getTrackPan(name);
    const baseAngle = (pan * Math.PI) / 2.5;
    const rotatedAngle = baseAngle + this.stageRotation + headOffset;
    if (Math.cos(rotatedAngle) < 0) {
      cutoff = Math.min(cutoff, 5800);
    }
    return cutoff;
  }

  setDynamicHeadYaw(yawRad) {
    const clamped = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, Number(yawRad) || 0));
    this.dynamicHeadYaw = clamped;
    this.updateDynamicHeadCompensation();
    return this.dynamicHeadYaw;
  }

  getDynamicHeadYaw() {
    return this.dynamicHeadYaw || 0;
  }

  isHeadTrackingEnabled() {
    return Boolean(this.headTrackingEnabled);
  }

  setHeadTrackingEnabled(enabled) {
    this.headTrackingEnabled = Boolean(enabled);
    if (!this.headTrackingEnabled) {
      this.dynamicHeadYaw = 0;
    }
    this.updateDynamicHeadCompensation();
    return this.headTrackingEnabled;
  }

  updateDynamicHeadCompensation() {
    if (!this.audioCtx) return;
    for (const [name, track] of this.nodes.entries()) {
      const effPan = this.getEffectiveTrackPan(name);
      if (track && track.panner && track.panner.pan?.setValueAtTime) {
        track.panner.pan.setValueAtTime(effPan, this.audioCtx.currentTime);
      }
      if (track && track.distanceFilter && track.distanceFilter.frequency?.setValueAtTime) {
        const coords = this.getTrackCoordinates(name);
        const cutoff = this.calculateEffectiveCutoff(name, coords.y);
        track.distanceFilter.frequency.setValueAtTime(cutoff, this.audioCtx.currentTime);
      }
    }
  }

  setTrackCoordinates(name, { x = 0, y = 0.5 } = {}) {
    const clampedX = Math.max(-1, Math.min(1, Number(x) || 0));
    const clampedY = Math.max(0, Math.min(1, Number(y ?? 0.5)));
    this.trackCoordinates[name] = { x: clampedX, y: clampedY };
    this.setTrackPan(name, clampedX);

    const track = this.nodes.get(name);
    if (track && track.distanceFilter && this.audioCtx && track.distanceFilter.frequency) {
      const cutoff = this.calculateEffectiveCutoff(name, clampedY);
      track.distanceFilter.frequency.setValueAtTime(cutoff, this.audioCtx.currentTime);
    }
    if (track && track.proximityFilter && this.audioCtx && track.proximityFilter.gain?.setValueAtTime) {
      const proxGain = this.calculateProximityGain(clampedY);
      track.proximityFilter.gain.setValueAtTime(proxGain, this.audioCtx.currentTime);
    }

    return { ...this.trackCoordinates[name] };
  }

  getTrackCoordinates(name) {
    if (this.trackCoordinates[name]) {
      return { ...this.trackCoordinates[name] };
    }
    const currentPan = this.getTrackPan(name);
    return { x: currentPan, y: 0.4 };
  }

  getAllTrackCoordinates() {
    const coords = {};
    for (const name of AMBIENT_SOUND_TYPES) {
      coords[name] = this.getTrackCoordinates(name);
    }
    return coords;
  }

  getDominantTrackPan() {
    const activeTracks = this.getActiveTracks();
    if (!activeTracks || activeTracks.length === 0) return 0;
    let weightedPan = 0;
    let totalVol = 0;
    for (const name of activeTracks) {
      const vol = this.getTrackVolume(name);
      const pan = this.getEffectiveTrackPan(name);
      if (vol > 0.001) {
        weightedPan += pan * vol;
        totalVol += vol;
      }
    }
    if (totalVol <= 0.001) return 0;
    const dominant = weightedPan / totalVol;
    return Math.max(-1, Math.min(1, Math.round(dominant * 100) / 100));
  }

  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.audioCtx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.audioCtx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.audioCtx.currentTime);
    }
    return this.isMuted;
  }

  duck(targetRatio = 0.25, duration = 0.8) {
    if (!this.audioCtx || !this.masterGain || this.isMuted) return;
    const now = this.audioCtx.currentTime;
    const target = Math.max(0, this.masterVolume * targetRatio);
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(target, now + Math.max(0.05, duration));
    } catch {}
  }

  unduck(duration = 0.8) {
    if (!this.audioCtx || !this.masterGain || this.isMuted) return;
    const now = this.audioCtx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(this.masterVolume, now + Math.max(0.05, duration));
    } catch {}
  }

  getActiveTracks() {
    return Array.from(this.nodes.keys());
  }

  getCurrentTrackMix() {
    const mix = {};
    for (const name of this.getActiveTracks()) {
      mix[name] = this.getTrackVolume(name);
    }
    return mix;
  }

  applyTrackMix(tracksObj, pansObj = {}, crossfadeDuration = 0.8) {
    if (!tracksObj || typeof tracksObj !== "object") return [];
    const targetTracks = new Set(
      Object.entries(tracksObj)
        .filter(([, vol]) => Number.isFinite(Number(vol)) && Number(vol) > 0)
        .map(([name]) => name),
    );

    // Fade out tracks that are not part of the new mix
    for (const name of Array.from(this.nodes.keys())) {
      if (!targetTracks.has(name)) {
        this.stopTrack(name, crossfadeDuration);
      }
    }

    // Adjust or start tracks in the new mix
    for (const [trackName, vol] of Object.entries(tracksObj)) {
      const numVol = Number(vol);
      if (Number.isFinite(numVol) && numVol > 0) {
        const cleanVol = Math.max(0, Math.min(1, numVol > 1 ? numVol / 100 : numVol));
        this.trackVolumes[trackName] = cleanVol;
        if (pansObj && pansObj[trackName] !== undefined && Number.isFinite(Number(pansObj[trackName]))) {
          this.trackPans[trackName] = Math.max(-1, Math.min(1, Number(pansObj[trackName])));
        }
        if (this.nodes.has(trackName)) {
          this.setTrackVolume(trackName, cleanVol, crossfadeDuration);
          if (pansObj && pansObj[trackName] !== undefined) {
            this.setTrackPan(trackName, this.trackPans[trackName]);
          }
        } else {
          this.startTrack(trackName, cleanVol, this.trackPans[trackName] || 0, crossfadeDuration);
        }
      }
    }
    return this.getActiveTracks();
  }

  applyPreset(presetId) {
    const preset = SOUNDSCAPE_PRESETS[presetId];
    if (!preset) return [];

    if (preset.eq) {
      this.setMasterEQ(preset.eq);
    }
    if (preset.reverb) {
      this.setMasterReverb(preset.reverb);
    } else if (preset.acoustic) {
      this.applyAcousticPreset(preset.acoustic);
    }

    return this.applyTrackMix(preset.tracks, preset.pans);
  }

  stopAll(fadeDuration = 0.6) {
    for (const name of Array.from(this.nodes.keys())) {
      this.stopTrack(name, fadeDuration);
    }
  }

  /**
   * Set soundscape sleep timer with smooth auto-fadeout
   * @param {number} minutes - Duration in minutes (0 to cancel)
   * @returns {number} Initial remaining seconds
   */
  setSleepTimer(minutes) {
    this.clearSleepTimer();
    const mins = Math.max(0, Number(minutes) || 0);
    if (mins <= 0) return 0;

    this.sleepTimerDurationSec = Math.round(mins * 60);
    this.sleepTimerRemainingSec = this.sleepTimerDurationSec;

    this.sleepTimerInterval = setInterval(() => {
      if (this.sleepTimerRemainingSec > 0) {
        this.sleepTimerRemainingSec -= 1;
        this.onSleepTimerTick?.(this.sleepTimerRemainingSec);

        // Gentle volume fadeout during the final 60 seconds
        if (this.sleepTimerRemainingSec <= 60 && this.audioCtx && this.masterGain && !this.isMuted) {
          const fadeProgress = Math.max(0, this.sleepTimerRemainingSec / 60);
          const currentTargetVol = this.masterVolume * fadeProgress;
          const now = this.audioCtx.currentTime;
          try {
            this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
            this.masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, currentTargetVol), now + 0.95);
          } catch {}
        }

        if (this.sleepTimerRemainingSec <= 0) {
          this.clearSleepTimer();
          this.stopAll(1.2);
          if (this.audioCtx && this.masterGain) {
            setTimeout(() => {
              if (this.masterGain && !this.isMuted) {
                try {
                  this.masterGain.gain.setValueAtTime(this.masterVolume, this.audioCtx.currentTime);
                } catch {}
              }
            }, 1400);
          }
          this.onSleepTimerComplete?.();
        }
      }
    }, 1000);

    this.onSleepTimerTick?.(this.sleepTimerRemainingSec);
    return this.sleepTimerRemainingSec;
  }

  /**
   * Cancel and clear the soundscape sleep timer
   */
  clearSleepTimer() {
    if (this.sleepTimerInterval) {
      clearInterval(this.sleepTimerInterval);
      this.sleepTimerInterval = null;
    }
    const hadTimer = this.sleepTimerRemainingSec > 0;
    this.sleepTimerRemainingSec = 0;
    this.sleepTimerDurationSec = 0;
    if (hadTimer && this.audioCtx && this.masterGain && !this.isMuted) {
      try {
        this.masterGain.gain.setValueAtTime(this.masterVolume, this.audioCtx.currentTime);
      } catch {}
    }
    this.onSleepTimerTick?.(0);
  }

  /**
   * Get remaining sleep timer seconds
   * @returns {number}
   */
  getSleepTimerRemaining() {
    return this.sleepTimerRemainingSec;
  }

  /**
   * Check whether sleep timer is currently running
   * @returns {boolean}
   */
  isSleepTimerActive() {
    return this.sleepTimerRemainingSec > 0;
  }

  setOrbitingBreeze(enabled, options = {}) {
    this.orbitingBreeze = Boolean(enabled);
    if (options.speed !== undefined) {
      this.orbitBreezeOptions.speed = Math.max(0.01, Math.min(0.2, Number(options.speed) || 0.04));
    }
    if (options.depth !== undefined) {
      this.orbitBreezeOptions.depth = Math.max(0.1, Math.min(0.95, Number(options.depth) || 0.6));
    }

    if (this.orbitingBreeze) {
      for (const [name, track] of this.nodes.entries()) {
        this._attachOrbitLfo(name, track);
      }
    } else {
      for (const name of Array.from(this.orbitLfoMap.keys())) {
        this._detachOrbitLfo(name);
      }
    }
    return this.orbitingBreeze;
  }

  isOrbitingBreeze() {
    return this.orbitingBreeze;
  }

  getOrbitBreezeOptions() {
    return { ...this.orbitBreezeOptions };
  }

  setAtmosphereMode(mode) {
    const normalizedMode = mode === "shortBreak" || mode === "longBreak" || mode === "break" ? "break" : mode;
    if (normalizedMode !== "focus" && normalizedMode !== "break" && normalizedMode !== "neutral") return false;
    this.atmosphereMode = normalizedMode;
    if (!this.autoAtmosphereSync || !this.audioCtx) return true;

    const now = this.audioCtx.currentTime;
    const rampTime = 1.2;

    for (const [name, track] of this.nodes.entries()) {
      if (!track || !track.gain) continue;
      const userVol = this.trackVolumes[name] !== undefined ? this.trackVolumes[name] : track.volume || 0.3;
      let targetVol = userVol;

      if (normalizedMode === "break") {
        if (name.startsWith("binaural_") || name === "brown_noise" || name === "pink_noise") {
          targetVol = userVol * 0.4;
        } else if (name === "rain" || name === "ocean_waves") {
          targetVol = userVol * 0.7;
        }
      } else if (mode === "focus") {
        targetVol = userVol;
      }

      try {
        if (track.gain.gain?.linearRampToValueAtTime) {
          track.gain.gain.linearRampToValueAtTime(targetVol, now + rampTime);
        } else if (track.gain.gain?.setValueAtTime) {
          track.gain.gain.setValueAtTime(targetVol, now);
        }
      } catch {}
    }
    return true;
  }

  setAutoAtmosphereSync(enabled) {
    this.autoAtmosphereSync = Boolean(enabled);
    return this.autoAtmosphereSync;
  }

  isAutoAtmosphereSync() {
    return this.autoAtmosphereSync;
  }

  setTidalSurge(enabled) {
    this.tidalSurge = Boolean(enabled);
    return this.tidalSurge;
  }

  isTidalSurge() {
    return this.tidalSurge;
  }
}

const SOUNDSCAPE_TRACK_UNIT = Symbol("soundscapeTrackUnit");

function isPlainRecord(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function clampFiniteEq(value) {
  return Math.max(-12, Math.min(12, Math.round(value * 10) / 10));
}

/**
 * 將分享碼解碼後的 1–100 百分比音軌轉為 0–1 比例（避免 1% 誤判為 100%）
 * @param {Object} tracks
 * @returns {Object}
 */
export function soundscapeTracksToRatios(tracks) {
  const normalized = {};
  if (!isPlainRecord(tracks)) return normalized;
  AMBIENT_SOUND_TYPES.forEach((type) => {
    const val = tracks[type];
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      const pct = Math.max(0, Math.min(100, Math.round(val)));
      normalized[type] = Math.round(pct) / 100;
    }
  });
  return normalized;
}

/**
 * Encode a soundscape preset ({ name, tracks, pans }) into a compact, URL-safe string
 * @param {Object} preset
 * @returns {string}
 */
export function encodeSoundscapeCode(preset) {
  if (!isPlainRecord(preset)) return "";
  const rawName = typeof preset.name === "string" && preset.name.trim() ? preset.name : "自訂音景";
  const name = rawName.slice(0, 30);
  const cleanTracks = {};
  const cleanPans = {};

  if (isPlainRecord(preset.tracks)) {
    const validEntries = [];
    AMBIENT_SOUND_TYPES.forEach((type) => {
      const vol = preset.tracks[type];
      if (typeof vol === "number" && Number.isFinite(vol) && vol > 0) {
        validEntries.push([type, vol]);
      }
    });
    const isPercentScale =
      preset[SOUNDSCAPE_TRACK_UNIT] === "percent" ||
      preset.trackUnit === "percent" ||
      validEntries.some(([, vol]) => vol > 1);
    validEntries.forEach(([type, vol]) => {
      const pct = isPercentScale ? Math.round(vol) : Math.round(vol * 100);
      if (pct > 0) {
        cleanTracks[type] = Math.max(1, Math.min(100, pct));
      }
    });
  }

  if (isPlainRecord(preset.pans)) {
    AMBIENT_SOUND_TYPES.forEach((type) => {
      const pan = preset.pans[type];
      if (typeof pan === "number" && Number.isFinite(pan) && Math.abs(pan) > 0.01) {
        cleanPans[type] = Math.max(-1, Math.min(1, Math.round(pan * 100) / 100));
      }
    });
  }

  const cleanCoordinates = {};
  if (isPlainRecord(preset.coordinates)) {
    AMBIENT_SOUND_TYPES.forEach((type) => {
      const coord = preset.coordinates[type];
      if (coord && typeof coord === "object") {
        const x = Array.isArray(coord) ? coord[0] : coord.x;
        const y = Array.isArray(coord) ? coord[1] : coord.y;
        if (typeof x === "number" && Number.isFinite(x) && typeof y === "number" && Number.isFinite(y)) {
          cleanCoordinates[type] = [
            Math.max(-1, Math.min(1, Math.round(x * 100) / 100)),
            Math.max(0, Math.min(1, Math.round(y * 100) / 100)),
          ];
        }
      }
    });
  }

  if (Object.keys(cleanTracks).length === 0) return "";

  const payload = { n: name, t: cleanTracks, p: cleanPans };
  if (Object.keys(cleanCoordinates).length > 0) {
    payload.cd = cleanCoordinates;
  }
  if (preset.orbitingBreeze === true) {
    payload.ob = 1;
  }
  if (isPlainRecord(preset.eq)) {
    const bass = typeof preset.eq.bass === "number" && Number.isFinite(preset.eq.bass) ? preset.eq.bass : 0;
    const mid = typeof preset.eq.mid === "number" && Number.isFinite(preset.eq.mid) ? preset.eq.mid : 0;
    const treble = typeof preset.eq.treble === "number" && Number.isFinite(preset.eq.treble) ? preset.eq.treble : 0;
    payload.eq = {
      b: clampFiniteEq(bass),
      m: clampFiniteEq(mid),
      t: clampFiniteEq(treble),
    };
  }
  if (isPlainRecord(preset.reverb)) {
    const wetVal = typeof preset.reverb.wet === "number" && Number.isFinite(preset.reverb.wet) ? preset.reverb.wet : 0;
    const presetName =
      typeof preset.reverb.preset === "string" && preset.reverb.preset ? preset.reverb.preset : "bypass";
    payload.rv = {
      p: presetName.slice(0, 16),
      w: Math.max(0, Math.min(100, Math.round(wetVal * 100))),
    };
  }

  try {
    const jsonStr = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(jsonStr);
    let binStr = "";
    bytes.forEach((b) => (binStr += String.fromCharCode(b)));
    return "sc_" + btoa(binStr).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  } catch {
    return "";
  }
}

/**
 * Decode and validate a soundscape code into a clean preset object
 * @param {string} code
 * @returns {{ name: string, tracks: Object, pans: Object, eq?: Object, reverb?: Object, orbitingBreeze?: boolean } | null}
 */
export function decodeSoundscapeCode(code) {
  if (!code || typeof code !== "string") return null;
  const raw = code.trim().replace(/^sc_/, "").replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binStr = atob(raw);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    const jsonStr = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(jsonStr);
    if (!isPlainRecord(parsed)) return null;

    const rawName =
      typeof parsed.n === "string" ? parsed.n : typeof parsed.name === "string" ? parsed.name : "分享音景";
    const name = rawName.trim().slice(0, 30) || "分享音景";
    const tracks = {};
    const pans = {};

    const rawTracks = parsed.t !== undefined ? parsed.t : parsed.tracks;
    if (!isPlainRecord(rawTracks)) return null;
    for (const type of AMBIENT_SOUND_TYPES) {
      if (rawTracks[type] !== undefined) {
        const val = rawTracks[type];
        if (typeof val !== "number" || !Number.isFinite(val)) return null;
        if (val > 0) {
          tracks[type] = Math.max(1, Math.min(100, Math.round(val)));
        }
      }
    }

    const rawPans = parsed.p !== undefined ? parsed.p : parsed.pans;
    if (rawPans !== undefined && rawPans !== null) {
      if (!isPlainRecord(rawPans)) return null;
      for (const type of AMBIENT_SOUND_TYPES) {
        if (rawPans[type] !== undefined) {
          const val = rawPans[type];
          if (typeof val !== "number" || !Number.isFinite(val)) return null;
          pans[type] = Math.max(-1, Math.min(1, Math.round(val * 100) / 100));
        }
      }
    }

    let eq = null;
    const rawEq = parsed.eq !== undefined ? parsed.eq : parsed.e;
    if (rawEq !== undefined && rawEq !== null) {
      if (!isPlainRecord(rawEq)) return null;
      const readEqBand = (shortKey, longKey) => {
        const v = rawEq[shortKey] !== undefined ? rawEq[shortKey] : rawEq[longKey];
        if (v === undefined) return 0;
        if (typeof v !== "number" || !Number.isFinite(v)) return Number.NaN;
        return clampFiniteEq(v);
      };
      const bass = readEqBand("b", "bass");
      const mid = readEqBand("m", "mid");
      const treble = readEqBand("t", "treble");
      if (!Number.isFinite(bass) || !Number.isFinite(mid) || !Number.isFinite(treble)) return null;
      eq = { bass, mid, treble };
    }

    let reverb = null;
    const rawRv = parsed.rv !== undefined ? parsed.rv : parsed.reverb;
    if (rawRv !== undefined && rawRv !== null) {
      if (!isPlainRecord(rawRv)) return null;
      const rawPreset = rawRv.p !== undefined ? rawRv.p : rawRv.preset;
      if (rawPreset !== undefined && typeof rawPreset !== "string") return null;
      const p = rawPreset ?? "bypass";
      let wet = 0;
      if (rawRv.w !== undefined) {
        if (typeof rawRv.w !== "number" || !Number.isFinite(rawRv.w)) return null;
        wet = rawRv.w / 100;
      } else if (rawRv.wet !== undefined) {
        if (typeof rawRv.wet !== "number" || !Number.isFinite(rawRv.wet)) return null;
        wet = rawRv.wet;
      }
      reverb = {
        preset: ["bypass", "cabin", "library", "cathedral"].includes(p) ? p : "custom",
        wet: Math.max(0, Math.min(1, Math.round(wet * 100) / 100)),
      };
    }

    const orbitingBreeze = parsed.ob === 1 || parsed.ob === true || parsed.orbitingBreeze === true;

    const coordinates = {};
    const rawCoords = parsed.cd !== undefined ? parsed.cd : parsed.coordinates;
    if (rawCoords !== undefined && rawCoords !== null) {
      if (!isPlainRecord(rawCoords)) return null;
      for (const type of AMBIENT_SOUND_TYPES) {
        if (rawCoords[type] !== undefined) {
          const coord = rawCoords[type];
          if (!coord || typeof coord !== "object") return null;
          const x = Array.isArray(coord) ? coord[0] : coord.x;
          const y = Array.isArray(coord) ? coord[1] : coord.y;
          if (typeof x !== "number" || !Number.isFinite(x) || typeof y !== "number" || !Number.isFinite(y)) {
            return null;
          }
          coordinates[type] = {
            x: Math.max(-1, Math.min(1, Math.round(x * 100) / 100)),
            y: Math.max(0, Math.min(1, Math.round(y * 100) / 100)),
          };
        }
      }
    }

    if (Object.keys(tracks).length === 0) return null;
    const result = { name, tracks, pans, eq, reverb, orbitingBreeze };
    if (Object.keys(coordinates).length > 0) {
      result.coordinates = coordinates;
    }
    Object.defineProperty(result, SOUNDSCAPE_TRACK_UNIT, {
      value: "percent",
      enumerable: false,
    });
    return result;
  } catch {
    return null;
  }
}
