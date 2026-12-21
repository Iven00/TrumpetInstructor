/**
 * 銅管小號訓練教材 - Web Audio API 音色引擎
 * 模擬銅管小號音色：sawtooth 基音 + 泛音 + lowpass filter
 */

class TrumpetAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.isEnabled = true;
    this.volume = 0.8;
    this.isBbTrumpet = false;
    this.activeOscillators = [];
  }

  async init() {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      return;
    }

    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.audioContext.destination);
    
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  async resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    if (!enabled) {
      this.stopAll();
    }
  }

  setBbTrumpet(isBb) {
    this.isBbTrumpet = isBb;
  }

  midiToFrequency(midi) {
    const adjustedMidi = this.isBbTrumpet ? midi - 2 : midi;
    return 440 * Math.pow(2, (adjustedMidi - 69) / 12);
  }

  playNote(midi, duration) {
    if (!this.isEnabled || !this.audioContext) return;

    const frequency = this.midiToFrequency(midi);
    const now = this.audioContext.currentTime;

    const attackTime = 0.02;
    const decayTime = 0.05;
    const sustainLevel = 0.7;
    const releaseTime = 0.08;

    const noteGain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    filter.type = 'lowpass';
    filter.frequency.value = 2000 + (frequency * 1.5);
    filter.Q.value = 0.7;

    const oscillators = [];
    const harmonics = [
      { ratio: 1, gain: 1.0 },
      { ratio: 2, gain: 0.5 },
      { ratio: 3, gain: 0.25 },
      { ratio: 4, gain: 0.125 }
    ];

    harmonics.forEach(h => {
      const osc = this.audioContext.createOscillator();
      const oscGain = this.audioContext.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.value = frequency * h.ratio;
      oscGain.gain.value = h.gain * 0.15;
      
      osc.connect(oscGain);
      oscGain.connect(filter);
      oscillators.push({ osc, oscGain });
    });

    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(1, now + attackTime);
    noteGain.gain.linearRampToValueAtTime(sustainLevel, now + attackTime + decayTime);
    
    const sustainEnd = now + duration - releaseTime;
    if (sustainEnd > now + attackTime + decayTime) {
      noteGain.gain.setValueAtTime(sustainLevel, sustainEnd);
    }
    noteGain.gain.linearRampToValueAtTime(0, now + duration);

    oscillators.forEach(({ osc }) => {
      osc.start(now);
      osc.stop(now + duration + 0.1);
    });

    this.activeOscillators.push(...oscillators.map(o => o.osc));

    setTimeout(() => {
      oscillators.forEach(({ osc }) => {
        const idx = this.activeOscillators.indexOf(osc);
        if (idx > -1) this.activeOscillators.splice(idx, 1);
      });
    }, (duration + 0.2) * 1000);
  }

  playPreview(midi, durationMs = 800) {
    if (!this.audioContext) {
      this.init().then(() => {
        this.playNote(midi, durationMs / 1000);
      });
    } else {
      this.resume().then(() => {
        this.playNote(midi, durationMs / 1000);
      });
    }
  }

  stopAll() {
    this.activeOscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {}
    });
    this.activeOscillators = [];
  }

  getActualPitch(midi) {
    const adjustedMidi = this.isBbTrumpet ? midi - 2 : midi;
    return {
      midi: adjustedMidi,
      frequency: this.midiToFrequency(midi),
      noteName: this.midiToNoteName(adjustedMidi)
    };
  }

  midiToNoteName(midi) {
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const octave = Math.floor(midi / 12) - 1;
    const noteIndex = midi % 12;
    return noteNames[noteIndex] + octave;
  }
}

const trumpetAudio = new TrumpetAudioEngine();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TrumpetAudioEngine, trumpetAudio };
}
