(() => {
  'use strict';

  const toggleButton = document.getElementById('musicToggle');
  if (!toggleButton) return;
  const lyricsEl = document.getElementById('liveLyrics');

  const AUDIO_CANDIDATES = ['./Váy Hoa Nhí.mp3', './assets/music.mp3'];
  // Timestamps (seconds) synced to Váy Hoa Nhí.mp3 (~02:59)
  const LYRIC_LINES = [
    [0, '♪ Váy Hoa Nhí — Hoàng Minh Châu ♪'],
    [10.5, 'Ngàn lời ca lung linh cất lên trong thơ mộng'],
    [14.2, 'Bầu trời xanh trên cao ước mơ mùa hạ'],
    [17.8, 'Bước đi cùng em trên đường, nắm tay líu lo vui ca...'],
    [23.0, 'Này đây là váy'],
    [24.5, 'Này đây là vóc'],
    [26.3, 'Này đây là những đoá hoa'],
    [28.5, 'Hè sang rồi đấy'],
    [30.2, 'Nàng trong bộ váy'],
    [32.0, 'Cả một vườn hoa nhí'],
    [34.1, 'Đùa vui cùng gió, đùa vui cùng lá'],
    [37.0, 'Đùa vui cùng những khúc ca'],
    [40.0, 'Đôi mắt ánh lên niềm hạnh phúc xuân thì'],
    [44.2, 'Em có muốn uống latte coffee?'],
    [47.5, 'Nước cam hay trân châu Ô long kem cheese'],
    [51.0, 'Ngập ngừng tôi chẳng biết nói gì'],
    [54.0, 'Chỉ biết khen nàng thật xinh'],
    [57.0, 'Trời màu xanh xanh mây nắng trong lành'],
    [60.5, 'Nàng mặc váy tía hoa trắng ngọt lành'],
    [63.8, 'Làm cho mắt môi đẹp tươi'],
    [67.0, 'Làm xao xuyến tâm hồn tôi'],
    [69.5, '"Váy hoa nhí" xinh!'],
    [72.0, '♪ ... ♪'],
    [78.5, 'Vừa đi vừa hát'],
    [80.2, 'Cầm tay nhảy múa'],
    [82.0, 'Hồn lơ lửng giữa những đám mây'],
    [84.8, 'Từ ngày có em đời đẹp biết mấy'],
    [88.0, 'Đùa vui cùng gió, đùa vui cùng lá'],
    [91.0, 'Đùa vui cùng với những khúc ca'],
    [94.0, 'Đôi mắt ánh lên niềm hạnh phúc xuân thì'],
    [98.2, 'Nắm tay em dạo phố đông'],
    [101.2, 'Trái tim tôi đập thiết tha'],
    [104.2, 'Mong con phố cứ trải dài'],
    [107.0, 'Để được nắm tay em đi mãi mãi...'],
    [111.0, 'Trời màu xanh xanh mây nắng trong lành'],
    [114.5, 'Nàng mặc váy tía hoa trắng ngọt lành'],
    [117.8, 'Làm cho mắt môi đẹp tươi'],
    [121.0, 'Làm xao xuyến tâm hồn tôi'],
    [123.5, '"Váy hoa nhí" xinh!'],
    [127.5, 'Trên trời có triệu vì sao cũng không thể sánh bằng đôi mắt nàng'],
    [131.2, 'Dưới đất hàng triệu con người nhưng tôi chỉ muốn một mình em thôi'],
    [134.5, 'Tại sao tại sao tại sao mọi thứ lại ra thế này'],
    [138.0, 'Khi mà đôi ta đã yêu, trời đất như cuồng quay'],
    [141.2, 'Em thích gì và em muốn gì? Cứ nói đi rồi tôi sẽ chiều'],
    [144.8, 'Để em được vui tôi sẽ làm, sẽ làm'],
    [147.5, 'Cười lên nhé bé, vì em vốn rất xinh đẹp!'],
    [151.5, 'Trời màu xanh xanh mây nắng trong lành'],
    [155.0, 'Nàng mặc váy tía hoa trắng ngọt lành'],
    [158.2, 'Làm cho mắt môi đẹp tươi'],
    [161.5, 'Làm xao xuyến tâm hồn tôi'],
    [164.0, '"Váy hoa nhí" xinh!'],
    [170.0, 'Váy hoa nhí xinh...']
  ];

  let candidateIndex = 0;
  let customAudioFailed = false;
  let isPlaying = false;
  let userPaused = false;
  let audioContext = null;
  let masterGain = null;
  let melodyTimer = null;
  let lyricTimer = null;
  let stepIndex = 0;
  let lastLyricIndex = -1;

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

  function setLyricText(text) {
    if (!lyricsEl) return;
    lyricsEl.textContent = text ? `♪ ${text}` : '';
  }

  function syncLyrics() {
    if (!lyricsEl || !isPlaying || customAudioFailed) return;
    const now = audioElement.currentTime || 0;
    let activeIndex = 0;
    for (let i = LYRIC_LINES.length - 1; i >= 0; i -= 1) {
      if (now >= LYRIC_LINES[i][0]) {
        activeIndex = i;
        break;
      }
    }
    if (activeIndex !== lastLyricIndex) {
      lastLyricIndex = activeIndex;
      const line = LYRIC_LINES[activeIndex][1];
      lyricsEl.classList.remove('is-changing');
      void lyricsEl.offsetWidth;
      lyricsEl.textContent = line.startsWith('♪') ? line : `♪ ${line}`;
      lyricsEl.classList.add('is-changing');
    }
  }

  audioElement.addEventListener('timeupdate', syncLyrics);
  audioElement.addEventListener('playing', syncLyrics);
  audioElement.addEventListener('seeked', () => {
    lastLyricIndex = -1;
    syncLyrics();
  });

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
    setLyricText('Đang phát giai điệu dịu dàng ♪');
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
        clearInterval(lyricTimer);
        lyricTimer = setInterval(syncLyrics, 250);
        syncLyrics();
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
    clearInterval(lyricTimer);
    lyricTimer = null;
    stopSynth();
    lastLyricIndex = -1;
    setLyricText('');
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
