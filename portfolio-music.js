(() => {
  const button = document.getElementById('musicBtn');
  const prompts = document.querySelectorAll('[data-audio-unlock]');
  const audio = document.getElementById('portfolioMusic');
  const intro = document.getElementById('launch-intro');
  const root = document.documentElement;
  let stage;
  let optedOut = false;

  function update() {
    const english = root.lang === 'en';
    prompts.forEach(prompt => { prompt.textContent = english ? 'Tap for audio' : 'Ketuk untuk audio'; });
    button.setAttribute('aria-pressed', String(!optedOut));
    button.setAttribute('aria-label', english ? 'Portfolio audio' : 'Audio portofolio');
    button.title = english
      ? (optedOut ? 'Unmute audio' : 'Mute audio')
      : (optedOut ? 'Nyalakan audio' : 'Matikan audio');
  }

  function play() {
    if (optedOut || !stage || !audio.paused) return;
    if (stage === 'launch') {
      audio.currentTime = Math.max(0, (performance.now() - Number(intro.dataset.startedAt)) / 1000);
    }
    const requestedStage = stage;
    audio.play().then(() => {
      prompts.forEach(prompt => { prompt.hidden = true; });
    }).catch(error => {
      if (error.name === 'NotAllowedError' && stage === requestedStage && !optedOut) prompts.forEach(prompt => { prompt.hidden = false; });
    });
  }

  function sync() {
    const next = !intro?.isConnected ? 'music' : intro.dataset.startedAt ? 'launch' : '';
    if (!next || next === stage) return;
    stage = next;
    audio.src = stage === 'launch' ? 'portfolio-liftoff.mp3' : 'opening-move.mp3';
    audio.loop = stage === 'music';
    audio.volume = stage === 'launch' ? .40 : .75;
    play();
  }

  button.addEventListener('click', () => {
    optedOut = !optedOut;
    if (optedOut) {
      audio.pause();
      prompts.forEach(prompt => { prompt.hidden = true; });
    } else play();
    update();
  });

  function unlock(event) {
    if (!button.contains(event.target)) play();
  }

  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') unlock(event);
  });
  document.addEventListener('click', unlock);
  document.addEventListener('keydown', unlock);
  new MutationObserver(update).observe(root, {attributeFilter: ['lang']});

  if (intro?.isConnected) {
    const observer = new MutationObserver(() => {
      sync();
      if (!intro.isConnected) observer.disconnect();
    });
    observer.observe(intro, {attributeFilter: ['data-started-at']});
    observer.observe(intro.parentNode, {childList: true});
  }
  sync();
  update();
})();
