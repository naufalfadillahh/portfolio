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
    scale = Math.min(width / 360, height / 620, 1.6);
    const ratio = Math.min(devicePixelRatio, 1.5);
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

  const clamp = value => Math.max(0, Math.min(1, value));
  const palette = getComputedStyle(intro);
  const mesh = index => palette.getPropertyValue('--mesh' + index).trim();
  const steel = mesh(1);
  const groundColor = palette.getPropertyValue('--sky').trim();
  const shadow = warm ? '#211218' : '#0f1a3a';
  const highlight = warm ? '#c18d7b' : '#87aaca';

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function line(x, y, endX, endY, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function light(x, y, radius, color) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, color.slice(0, 7) + '00');
    rect(x - radius, y - radius, 2 * radius, 2 * radius, halo);
  }

  function landscape(span) {
    const sky = ctx.createLinearGradient(0, -205, 0, 15);
    sky.addColorStop(0, glow + '00');
    sky.addColorStop(.82, glow + '45');
    sky.addColorStop(1, edge + 'ac');
    rect(-span, -205, span * 2, 220, sky);
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      ctx.moveTo(-span, 25);
      for (let x = -span; x <= span + 8; x += 8) {
        const ridge = 11 * Math.sin(x / 53 + layer) + 4 * Math.cos(x / 10) + 2 * Math.sin(x);
        ctx.lineTo(x, -17 + layer * 20 + ridge);
      }
      ctx.lineTo(span, 25);
      ctx.fillStyle = layer ? shadow : steel;
      ctx.fill();
    }
    const ground = ctx.createLinearGradient(0, 23, 0, 125);
    ground.addColorStop(0, shadow);
    ground.addColorStop(.5, warm ? '#29161e' : '#172958');
    ground.addColorStop(1, groundColor);
    rect(-span, 23, 2 * span, height / scale);
    for (let x = 22; x < span; x += 42) {
      rect(x, 16, 2, 1, edge);
      rect(-x, 16, 2, 1, edge);
    }
  }

  function tower(time) {
    const release = clamp((time - 440) / 460);
    rect(-104, -169, 26, 171, shadow);
    for (let y = -168; y < -1; y += 24) {
      line(-103, y, -78, y + 24, steel, 3);
      line(-78, y, -103, y + 24, steel, 3);
      rect(-108, y, 34, 3, highlight);
      rect(-106, y + 2, 32, 3, steel);
    }
    for (const x of [-105, -80]) {
      rect(x, -170, 5, 170, steel);
      rect(x + 3, -170, 1.5, 170, highlight);
    }
    rect(-99, -185, 18, 16, steel);
    rect(-97, -182, 14, 5, edge);
    rect(-92, -210, 2, 27, highlight);
    light(-91, -210, 10 + 3 * Math.sin(time / 117), '#ff4331');
    rect(-93, -212, 4, 4, '#ffafa0');
    for (const y of [-140, -61]) {
      ctx.save();
      ctx.translate(-76, y);
      ctx.rotate(release * 1.21);
      const arm = y === -140 ? 57 : 41;
      line(0, 14, arm - 5, 0, steel, 4);
      rect(0, -3, arm, 7, steel);
      rect(0, -3, arm, 1.5, highlight);
      rect(arm - 4, -5, 5, 10, edge);
      ctx.restore();
    }
  }

  function deck(power, release) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      rect(36, 0, 92, 23, shadow);
      rect(36, 0, 92, 4, highlight);
      rect(36, 4, 92, 3, steel);
      for (let x = 43; x < 124; x += 12) {
        rect(x, -9, 1, 9, highlight);
        rect(x, 10, 5, 2, edge);
      }
      rect(43, -9, 84, 1, highlight);
      rect(35, -5, 7, 7, steel);
      ctx.save();
      ctx.translate(37, 1);
      ctx.rotate(release * 1.09);
      line(0, 0, -15, -11, shadow, 7);
      line(0, 0, -15, -11, highlight, 3);
      rect(-18, -13, 7, 5, steel);
      rect(-18, -13, 7, 1.5, edge);
      ctx.restore();
      ctx.restore();
    }
    rect(-36, 1, 72, 21, shadow);
    rect(-143, 22, 286, 5, steel);
    rect(-149, 27, 298, 5, shadow);
    rect(-154, 32, 308, 1, highlight);
    light(0, 12, 100, glow + '35');
    ctx.globalAlpha = power;
    light(0, 13, 85, glow);
    ctx.globalAlpha = 1;
  }

  // Layer coarse billows and fine turbulence into soft, shaded smoke sprites.
  const smooth = value => value * value * (3 - 2 * value);
  function noise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const sx = smooth(x - ix), sy = smooth(y - iy);
    const sample = (u, v) => {
      const n = Math.sin(u * 127.1 + v * 311.7 + seed * 74.7) * 43758.5453;
      return n - Math.floor(n);
    };
    const top = sample(ix, iy) * (1 - sx) + sample(ix + 1, iy) * sx;
    const bottom = sample(ix, iy + 1) * (1 - sx) + sample(ix + 1, iy + 1) * sx;
    return top * (1 - sy) + bottom * sy;
  }

  const tint = warm ? [172, 149, 146] : [150, 167, 184];
  const smokeSprites = Array.from({length: 4}, (_, seed) => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 112;
    const brush = sprite.getContext('2d');
    const pixels = brush.createImageData(112, 112);
    for (let y = 0; y < 112; y++) {
      for (let x = 0; x < 112; x++) {
        const u = x / 112, v = y / 112;
        const coarse = noise(u * 6, v * 6, seed);
        const fine = noise(u * 13, v * 13, seed + 7);
        const detail = noise(u * 29, v * 29, seed + 11);
        const edge = Math.hypot((u - .5) * 2, (v - .5) * 2);
        const density = smooth(clamp((1 - edge * 1.3 + coarse * .5 + fine * .22 - .42) * 1.5));
        const lit = noise(u * 6 - .12, v * 6 - .25, seed) - coarse;
        const shade = 22 * (1 - v) + 34 * lit + 22 * coarse - 19 * fine + 8 * detail;
        const i = (y * 112 + x) * 4;
        pixels.data[i] = tint[0] + shade;
        pixels.data[i + 1] = tint[1] + shade;
        pixels.data[i + 2] = tint[2] + shade;
        pixels.data[i + 3] = 255 * density * smooth(clamp((1 - edge) * 4));
      }
    }
    brush.putImageData(pixels, 0, 0);
    return sprite;
  });

  const puffs = Array.from({length: 46}, (_, i) => ({
    birth: 555 + i * 27,
    side: i % 5 === 0 ? 0 : i % 2 ? -1 : 1,
    drift: 49 + 73 * noise(i * .63, .2, 12),
    rise: 105 + 155 * noise(i * .72, .7, 21),
    size: 53 + 54 * noise(i * .86, .1, 31),
    life: 1290 + 510 * noise(i * .52, .3, 51),
    tumble: Math.sin(i * 7.3) * .65,
    sprite: smokeSprites[i % smokeSprites.length],
  }));

  function vapor(time, camera) {
    for (const puff of puffs) {
      const age = (time - puff.birth) / puff.life;
      if (age <= 0 || age >= 1) continue;
      const spread = 1 - (1 - age) ** 2;
      const x = puff.side * (10 + puff.drift * spread) + Math.sin(age * 5 + puff.tumble) * age * 29 + 38 * age * age;
      const y = 11 - puff.rise * age ** 1.55 - camera / scale * age * .6;
      const diameter = 13 + puff.size * spread + 23 * age * age;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(age * puff.tumble);
      ctx.globalAlpha = .61 * smooth(clamp(age / .15)) * (1 - smooth(clamp((age - .26) / .74)));
      ctx.drawImage(puff.sprite, -diameter, -diameter * .76, 2 * diameter, diameter * 1.52);
      ctx.restore();
    }
  }

  // Larger billows roll toward the camera and spread from the same exhaust source.
  const foregroundPuffs = Array.from({length: 42}, (_, i) => ({
    birth: i < 30 ? 1040 + i * 22 : 1180 + (i - 30) * 31,
    sweep: (i % 6 - 2.5) * .235 + (noise(i * .83, .6, 78) - .5) * .22,
    rise: i < 30
      ? .24 + Math.floor(i / 6) * .205 + noise(i * .71, .3, 86) * .18
      : -.19 - (i >= 36 ? .24 : 0) - noise(i * .64, .2, 89) * .13,
    size: .33 + noise(i * .59, .7, 91) * .18,
    roll: (noise(i * .52, .6, 92) - .5) * 1.1,
    sprite: smokeSprites[i % smokeSprites.length],
  }));

  function foregroundVapor(time, camera) {
    const span = Math.max(width, height * .76);
    for (const puff of foregroundPuffs) {
      const age = clamp((time - puff.birth) / 1170);
      if (!age) continue;
      const spread = 1 - (1 - age) ** 2;
      const linger = Math.max(0, time - puff.birth - 1170) / 1100;
      const x = width / 2 + puff.sweep * width * spread + span * .08 * linger;
      const y = height * .61 + camera * (1 - spread) - height * puff.rise * spread ** 1.33 - height * .075 * linger;
      const radius = span * (.025 + puff.size * spread ** 1.55 + .07 * linger);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(puff.roll * spread);
      ctx.globalAlpha = .76 * smooth(clamp(age * 3.7)) * (1 - .58 * smooth(clamp((time - 2210) / 960)));
      ctx.drawImage(puff.sprite, -radius, -radius * .73, radius * 2, radius * 1.46);
      ctx.restore();
    }
  }

  function animate(start) {
    function draw(now) {
      const time = Math.max(0, now - start);
      if (!intro.isConnected || motion.matches || time > 3200) {
        intro.remove();
        return;
      }
      if (width !== innerWidth || height !== innerHeight) resize();
      const ignition = clamp((time - 530) / 440);
      const travel = Math.max(0, (time - 1050) / 1300) ** 2;
      const altitude = height * travel;
      const camera = Math.max(0, altitude - 95 * scale) * .12;
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        const y = star.y * height + camera * star.depth;
        line(star.x * width, y, star.x * width, y + 1 + travel * star.depth * 16,
          'rgba(237,241,255,' + star.depth * .75 + ')', star.depth * 1.65);
      }
      ctx.save();
      ctx.translate(width / 2, height * .61 + camera);
      ctx.scale(scale, scale);
      landscape(width / scale);
      tower(time);
      const power = ignition * (1 - clamp(travel * 2));
      deck(power, clamp((time - 795) / 250));
      ctx.save();
      ctx.translate(0, -92 - altitude / scale);
      const frame = Math.round(23 * clamp(travel * 1.65));
      const separation = 27.94 * Math.cos(-.82 + frame * .061);
      if (ignition > 0) {
        const plume = Math.min(36 + altitude / scale, 130 + travel * 135);
        ctx.globalAlpha = ignition;
        exhaust(-separation, 6.5, plume * .78, time);
        exhaust(separation, 6.5, plume * .78, time);
        exhaust(0, 13, plume, time);
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(frames, frame % 6 * 240, Math.floor(frame / 6) * 480,
        240, 480, -60, -120, 120, 240);
      ctx.restore();
      vapor(time, camera);
      ctx.restore();
      foregroundVapor(time, camera);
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
    document.documentElement.classList.add('launch-reveal');
    intro.classList.add('flying');
    const startedAt = performance.now();
    intro.dataset.startedAt = startedAt;
    animate(startedAt);
  }).catch(() => intro.remove());
})();
