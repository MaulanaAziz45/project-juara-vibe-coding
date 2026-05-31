// Web Audio API custom synthesizer for organic, soothing bell chimes 
// to signal task focus transitions, breath phases, or friendly notifications without external files.

export function playZenSound(type: 'bell' | 'notification' | 'level' | 'breath') {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    // Safety check if audio is blocked or suspended by browser policies
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    if (type === 'bell') {
      // Gentle Tibetan Singing Bowl effect
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(220, now); // A3 frequency
      osc1.frequency.exponentialRampToValueAtTime(221, now + 3);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(440, now); // Harmonic overtones
      osc2.frequency.exponentialRampToValueAtTime(440.5, now + 3);

      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.5);
      osc2.stop(now + 3.5);
    } 
    else if (type === 'notification') {
      // Soft ascending bird-chirp like acoustic chime
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.3); // A5

      gainNode.gain.setValueAtTime(0.18, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    }
    else if (type === 'breath') {
      // Ultra soft ocean-wave breath guide sweep
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, now); // Low harmonic G2
      osc.frequency.exponentialRampToValueAtTime(130, now + 1.5);

      gainNode.gain.setValueAtTime(0.01, now);
      gainNode.gain.linearRampToValueAtTime(0.06, now + 0.5);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.5);
    }
    else {
      // Level success chime
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(329.63, now); // E4
      osc1.frequency.setValueAtTime(493.88, now + 0.15); // B4
      osc1.frequency.setValueAtTime(659.25, now + 0.3); // E5

      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc1.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.75);
    }
  } catch (error) {
    console.warn("Audio context not resumed or initialized:", error);
  }
}
