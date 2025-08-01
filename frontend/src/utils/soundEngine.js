// Terminal Sound Engine - Web Audio API
// Generates retro-style synthetic sounds perfect for terminal games

class TerminalSoundEngine {
  constructor() {
    this.audioContext = null;
    this.masterVolume = 0.3; // Keep volume reasonable
    this.enabled = true;
    
    // Initialize audio context on first user interaction
    this.initAudioContext();
  }

  async initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Handle audio context state
      if (this.audioContext.state === 'suspended') {
        // Will be resumed on first user interaction
        document.addEventListener('click', () => {
          if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
          }
        }, { once: true });
      }
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
      this.enabled = false;
    }
  }

  // Create oscillator with envelope
  createOscillator(frequency, type = 'sine', duration = 0.3) {
    if (!this.enabled || !this.audioContext) return null;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    oscillator.type = type;
    
    // ADSR Envelope
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(this.masterVolume, now + 0.01); // Attack
    gainNode.gain.exponentialRampToValueAtTime(this.masterVolume * 0.7, now + 0.1); // Decay
    gainNode.gain.setValueAtTime(this.masterVolume * 0.7, now + duration - 0.1); // Sustain
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration); // Release
    
    return { oscillator, gainNode };
  }

  // Shotgun blast sound
  playGunshot() {
    if (!this.enabled) return;
    
    const duration = 0.4;
    const now = this.audioContext.currentTime;
    
    // Low frequency explosion
    const bass = this.createOscillator(80, 'sawtooth', duration);
    if (bass) {
      bass.oscillator.frequency.exponentialRampToValueAtTime(40, now + duration);
      bass.oscillator.start(now);
      bass.oscillator.stop(now + duration);
    }
    
    // Mid frequency punch
    const mid = this.createOscillator(200, 'square', duration * 0.6);
    if (mid) {
      mid.gainNode.gain.setValueAtTime(this.masterVolume * 0.8, now);
      mid.oscillator.start(now);
      mid.oscillator.stop(now + duration * 0.6);
    }
    
    // High frequency crack
    const high = this.createOscillator(800, 'triangle', duration * 0.3);
    if (high) {
      high.gainNode.gain.setValueAtTime(this.masterVolume * 0.6, now);
      high.oscillator.frequency.exponentialRampToValueAtTime(400, now + duration * 0.3);
      high.oscillator.start(now);
      high.oscillator.stop(now + duration * 0.3);
    }
  }

  // Empty chamber click
  playClick() {
    if (!this.enabled) return;
    
    const duration = 0.15;
    const click = this.createOscillator(1200, 'square', duration);
    if (click) {
      click.gainNode.gain.setValueAtTime(this.masterVolume * 0.4, this.audioContext.currentTime);
      click.oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + duration);
      click.oscillator.start();
      click.oscillator.stop(this.audioContext.currentTime + duration);
    }
  }

  // Saw cutting sound
  playSaw() {
    if (!this.enabled) return;
    
    const duration = 0.8;
    const now = this.audioContext.currentTime;
    
    // Oscillating saw sound
    const saw1 = this.createOscillator(150, 'sawtooth', duration);
    const saw2 = this.createOscillator(155, 'sawtooth', duration);
    
    if (saw1 && saw2) {
      // Create beating effect
      saw1.oscillator.frequency.setValueAtTime(150, now);
      saw2.oscillator.frequency.setValueAtTime(155, now);
      
      // Modulate frequency for cutting effect
      saw1.oscillator.frequency.linearRampToValueAtTime(180, now + duration/2);
      saw1.oscillator.frequency.linearRampToValueAtTime(150, now + duration);
      
      saw1.oscillator.start(now);
      saw1.oscillator.stop(now + duration);
      saw2.oscillator.start(now);
      saw2.oscillator.stop(now + duration);
    }
  }

  // Death sound - dramatic descending tone
  playDeath() {
    if (!this.enabled) return;
    
    const duration = 2.0;
    const now = this.audioContext.currentTime;
    
    // Deep ominous tone
    const death1 = this.createOscillator(220, 'sine', duration);
    const death2 = this.createOscillator(110, 'sine', duration);
    
    if (death1 && death2) {
      // Dramatic frequency drop
      death1.oscillator.frequency.exponentialRampToValueAtTime(55, now + duration);
      death2.oscillator.frequency.exponentialRampToValueAtTime(27.5, now + duration);
      
      // Volume envelope for drama
      death1.gainNode.gain.setValueAtTime(0, now);
      death1.gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.8, now + 0.1);
      death1.gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
      
      death2.gainNode.gain.setValueAtTime(0, now);
      death2.gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.6, now + 0.2);
      death2.gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
      
      death1.oscillator.start(now);
      death1.oscillator.stop(now + duration);
      death2.oscillator.start(now);
      death2.oscillator.stop(now + duration);
    }
  }

  // Victory fanfare
  playVictory() {
    if (!this.enabled) return;
    
    const duration = 1.5;
    const now = this.audioContext.currentTime;
    
    // Ascending chord progression
    const frequencies = [220, 277, 330, 440]; // A3, C#4, E4, A4
    
    frequencies.forEach((freq, index) => {
      const note = this.createOscillator(freq, 'triangle', duration - index * 0.2);
      if (note) {
        note.oscillator.start(now + index * 0.1);
        note.oscillator.stop(now + duration - index * 0.2);
      }
    });
  }

  // Typing sound for terminal effect
  playType() {
    if (!this.enabled) return;
    
    const duration = 0.05;
    const freq = 800 + Math.random() * 400; // Random frequency for variety
    
    const type = this.createOscillator(freq, 'square', duration);
    if (type) {
      type.gainNode.gain.setValueAtTime(this.masterVolume * 0.2, this.audioContext.currentTime);
      type.oscillator.start();
      type.oscillator.stop(this.audioContext.currentTime + duration);
    }
  }

  // Ambient terminal hum
  playAmbient() {
    if (!this.enabled) return;
    
    const duration = 10.0; // Long ambient sound
    const now = this.audioContext.currentTime;
    
    const ambient = this.createOscillator(60, 'sine', duration);
    if (ambient) {
      ambient.gainNode.gain.setValueAtTime(this.masterVolume * 0.1, now);
      ambient.oscillator.start(now);
      ambient.oscillator.stop(now + duration);
    }
  }

  // Item pickup sound
  playItemUse() {
    if (!this.enabled) return;
    
    const duration = 0.3;
    const now = this.audioContext.currentTime;
    
    // Quick ascending beep
    const beep = this.createOscillator(600, 'sine', duration);
    if (beep) {
      beep.oscillator.frequency.exponentialRampToValueAtTime(1200, now + duration);
      beep.oscillator.start(now);
      beep.oscillator.stop(now + duration);
    }
  }

  // Round start sound
  playRoundStart() {
    if (!this.enabled) return;
    
    const duration = 0.8;
    const now = this.audioContext.currentTime;
    
    // Dramatic buildup
    const buildup = this.createOscillator(110, 'sawtooth', duration);
    if (buildup) {
      buildup.oscillator.frequency.exponentialRampToValueAtTime(220, now + duration);
      buildup.gainNode.gain.setValueAtTime(0, now);
      buildup.gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.7, now + duration);
      buildup.oscillator.start(now);
      buildup.oscillator.stop(now + duration);
    }
  }

  // Toggle sound on/off
  toggleSound() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Set master volume (0.0 to 1.0)
  setVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }
}

// Export singleton instance
export const soundEngine = new TerminalSoundEngine();