(() => {
  const intro = document.getElementById('launch-intro');
  if (!intro) return;

  const canvas = intro.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx || motion.matches) {
    intro.remove();
    return;
  }

  const stars = Array.from({length: 185}, () => ({
    x: Math.random(), y: Math.random(), depth: .2 + Math.random() * .8
  }));
  let width, height, scale;
  function resize() {
    width = innerWidth;
    height = innerHeight;
    scale = Math.min(width / 390, height / 740, 1.25);
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function fill(path, paint) {
    ctx.fillStyle = paint;
    ctx.fill(new Path2D(path));
  }

  function gradient(x1, y1, x2, y2, colors) {
    const paint = ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
    return paint;
  }

  function circle(x, y, radius, paint) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = paint;
    ctx.fill();
  }

  function rocket(time, boost) {
    const length = 66 + 9 * Math.sin(time / 39) + boost * 290;
    ctx.save();
    ctx.translate(0, 55);
    ctx.scale(1, length / 80);
    ctx.shadowColor = '#ff682c';
    ctx.shadowBlur = 28;
    fill('M-14 0 Q-17 24 0 80 Q17 24 14 0Z',
      gradient(0, 0, 0, 80, ['#fffed4','#ffb526','#ff582b','#ff483000']));
    ctx.shadowBlur = 0;
    fill('M-9 0 Q-9 24 0 49 Q9 24 9 0Z', '#fffbd3');
    ctx.restore();

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      fill('M19 5 Q47 21 44 63 L20 43Z',
        gradient(22, 15, 45, 58, ['#76edff','#287aff','#2235ac']));
      fill('M22 24 Q37 36 44 63 L19 48Z', '#152c86');
      ctx.restore();
    }
    fill('M-14 38 L-18 56 Q0 62 18 56 L14 38Z',
      gradient(-18, 0, 18, 0, ['#2a386c','#8daddb','#18214c']));
    fill('M0 -90 C-32 -59 -36 4 -21 43 Q0 51 21 43 C36 4 32 -59 0 -90Z',
      gradient(-30, 0, 30, 0, ['#8ba6ee','#f2fcff','#fff','#d4e6ff','#6581c8']));
    fill('M0 -90 Q-14 -76 -21 -52 Q0 -43 21 -52 Q14 -76 0 -90Z',
      gradient(-20, 0, 19, 0, ['#183dc8','#57caff','#346fff','#192d93']));
    fill('M-23 37 Q0 44 23 37 L21 44 Q0 51 -21 44Z','#3460d8');
    circle(0, -15, 19, gradient(0,-34,0,4,['#819ada','#fff']));
    circle(0, -15, 16, '#182b60');
    circle(0, -15, 13, gradient(-8,-26,9,-5,['#82faff','#247ce5','#07184f']));
    circle(-5, -21, 3, '#ffffffda');
    fill('M0 10 Q-10 31 0 66 Q10 31 0 10Z',
      gradient(-5,0,5,0,['#2359d8','#74d9ff','#203799']));
  }

  function draw(time) {
    const boost = Math.max(0, (time - 1050) / 720) ** 2;
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const drift = (time * .075 + boost * 580) * star.depth;
      const x = (star.x * width - drift * .47 % width + width) % width;
      const y = (star.y * height + drift) % height;
      const tail = star.depth * (1.5 + boost * 95);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - tail * .47, y + tail);
      ctx.strokeStyle = 'rgba(190,225,255,' + star.depth * .8 + ')';
      ctx.lineWidth = star.depth * 1.7;
      ctx.stroke();
    }

    ctx.save();
    const lift = height * (.14 * Math.max(0, 1 - time / 600) ** 3 - boost);
    ctx.translate(width / 2 - lift * .47, height * .405 + lift);
    ctx.rotate(.44 + Math.sin(time / 220) * .03);
    ctx.scale(scale, scale);
    rocket(time, boost);
    ctx.restore();
  }

  const start = performance.now();
  function tick(now) {
    const time = now - start;
    if (!intro.isConnected || motion.matches || time > 2100) {
      intro.remove();
      return;
    }
    if (width !== innerWidth || height !== innerHeight) resize();
    draw(time);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
