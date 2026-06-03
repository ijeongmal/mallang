// High-fidelity Web Audio API Procedural Synthesizer for tactile and ASMR touch effects
let audioCtx: AudioContext | null = null;

// Ensure AudioContext is initialized and resumed correctly upon user interaction
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * 1. Play highly "쫀득쫀득" cute, high-friction, sticky-elastic squish sound.
 * We strictly avoid low thumpy base pitches ("둥둥거리는 소리 제거").
 * Uses bright intermediate frequencies (550Hz - 900Hz) with rapid suction-release sweeps,
 * combined with wet micro-friction adhesive clicks for a rich sticky chewing/gummy response.
 */
export function playSquishSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Sticky body resonance (Triangle & Sine, absolutely zero deep thumping sine base)
    const bodyOsc1 = ctx.createOscillator();
    const bodyOsc2 = ctx.createOscillator();
    const bodyGain = ctx.createGain();

    bodyOsc1.type = "sine";
    bodyOsc2.type = "triangle";

    // Bright cute frequency sweep that captures "쫀득" (snaps down, then re-inflates)
    const baseFreq = 620; // Raised from 420 to prevent low thuds ("둥둥거림 완전 제거")
    bodyOsc1.frequency.setValueAtTime(baseFreq, now);
    bodyOsc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.06);
    bodyOsc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.2, now + 0.18);

    bodyOsc2.frequency.setValueAtTime(baseFreq * 1.4, now);
    bodyOsc2.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, now + 0.06);
    bodyOsc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.18);

    // Bandpass emphasizes target squishy vocalizations and rubber friction peaks
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(1200, now);
    bandpass.frequency.exponentialRampToValueAtTime(1800, now + 0.18);
    bandpass.Q.setValueAtTime(3, now);

    // Warm highpass filters out all low-end thuds below 500Hz
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.setValueAtTime(500, now);

    // Elastic shape envelope
    bodyGain.gain.setValueAtTime(0, now);
    bodyGain.gain.linearRampToValueAtTime(0.45, now + 0.02); // quick moist compression peak
    bodyGain.gain.exponentialRampToValueAtTime(0.20, now + 0.08);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    bodyOsc1.connect(bodyGain);
    bodyOsc2.connect(bodyGain);
    bodyGain.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(ctx.destination);

    bodyOsc1.start(now);
    bodyOsc2.start(now);
    bodyOsc1.stop(now + 0.28);
    bodyOsc2.stop(now + 0.28);

    // Highly active wet sticky micro clicks ("쫩-쫩-쩍-쩍")
    const clicksFilter = ctx.createBiquadFilter();
    clicksFilter.type = "highpass";
    clicksFilter.frequency.setValueAtTime(3200, now);
    clicksFilter.connect(ctx.destination);

    // Generate 8 rapid-fire high-frequency adhesive micro-suctions
    for (let i = 0; i < 8; i++) {
      const clickTime = now + i * 0.022;
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();

      clickOsc.type = "sine";
      // Starts high and drops instantly to simulate wet suction seal breaking
      clickOsc.frequency.setValueAtTime(3500 - i * 250, clickTime);
      clickOsc.frequency.exponentialRampToValueAtTime(800, clickTime + 0.01);

      clickGain.gain.setValueAtTime(0, clickTime);
      clickGain.gain.linearRampToValueAtTime(0.38, clickTime + 0.001);
      clickGain.gain.exponentialRampToValueAtTime(0.001, clickTime + 0.012);

      clickOsc.connect(clickGain);
      clickGain.connect(clicksFilter);
      clickOsc.start(clickTime);
      clickOsc.stop(clickTime + 0.015);
    }

    // Additional ultra-high sharp glitter pops (4kHz to 9kHz) for that crisp, moist friction surface feeling
    for (let j = 0; j < 6; j++) {
      const glitterTime = now + j * 0.028 + 0.01;
      const glitterOsc = ctx.createOscillator();
      const glitterGain = ctx.createGain();

      glitterOsc.type = "triangle";
      glitterOsc.frequency.setValueAtTime(4500 + Math.random() * 4000, glitterTime);
      
      glitterGain.gain.setValueAtTime(0, glitterTime);
      glitterGain.gain.linearRampToValueAtTime(0.18, glitterTime + 0.001);
      glitterGain.gain.exponentialRampToValueAtTime(0.001, glitterTime + 0.008);

      glitterOsc.connect(glitterGain);
      glitterGain.connect(ctx.destination);
      glitterOsc.start(glitterTime);
      glitterOsc.stop(glitterTime + 0.01);
    }
  } catch (err) {
    console.warn("Audio Context squish failed:", err);
  }
}

