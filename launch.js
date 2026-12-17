(() => {
  const intro = document.getElementById('launch-intro');
  if (!intro) return;
  const canvas = intro.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = new Image();
  frames.src = 'launch-frames.webp';
  const stars = Array.from({length: 165}, () => ({
    x: Math.random(), y: Math.random(), depth: .15 + Math.random() * .85
  }));
  const warm = document.documentElement.dataset.theme === 'dark';
  const glow = warm ? '#ff8033' : '#41baff';
  const edge = warm ? '#ffb64b' : '#77ebff';
  let width, height, scale;

  function resize() {
    width = innerWidth;
    height = innerHeight;
    scale = Math.min(width / 520, height / 860, 1.28);
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function exhaust(x, radius, length, time) {
    ctx.save();
    ctx.translate(x, 92);
    ctx.globalCompositeOperation = 'lighter';
    const bloom = ctx.createRadialGradient(0, 8, 0, 0, 8, radius * 4);
    bloom.addColorStop(0, '#fff4c9');
    bloom.addColorStop(.2, glow + 'a0');
    bloom.addColorStop(1, glow + '00');
    ctx.fillStyle = bloom;
    ctx.fillRect(-radius * 4, -radius * 4, radius * 8, radius * 9);
    for (let layer = 0; layer < 3; layer++) {
      const w = radius * (1.35 - layer * .42);
      const h = length * (1 - layer * .23) * (1 + .065 * Math.sin(time / 23 + layer + x));
      const flame = ctx.createLinearGradient(0, 0, 0, h);
      flame.addColorStop(0, '#fffaff');
      flame.addColorStop(.25, layer ? '#fff4da' : edge + 'ac');
      flame.addColorStop(1, glow + '00');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-w * .65, 0);
      ctx.bezierCurveTo(-w, h * .2, -w * .4, h * .74, 0, h);
      ctx.bezierCurveTo(w * .4, h * .74, w, h * .2, w * .65, 0);
      ctx.fill();
    }
    ctx.restore();
  }

  function animate(start) {
    function draw(now) {
      const t = now - start;
      if (!intro.isConnected || motion.matches || t > 2450) {
        intro.remove();
        return;
      }
      if (width !== innerWidth || height !== innerHeight) resize();
      const thrust = Math.max(0, (t - 1290) / 820) ** 2;
      const approach = Math.max(0, 1 - t / 950) ** 3;
      const tilt = .41 + .21 * approach + .15 * thrust;
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        const drift = (t * .05 + thrust * 530) * star.depth;
        const x = (star.x * width - drift * .48 % width + width) % width;
        const y = (star.y * height + drift) % height;
        const tail = star.depth * (1.7 + thrust * 120);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - tail * .48, y + tail);
        ctx.strokeStyle = 'rgba(237,241,255,' + star.depth * .72 + ')';
        ctx.lineWidth = star.depth * 1.6;
        ctx.stroke();
      }
      const lift = height * (.2 * approach - thrust * .86);
      ctx.save();
      ctx.translate(width / 2 - lift * .5, height * .38 + lift);
      ctx.rotate(tilt);
      const size = scale * (1.12 + .29 * approach - .18 * Math.min(1, thrust));
      ctx.scale(size, size);
      const progress = Math.min(1, t / 1950);
      const frame = Math.round(progress * 23);
      const separation = 27.94 * Math.cos(-.82 + frame * .061);
      const plume = 99 + thrust * 395;
      exhaust(-separation, 6.5, plume * .78, t);
      exhaust(separation, 6.5, plume * .78, t);
      exhaust(0, 13, plume, t);
      ctx.drawImage(frames, frame % 6 * 240, Math.floor(frame / 6) * 480,
        240, 480, -60, -120, 120, 240);
      ctx.restore();
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  if (!ctx || motion.matches) {
    intro.remove();
    return;
  }
  frames.decode().then(() => {
    if (!intro.isConnected) return;
    intro.classList.add('flying');
    animate(performance.now());
  }).catch(() => intro.remove());
})();
