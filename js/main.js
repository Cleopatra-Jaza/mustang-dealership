/* ============================================================
   MAIN.JS — Shared logic across all 5 pages
   Loader, navbar, mobile menu, engine sound, back-to-top, toast
   ============================================================ */

/* ---------- Loader ---------- */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 400);
});

/* ---------- Navbar scroll state ---------- */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ---------- Mobile menu ---------- */
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    })
  );
}

/* ---------- Back to top ---------- */
const backTop = document.querySelector('.back-to-top');
if (backTop) {
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- Toast helper (reusable) ---------- */
function showToast(msg, ms = 3200) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), ms);
}
window.showToast = showToast;

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .car-card, .hero-stat').forEach(el => io.observe(el));

/* ============================================================
   HERO VIDEO AUDIO + ENGINE SYNTH
   - MUTE/UNMUTE button toggles hero/racing video audio smoothly.
   - START ENGINE toggles the synthesized V8 (and can unmute video).
   ============================================================ */
(function initEngineSound() {
  const startBtn = document.getElementById('engineBtn');
  const muteBtn  = document.getElementById('muteBtn');
  const heroVideo = document.getElementById('heroVideo');
  const racingVideo = document.getElementById('racingVideo');
  const mediaVideo = heroVideo || racingVideo;
  if (!startBtn && !muteBtn && !mediaVideo) return;

  let audioCtx, masterGain, oscillators = [], lfo;
  let synthMuted = false;
  let synthRunning = false;

  function getVideos() { return [heroVideo, racingVideo].filter(Boolean); }

  function syncMuteButton() {
    if (!muteBtn) return;
    const vids = getVideos();
    const isMuted = vids.length ? vids.every(v => v.muted) : synthMuted;
    muteBtn.classList.toggle('off', isMuted);
    muteBtn.innerHTML = isMuted
      ? '🔇 <span class="txt">UNMUTE</span>'
      : '🔊 <span class="txt">MUTE</span>';
  }

  function setVideoMuted(muted) {
    getVideos().forEach(v => { v.muted = muted; });
    if (masterGain && audioCtx) {
      synthMuted = muted;
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(muted ? 0 : (synthRunning ? 0.55 : 0), audioCtx.currentTime + 0.25);
    }
    syncMuteButton();
  }

  function toggleVideoMute() {
    const vids = getVideos();
    if (!vids.length) {
      if (!audioCtx) { startEngine(); return; }
      synthMuted = !synthMuted;
      if (masterGain) {
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(synthMuted ? 0 : (synthRunning ? 0.55 : 0), audioCtx.currentTime + 0.25);
      }
      syncMuteButton();
      return;
    }
    const nextMuted = !vids.every(v => v.muted);
    if (!nextMuted) {
      vids.forEach(v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
    }
    setVideoMuted(nextMuted);
    showToast(nextMuted ? 'Sound muted.' : 'Sound on.');
  }

  function buildEngine() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);
    const baseFreqs = [55, 82.5, 110, 165];
    baseFreqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.gain.value = 0.18 / (i + 1);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start();
      oscillators.push(osc);
    });
    lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.6;
    lfoGain.gain.value = 6;
    lfo.connect(lfoGain);
    oscillators.forEach(o => lfoGain.connect(o.frequency));
    lfo.start();
  }

  function startEngine() {
    if (!audioCtx) buildEngine();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    synthRunning = true;
    synthMuted = getVideos().length ? getVideos().every(v => v.muted) : false;
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(synthMuted ? 0 : 0.55, audioCtx.currentTime + 0.9);
    if (startBtn) { startBtn.classList.add('off'); startBtn.innerHTML = '⏸ ENGINE ON'; }
    if (getVideos().length) {
      getVideos().forEach(v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); v.muted = false; });
    }
    syncMuteButton();
    showToast('Engine sound activated.');
  }

  function stopEngine() {
    if (!audioCtx) return;
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
    synthRunning = false;
    if (startBtn) { startBtn.classList.remove('off'); startBtn.innerHTML = '▶ START ENGINE'; }
  }

  getVideos().forEach(v => { v.muted = true; });
  syncMuteButton();
  if (startBtn) startBtn.addEventListener('click', () => synthRunning ? stopEngine() : startEngine());
  if (muteBtn)  muteBtn.addEventListener('click', toggleVideoMute);
})();