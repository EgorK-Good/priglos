(function () {
  const heartsBg = document.getElementById('heartsBg');
  const scene = document.getElementById('scene');
  const envelope = document.getElementById('envelope');
  const hint = document.getElementById('hint');
  const cardOverlay = document.getElementById('cardOverlay');
  const photoInput = document.getElementById('photoInput');
  const photoFrame = document.getElementById('photoFrame');
  const curatorPhoto = document.getElementById('curatorPhoto');

  const HEART_SYMBOLS = ['♥', '♡', '❤'];
  const HEART_COUNT = 24;

  let noEscaped = false;
  let noSoundPlayed = false;
  let audioCtx = null;

  function createHearts() {
    for (let i = 0; i < HEART_COUNT; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart-particle';
      heart.textContent = HEART_SYMBOLS[Math.floor(Math.random() * HEART_SYMBOLS.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.fontSize = (10 + Math.random() * 18) + 'px';
      heart.style.animationDuration = (9 + Math.random() * 11) + 's';
      heart.style.animationDelay = (Math.random() * 10) + 's';
      heartsBg.appendChild(heart);
    }
  }

  function openEnvelope() {
    if (envelope.classList.contains('open')) return;

    envelope.classList.add('open');
    hint.classList.add('hidden');
    envelope.setAttribute('aria-label', 'Конверт открыт');

    setTimeout(function () {
      scene.classList.add('hidden');
      cardOverlay.classList.add('visible');
      cardOverlay.setAttribute('aria-hidden', 'false');
    }, 700);
  }

  envelope.addEventListener('click', openEnvelope);

  envelope.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  const DEFAULT_PHOTO = 'images/curator.png';

  function setPhoto(src) {
    curatorPhoto.src = src;
    photoFrame.classList.add('has-photo');
    photoPlaceholder.hidden = true;
  }

  photoFrame.addEventListener('click', function (e) {
    e.stopPropagation();
    photoInput.click();
  });

  photoInput.addEventListener('change', function () {
    const file = photoInput.files && photoInput.files[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = function (ev) {
      setPhoto(ev.target.result);
      try {
        localStorage.setItem('curatorPhoto', ev.target.result);
      } catch (_) {}
    };
    reader.readAsDataURL(file);
  });

  try {
    const saved = localStorage.getItem('curatorPhoto');
    if (saved) {
      setPhoto(saved);
    } else {
      setPhoto(DEFAULT_PHOTO);
    }
  } catch (_) {
    setPhoto(DEFAULT_PHOTO);
  }

  const rsvpSection = document.getElementById('rsvpSection');
  const btnYes = document.getElementById('btnYes');
  const btnNo = document.getElementById('btnNo');
  const rsvpResponse = document.getElementById('rsvpResponse');

  btnYes.addEventListener('click', function () {
    rsvpSection.classList.add('answered');
    rsvpResponse.hidden = false;
    btnNo.hidden = true;
  });

  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playNoSound() {
    if (noSoundPlayed) return;
    noSoundPlayed = true;

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('No');
      utterance.lang = 'en-US';
      utterance.rate = 1.2;
      utterance.pitch = 1.1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
      return;
    }

    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 300;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (_) {}
  }

  function escapeNoButton() {
    if (noEscaped) return;

    const rect = btnNo.getBoundingClientRect();
    noEscaped = true;
    document.body.appendChild(btnNo);
    btnNo.classList.add('runaway');
    btnNo.style.left = rect.left + 'px';
    btnNo.style.top = rect.top + 'px';
  }

  function fleeNoButton(e) {
    if (!noEscaped) return;

    const rect = btnNo.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = cx - e.clientX;
    const dy = cy - e.clientY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 140) {
      const angle = Math.atan2(dy, dx);
      const jump = 110 + Math.random() * 90;
      let newX = cx + Math.cos(angle) * jump - btnNo.offsetWidth / 2;
      let newY = cy + Math.sin(angle) * jump - btnNo.offsetHeight / 2;

      const pad = 12;
      newX = Math.max(pad, Math.min(newX, window.innerWidth - btnNo.offsetWidth - pad));
      newY = Math.max(pad, Math.min(newY, window.innerHeight - btnNo.offsetHeight - pad));

      btnNo.style.left = newX + 'px';
      btnNo.style.top = newY + 'px';
    }
  }

  btnNo.addEventListener('mouseenter', function (e) {
    escapeNoButton();
    playNoSound();
    fleeNoButton(e);
  });

  btnNo.addEventListener('mousemove', fleeNoButton);
  document.addEventListener('mousemove', fleeNoButton);

  createHearts();
})();
