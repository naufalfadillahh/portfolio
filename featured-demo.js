(() => {
  const video = document.querySelector('#req-demo');
  const button = document.querySelector('.featured-play');
  const project = document.querySelector('.featured-project');
  const chapterGroup = document.querySelector('.featured-chapters');
  if (!video || !button || !project || !chapterGroup || !('IntersectionObserver' in window)) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const chapters = [...chapterGroup.querySelectorAll('[data-start]')].map(element => ({
    element,
    start: Number(element.dataset.start),
    seek: Number(element.dataset.seek),
  }));
  let inView = false;
  let userChoice;
  let entered = false;
  let glowFrame = 0;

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

  function updateChapters(time = video.currentTime) {
    chapters.forEach(({ element, start }, index) => {
      const end = chapters[index + 1]?.start ?? video.duration;
      const progress = end > start ? Math.max(0, Math.min(1, (time - start) / (end - start))) : 0;
      const active = time >= start && (!Number.isFinite(end) || time < end || index === chapters.length - 1);
      if (active) element.setAttribute('aria-current', 'true');
      else element.removeAttribute('aria-current');
      element.style.setProperty('--chapter-progress', `${progress * 100}%`);
    });
  }

  chapters.forEach(({ element, seek }) => {
    element.addEventListener('click', () => {
      if (video.readyState === HTMLMediaElement.HAVE_NOTHING) {
        video.preload = 'auto';
        video.load();
      }
      video.currentTime = seek;
      updateChapters(seek);
    });
  });
  video.addEventListener('timeupdate', () => updateChapters());
  video.addEventListener('seeked', () => updateChapters());

  function resetGlow() {
    cancelAnimationFrame(glowFrame);
    glowFrame = 0;
    project.style.removeProperty('--glow-x');
    project.style.removeProperty('--glow-y');
  }

  project.addEventListener('pointermove', ({ clientX, clientY }) => {
    if (!finePointer.matches || reducedMotion.matches || glowFrame) return;
    glowFrame = requestAnimationFrame(() => {
      const bounds = project.getBoundingClientRect();
      project.style.setProperty('--glow-x', `${clientX - bounds.left}px`);
      project.style.setProperty('--glow-y', `${clientY - bounds.top}px`);
      glowFrame = 0;
    });
  });
  project.addEventListener('pointerleave', resetGlow);

  video.muted = true;
  video.controls = false;
  button.hidden = false;
  chapterGroup.hidden = false;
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
    resetGlow();
    syncPlayback();
  });

  new IntersectionObserver(([entry]) => {
    if (!entered && entry.intersectionRatio >= .1) {
      entered = true;
      project.classList.add('is-entering');
    }
    inView = entry.intersectionRatio >= .45;
    syncPlayback();
  }, { threshold: [.1, .45] }).observe(video);
})();
