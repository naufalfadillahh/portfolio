(() => {
  const button = document.getElementById('musicBtn');
  const music = document.getElementById('portfolioMusic');
  const root = document.documentElement;
  music.volume = .48;

  function update() {
    const playing = !music.paused;
    const label = root.lang === 'en' ? 'Background music' : 'Musik latar';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', label);
    button.title = root.lang === 'en'
      ? (playing ? 'Pause jazz' : 'Play jazz')
      : (playing ? 'Jeda musik jazz' : 'Putar musik jazz');
  }

  button.addEventListener('click', async () => {
    if (!music.paused) {
      music.pause();
      return;
    }
    try {
      await music.play();
    } catch {
      update();
    }
  });
  music.addEventListener('play', update);
  music.addEventListener('pause', update);
  new MutationObserver(update).observe(root, {attributeFilter: ['lang']});
  update();
})();