/**
 * 2. Play satisfying brittle, organic chocolate/wax fracture shatter ("파사사삭! 🍫").
 * Emulates a solid chocolate bar or heavy wax shell snapping on touch,
 * with thick wooden cracks and a dry, crumbly fracture trailing.
 * Completely eliminates pierce/metallic/glass ringing as per user request ("판초콜릿 부수는 소리바람").
 */
export function playWaxFractureSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // A low-to-mid frequency solid snapping impact (to mimic the bulk of chocolate breaking)
    const snapOsc1 = ctx.createOscillator();
    const snapGain1 = ctx.createGain();
    
    snapOsc1.type = "triangle";
    snapOsc1.frequency.setValueAtTime(320, now);
    snapOsc1.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    
    snapGain1.gain.setValueAtTime(0, now);
    snapGain1.gain.linearRampToValueAtTime(0.75, now + 0.002); // Instant impact thud
    snapGain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    const snapOsc2 = ctx.createOscillator();
    const snapGain2 = ctx.createGain();
    
    snapOsc2.type = "sine";
    snapOsc2.frequency.setValueAtTime(180, now);
    snapOsc2.frequency.exponentialRampToValueAtTime(60, now + 0.08);

    snapGain2.gain.setValueAtTime(0, now);
    snapGain2.gain.linearRampToValueAtTime(0.55, now + 0.002);
    snapGain2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    // Warm bandpass filter focusing on thick mechanical snaps
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = "bandpass";
    snapFilter.frequency.setValueAtTime(450, now);
    snapFilter.Q.setValueAtTime(1.8, now);

    snapOsc1.connect(snapGain1);
    snapOsc2.connect(snapGain2);
    snapGain1.connect(snapFilter);
    snapGain2.connect(snapFilter);
    snapFilter.connect(ctx.destination);

    snapOsc1.start(now);
    snapOsc2.start(now);
    snapOsc1.stop(now + 0.15);
    snapOsc2.stop(now + 0.15);

    // Brittle chocolate/wax crumb crackle: granular burst of dry white noise
    const duration = 0.38;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      // Exponential envelope representing breaking and falling crumbs
      const envelope = Math.exp(-t * 16);
      
      // High-density granular crackle spikes (non-metallic splitting)
      const isSpike = Math.random() > (0.84 + t * 0.28);
      const spike = isSpike ? (Math.random() * 2 - 1) * 0.95 : 0;
      
      // Crisp dry chocolate sand rustles
      const rustleNoise = (Math.random() * 2 - 1) * 0.08;
      data[i] = (rustleNoise + spike) * envelope;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    // Bandpass filter centered on solid dry breaking (1100Hz to 2800Hz)
    // Avoids anything above 4.5kHz to remove the piercing, metallic sound ("너무 쨍하지 않게")
    const waxFilter = ctx.createBiquadFilter();
    waxFilter.type = "bandpass";
    waxFilter.frequency.setValueAtTime(1400, now);
    waxFilter.frequency.exponentialRampToValueAtTime(2200, now + 0.12);
    waxFilter.Q.setValueAtTime(2.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.85, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.12, now + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    noiseSource.connect(noiseGain);
    noiseGain.connect(waxFilter);
    waxFilter.connect(ctx.destination);

    // Dynamic brittle cascading crack snaps (8 rapid mechanical splitting steps in the 1kHz - 3kHz range)
    for (let i = 0; i < 8; i++) {
      const snapTime = now + i * 0.016; // staggered for "파사삭" decay speed
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();

      subOsc.type = "triangle";
      // Natural wooden fracture pitches
      const subFreq = 1200 + Math.random() * 1600;
      subOsc.frequency.setValueAtTime(subFreq, snapTime);
      subOsc.frequency.exponentialRampToValueAtTime(380, snapTime + 0.012);

      subGain.gain.setValueAtTime(0, snapTime);
      subGain.gain.linearRampToValueAtTime(0.35, snapTime + 0.001);
      subGain.gain.exponentialRampToValueAtTime(0.001, snapTime + 0.014);

      subOsc.connect(subGain);
      subGain.connect(waxFilter);
      subOsc.start(snapTime);
      subOsc.stop(snapTime + 0.016);
    }

    noiseSource.start(now);
    noiseSource.stop(now + duration);
  } catch (err) {
    console.warn("Audio Context chocolate fracture failed:", err);
  }
}

