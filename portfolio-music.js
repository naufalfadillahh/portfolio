(() => {
  const button = document.getElementById('musicBtn');
  const audio = document.getElementById('portfolioMusic');
  const intro = document.getElementById('launch-intro');
  const root = document.documentElement;
  let stage;
  let optedOut = false;

  function update() {
    const playing = !audio.paused;
    const english = root.lang === 'en';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', english ? 'Portfolio audio' : 'Audio portofolio');
    button.title = english
      ? (playing ? 'Pause audio' : 'Play audio')
      : (playing ? 'Jeda audio' : 'Nyalakan audio');
  }

  function play() {
    if (optedOut || !stage || !audio.paused) return;
    if (stage === 'launch') {
      audio.currentTime = Math.max(0, (performance.now() - Number(intro.dataset.startedAt)) / 1000);
    }
    audio.play().catch(update);
  }

  function sync() {
    const next = !intro?.isConnected ? 'music' : intro.dataset.startedAt ? 'launch' : '';
    if (!next || next === stage) return;
    stage = next;
    audio.src = stage === 'launch' ? 'portfolio-liftoff.mp3' : 'portfolio-violin.mp3';
    audio.loop = stage === 'music';
    audio.volume = stage === 'launch' ? .40 : .63;
    play();
  }

  button.addEventListener('click', () => {
    if (!audio.paused) {
      optedOut = true;
      audio.pause();
    } else {
      optedOut = false;
      play();
    }
  });

  function unlock(event) {
    if (!button.contains(event.target)) play();
  }

  document.addEventListener('click', unlock);
  document.addEventListener('keydown', unlock);
  audio.addEventListener('play', update);
  audio.addEventListener('pause', update);
  audio.addEventListener('ended', update);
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
