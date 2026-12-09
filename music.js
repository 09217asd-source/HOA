(() => {
  'use strict';

  const toggleButton = document.getElementById('musicToggle');
  if (!toggleButton) return;

  const AUDIO_CANDIDATES = ['./Váy Hoa Nhí.mp3', './assets/music.mp3'];
  let candidateIndex = 0;
  let customAudioFailed = false;
  let isPlaying = false;
  let userPaused = false;
  let audioContext = null;
  let masterGain = null;
  let melodyTimer = null;
  let stepIndex = 0;

  // Gentle, comforting music-box progression fallback (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  const MELODY_STEPS = [
    { notes: [174.61, 261.63, 329.63, 440.0], melody: 523.25 },
    { notes: [], melody: 440.0 },
    { notes: [], melody: 523.25 },
    { notes: [], melody: 659.25 },
    { notes: [164.81, 246.94, 293.66, 392.0], melody: 493.88 },
    { notes: [], melody: 392.0 },
    { notes: [], melody: 493.88 },
    { notes: [], melody: 587.33 },
    { notes: [146.83, 220.0, 261.63, 349.23], melody: 440.0 },
    { notes: [], melody: 349.23 },
    { notes: [], melody: 440.0 },
    { notes: [], melody: 523.25 },
    { notes: [130.81, 196.0, 246.94, 329.63], melody: 392.0 },
    { notes: [], melody: 329.63 },
    { notes: [], melody: 392.0 },
    { notes: [], melody: 493.88 }
  ];

  const audioElement = new Audio();
  audioElement.loop = true;
  audioElement.volume = 0.45;
  audioElement.preload = 'auto';
  audioElement.src = encodeURI(AUDIO_CANDIDATES[candidateIndex]);

  audioElement.addEventListener('error', () => {
    candidateIndex += 1;
    if (candidateIndex < AUDIO_CANDIDATES.length) {
      audioElement.src = encodeURI(AUDIO_CANDIDATES[candidateIndex]);
    } else {
      customAudioFailed = true;
      if (isPlaying && !melodyTimer) {
        startSynth();
      }
    }
  });

  function updateButton() {
    toggleButton.setAttribute('aria-pressed', String(isPlaying));
    toggleButton.classList.toggle('is-playing', isPlaying);
    toggleButton.innerHTML = isPlaying
      ? 'Tắt nhạc <span aria-hidden="true">♪</span>'
      : 'Bật nhạc <span aria-hidden="true">♪</span>';
  }

  function playTone(freq, duration, volume, type = 'sine', delay = 0) {
    if (!audioContext || !masterGain) return;
    const now = audioContext.currentTime + delay;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function startSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!audioContext) {
      audioContext = new AudioCtx();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }
    clearInterval(melodyTimer);
    const scheduleStep = () => {
      if (!isPlaying || document.hidden) return;
      const step = MELODY_STEPS[stepIndex % MELODY_STEPS.length];
      step.notes.forEach((freq, idx) => {
        playTone(freq, 2.8, 0.045, 'sine', idx * 0.045);
      });
      if (step.melody) {
        playTone(step.melody, 1.5, 0.065, 'triangle', 0.02);
        playTone(step.melody * 2, 0.9, 0.015, 'sine', 0.02);
      }
      stepIndex += 1;
    };
    scheduleStep();
    melodyTimer = setInterval(scheduleStep, 580);
    return audioContext.state === 'running';
  }

  function stopSynth() {
    clearInterval(melodyTimer);
    melodyTimer = null;
  }

  async function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    updateButton();

    if (!customAudioFailed) {
      try {
        await audioElement.play();
        return;
      } catch (err) {
        if (err && err.name === 'NotAllowedError') {
          isPlaying = false;
          updateButton();
          return;
        }
      }
    }

    const running = startSynth();
    if (!running && audioContext && audioContext.state === 'suspended') {
      isPlaying = false;
      stopSynth();
      updateButton();
    }
  }

  function stopMusic() {
    if (!isPlaying) return;
    isPlaying = false;
    updateButton();
    audioElement.pause();
    stopSynth();
  }

  toggleButton.addEventListener('click', event => {
    event.stopPropagation();
    if (isPlaying) {
      userPaused = true;
      stopMusic();
    } else {
      userPaused = false;
      startMusic();
    }
  });

  function handleInteraction(event) {
    if (event.target && event.target.closest && event.target.closest('#musicToggle')) return;
    if (!userPaused && !isPlaying) {
      startMusic();
    }
  }

  document.addEventListener('pointerdown', handleInteraction);
  document.addEventListener('touchstart', handleInteraction, { passive: true });
  document.addEventListener('keydown', handleInteraction);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isPlaying && customAudioFailed) {
      stopSynth();
    } else if (!document.hidden && isPlaying && customAudioFailed) {
      startSynth();
    }
  });

  updateButton();
  startMusic();
})();