/**
 * 3. Play air cap Bubble pop ("뽁!", "톡!")
 * Designed for authentic air bubble packaging burst.
 */
export function playBubblePopSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "sine";
    
    // Quick pop snap frequency trajectory
    osc.frequency.setValueAtTime(820, now);
    osc.frequency.linearRampToValueAtTime(1550, now + 0.004);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);

    // Bandpass replicates the acoustic cavity of a small physical plastic bubble
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(580, now + 0.045);
    filter.Q.setValueAtTime(8, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.78, now + 0.002); // crisp explosion peak
    gainNode.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gainNode);
    gainNode.connect(filter);
    filter.connect(ctx.destination);

    // Secondary plastic stretch click
    const tickOsc = ctx.createOscillator();
    const tickGain = ctx.createGain();
    tickOsc.type = "triangle";
    tickOsc.frequency.setValueAtTime(3200, now + 0.001);
    tickOsc.frequency.exponentialRampToValueAtTime(800, now + 0.012);

    tickGain.gain.setValueAtTime(0.18, now + 0.001);
    tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

    tickOsc.connect(tickGain);
    tickGain.connect(ctx.destination);

    osc.start(now);
    tickOsc.start(now + 0.001);

    osc.stop(now + 0.07);
    tickOsc.stop(now + 0.02);
  } catch (err) {
    console.warn("Audio Context bubble pop failure:", err);
  }
}

/**
 * 4. Play custom uploaded audio file based on the Mallangi's current emotion status.
 * Supports .m4a, .mp3, .wav, and other web-native audio formats.
 * Placed inside your /public/sounds/ directory, e.g., `/public/sounds/happy.mp3` or `/public/sounds/sad.m4a`
 * It falls back smoothly to the high-fidelity synthesizer output if the custom files are not uploaded yet or blocked.
 */
export function playCustomEmotionSound(emotion: string, fallbackFn: () => void) {
  // Map emotion keys to the desired filenames under public/sounds/ 
  // You can freely change these filenames or extensions (.m4a, .mp3, etc.) on GitHub
  const soundMapping: Record<string, string> = {
    default: "default.m4a",
    sad: "sad.m4a",
    angry: "angry.m4a",
    anxious: "anxious.m4a",
    happy: "happy.m4a"
  };

  const fileName = soundMapping[emotion];
  if (!fileName) {
    fallbackFn();
    return;
  }

  try {
    // Vite serves everything in /public directly under the host root
    const audio = new Audio(`/sounds/${fileName}`);
    audio.currentTime = 0; // Rewind for fast double-clicks
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // Fallback to synthesize sound if files don't exist yet on your server
        console.warn(`Custom sound fileName '${fileName}' failed to play, executing synth fallback.`, err);
        fallbackFn();
      });
    }
  } catch (err) {
    console.warn("Could not play custom audio element, executing fallback.", err);
    fallbackFn();
  }
}

/**
 * 5. Play custom uploaded ASMR sound files (wax.m4a, bubble.m4a).
 * Falls back to high-fidelity synthesized procedural sound if the file is missing or fails to play.
 */
export function playCustomAsmrSound(type: "wax" | "bubble", fallbackFn: () => void) {
  const soundMapping: Record<string, string> = {
    wax: "wax.m4a",
    bubble: "bubble.m4a"
  };

  const fileName = soundMapping[type];
  if (!fileName) {
    fallbackFn();
    return;
  }

  try {
    const audio = new Audio(`/sounds/${fileName}`);
    audio.currentTime = 0; // Rewind for quick clicks
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn(`Custom ASMR sound '${fileName}' failed to play, executing synth fallback.`, err);
        fallbackFn();
      });
    }
  } catch (err) {
    console.warn(`Could not play custom ASMR audio element '${fileName}', executing fallback.`, err);
    fallbackFn();
  }
}


