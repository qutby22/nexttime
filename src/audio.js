// Web Audio API Soundscape Generator for Nature Pomodoro
class SoundscapeEngine {
  constructor() {
    this.ctx = null;
    this.tracks = {};
    this.masterGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMasterVolume(val) {
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  // Create Pink/Brown noise generator for rain/wind/waterfalls
  createNoiseBuffer(type = 'brown') {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // boost gain
      } else {
        // pink noise approximation
        output[i] = white * 0.5;
      }
    }
    return buffer;
  }

  startTrack(id, type, volume = 0.5) {
    this.init();
    if (this.tracks[id]) return; // already running

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
    gainNode.connect(this.masterGain);

    let sourceNode = null;

    if (type === 'rain') {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = this.createNoiseBuffer('brown');
      noiseSource.loop = true;
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;

      noiseSource.connect(filter);
      filter.connect(gainNode);
      noiseSource.start();
      sourceNode = noiseSource;
    } else if (type === 'birds') {
      // Procedural bird chirps using periodic oscillator bursts
      const osc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2500, this.ctx.currentTime);
      
      // LFO for chirp frequency modulation
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 8;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 500;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      
      osc.connect(bGain);
      bGain.connect(gainNode);
      osc.start();
      lfo.start();
      sourceNode = { stop: () => { osc.stop(); lfo.stop(); } };
    } else if (type === 'stream') {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = this.createNoiseBuffer('pink');
      noiseSource.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800;
      filter.Q.value = 3;

      noiseSource.connect(filter);
      filter.connect(gainNode);
      noiseSource.start();
      sourceNode = noiseSource;
    } else if (type === 'wind') {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = this.createNoiseBuffer('brown');
      noiseSource.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 300;

      noiseSource.connect(filter);
      filter.connect(gainNode);
      noiseSource.start();
      sourceNode = noiseSource;
    } else if (type === 'crickets') {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 4500;
      
      const mod = this.ctx.createOscillator();
      mod.frequency.value = 35; // rapid chirp modulation
      const modGain = this.ctx.createGain();
      modGain.gain.value = 1000;
      mod.connect(modGain);
      modGain.connect(osc.frequency);

      osc.connect(gainNode);
      osc.start();
      mod.start();
      sourceNode = { stop: () => { osc.stop(); mod.stop(); } };
    }

    this.tracks[id] = { source: sourceNode, gain: gainNode };
  }

  stopTrack(id) {
    if (this.tracks[id]) {
      if (this.tracks[id].source && typeof this.tracks[id].source.stop === 'function') {
        this.tracks[id].source.stop();
      }
      this.tracks[id].gain.disconnect();
      delete this.tracks[id];
    }
  }

  setVolume(id, volume) {
    if (this.tracks[id] && this.tracks[id].gain) {
      this.tracks[id].gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    }
  }

  playChime() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(1046.5, this.ctx.currentTime + 0.8);
    
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);
  }
}

export const soundEngine = new SoundscapeEngine();
