(() => {
  const video = document.querySelector('#req-demo');
  const button = document.querySelector('.featured-play');
  if (!video || !button || !('IntersectionObserver' in window)) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let userChoice;

  function syncPlayback() {
    const shouldPlay = inView && !document.hidden && (userChoice ?? !reducedMotion.matches);
    if (!shouldPlay) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }

  function updateButton() {
    button.textContent = video.paused ? 'Putar demo' : 'Jeda demo';
  }

  video.muted = true;
  video.controls = false;
  button.hidden = false;
  button.addEventListener('click', () => {
    userChoice = video.paused;
    if (userChoice && !document.hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', () => {
    userChoice = undefined;
    syncPlayback();
  });

  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .45;
    syncPlayback();
  }, { threshold: .45 }).observe(video);
})();
