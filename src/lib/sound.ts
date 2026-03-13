export const playSound = (type: 'correct' | 'wrong' | 'complete' | 'next') => {
  if (localStorage.getItem('soundEnabled') === 'false') return;

  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'correct') {
    // Ding sound (High pitch, short decay)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } else if (type === 'wrong') {
    // Buzz sound (Low pitch, saw)
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } else if (type === 'next') {
    // Short pop/bloop sound
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } else if (type === 'complete') {
    // Cheerful Victory fanfare
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0, duration: 0.15 }, // C5
      { freq: 659.25, time: 0.15, duration: 0.15 }, // E5
      { freq: 783.99, time: 0.3, duration: 0.15 }, // G5
      { freq: 1046.50, time: 0.45, duration: 0.6 }, // C6
    ];

    notes.forEach(note => {
      const oscNode = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscNode.type = 'triangle'; // Triangle wave for a more "retro game" feel
      oscNode.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscNode.frequency.value = note.freq;
      
      gainNode.gain.setValueAtTime(0, now + note.time);
      gainNode.gain.linearRampToValueAtTime(0.2, now + note.time + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration);
      
      oscNode.start(now + note.time);
      oscNode.stop(now + note.time + note.duration);
    });
  }
};
