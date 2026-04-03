// Simple Web Audio API Synthesizer for Kids Theme

let audioCtx = null;

export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

const playTone = (freq, type, duration, vol = 0.1, slideFreq = null) => {
  if (!audioCtx) return;
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.type = type;
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slideFreq) {
    osc.frequency.exponentialRampToValueAtTime(slideFreq, audioCtx.currentTime + duration);
  }
  
  gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
};

export const playSound = (soundName) => {
  initAudio();
  if (!audioCtx) return;

  switch (soundName) {
    case 'roll':
      // Tumbling dice sound (rapid noise bursts)
      let timeOffset = 0;
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          playTone(Math.random() * 400 + 400, 'triangle', 0.1, 0.05);
        }, timeOffset);
        timeOffset += 100;
      }
      break;
      
    case 'move':
      // A cute "pop" or "bloop" for each square stepped on
      playTone(600, 'sine', 0.15, 0.1, 800);
      break;
      
    case 'climb':
      // Happy ascending glissando for ladder
      playTone(300, 'sine', 0.5, 0.1, 800);
      setTimeout(() => playTone(400, 'sine', 0.4, 0.1, 1000), 100);
      setTimeout(() => playTone(500, 'sine', 0.3, 0.1, 1200), 200);
      break;
      
    case 'snake':
      // Sad descending trombones for snake bite
      playTone(250, 'sawtooth', 0.6, 0.1, 100);
      setTimeout(() => playTone(200, 'sawtooth', 0.6, 0.1, 80), 300);
      setTimeout(() => playTone(150, 'sawtooth', 0.8, 0.1, 50), 600);
      break;
      
    case 'win':
      // Bright major chord arpeggio
      playTone(440, 'square', 0.5, 0.1); // A4
      setTimeout(() => playTone(554.37, 'square', 0.5, 0.1), 150); // C#5
      setTimeout(() => playTone(659.25, 'square', 0.5, 0.1), 300); // E5
      setTimeout(() => playTone(880, 'square', 0.8, 0.1), 450); // A5
      break;
      
    case 'click':
      // Short, bubbly percussive pop for UI
      playTone(800, 'sine', 0.05, 0.05, 1200);
      break;
      
    default:
      break;
  }
};
