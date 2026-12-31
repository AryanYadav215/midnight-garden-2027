(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const ARRIVAL = 9.8;
  const colors = [
    ['#5f153f', '#ce5681', '#ffb0c2', '#ffe0ac'],
    ['#6b2449', '#f36e88', '#ffb7a8', '#ffdd91'],
    ['#5c214a', '#9649a0', '#dda0ee', '#ffd2ce'],
    ['#2c2c73', '#6764c5', '#afafff', '#ffe2a5'],
    ['#8e492e', '#e29259', '#ffcca4', '#fff1bd'],
    ['#69435c', '#df9da9', '#fff0d7', '#fff8d1'],
    ['#264750', '#56818b', '#9bd2cd', '#ffe8aa'],
  ];
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (from, to, t) => from + (to - from) * t;
  const smooth = t => {
    const p = clamp(t, 0, 1);
    return p * p * (3 - 2 * p);
  };

  function randomGenerator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function createSprite(size) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = size;
    return sprite;
  }

  function flowerSprite(palette, variety) {
    const sprite = createSprite(112);
    const ctx = sprite.getContext('2d');
    const [shadow, base, edge, center] = palette;
    ctx.translate(56, 56);
    const count = [8, 6, 12, 5, 10, 8, 6][variety];

    const haze = ctx.createRadialGradient(0, 0, 14, 0, 0, 56);
    haze.addColorStop(0, base + '80');
    haze.addColorStop(1, base + '00');
    ctx.fillStyle = haze;
    ctx.fillRect(-56, -56, 112, 112);

    for (let layer = 0; layer < 3; layer++) {
      const radius = 42 - layer * 11;
      const petals = count - layer;
      const spread = (variety === 2 || variety === 4 ? .24 : .37) * radius;
      const color = ctx.createLinearGradient(0, 0, 0, -radius);
      color.addColorStop(0, shadow);
      color.addColorStop(.54, base);
      color.addColorStop(1, edge);

      for (let petal = 0; petal < petals; petal++) {
        ctx.save();
        ctx.rotate(petal / petals * TAU + layer * .33);
        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.bezierCurveTo(-spread * .65, -radius * .24, -spread * 1.6, -radius * .82, -spread * .55, -radius);
        ctx.bezierCurveTo(spread * .62, -radius * 1.09, spread * 1.48, -radius * .69, 0, 3);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = edge + '61';
        ctx.lineWidth = .85;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.quadraticCurveTo(spread * .44, -radius * .44, -spread * .08, -radius * .83);
        ctx.strokeStyle = edge + '40';
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = center;
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996;
      const r = Math.sqrt(i / 15) * 6;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, i < 6 ? 1.55 : 1.04, 0, TAU);
      ctx.fill();
    }

    return sprite;
  }

  function makeFlowerBed() {
    const random = randomGenerator(73851);
    const plants = [];
    function plant(x, z, type, size, height) {
      plants.push({
        x, z, type, size, height,
        tilt: (random() - .5) * .8,
        phase: random() * TAU,
        lift: random(),
        green: random() < .5,
      });
    }

    // Fill the beds from the heart's contour inwards, with a brighter rim.
    for (let i = 0; i < 1900; i++) {
      const a = random() * TAU;
      const rim = i < 260;
      const r = rim ? .93 + random() * .10 : Math.sqrt(random()) * .96;
      const x = Math.pow(Math.sin(a), 3) * 10.3 * r;
      const z = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * -.57 * r;
      const type = rim ? (random() < .7 ? 5 : 4) : Math.floor(random() * colors.length);
      plant(x + (random() - .5) * .42, z + (random() - .5) * .42, type, .24 + random() ** 2 * .72, .2 + random() ** 2 * 1.02);
    }

    for (let i = 0; i < 950; i++) {
      const a = random() * TAU;
      const r = 11.5 + random() ** 1.45 * 21;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r * .84;
      const type = random() < .65 ? Math.floor(random() * 4) : Math.floor(random() * colors.length);
      plant(x, z, type, .28 + random() ** 2 * .92, .25 + random() ** 2 * 1.4);
    }
    return plants;
  }

  function portraitPetals(photo) {
    const width = 223;
    const height = 272;
    const sample = document.createElement('canvas');
    sample.width = width;
    sample.height = height;
    const ctx = sample.getContext('2d', { willReadFrequently: true });
    const crop = { x: 650, y: 0, width: 865, height: 1050 };
    ctx.save();
    ctx.setTransform(width / crop.width, 0, 0, height / crop.height, 0, 0);
    ctx.translate(-crop.x, -crop.y);

    // Trace the subject in the supplied photo so the garden leaves the backdrop behind.
    ctx.beginPath();
    ctx.moveTo(928, -10);
    ctx.bezierCurveTo(816, 48, 768, 175, 743, 302);
    ctx.bezierCurveTo(720, 408, 704, 502, 722, 590);
    ctx.bezierCurveTo(729, 634, 717, 641, 677, 648);
    ctx.bezierCurveTo(626, 679, 614, 729, 585, 803);
    ctx.lineTo(569, 1010);
    ctx.bezierCurveTo(778, 1062, 1126, 1095, 1466, 1014);
    ctx.bezierCurveTo(1455, 908, 1489, 788, 1494, 693);
    ctx.bezierCurveTo(1487, 614, 1420, 561, 1343, 551);
    ctx.bezierCurveTo(1320, 511, 1329, 408, 1320, 343);
    ctx.bezierCurveTo(1315, 219, 1329, 170, 1270, 57);
    ctx.bezierCurveTo(1244, 15, 1210, -7, 1179, -13);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(photo, 0, 0, 1920, 1080);
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, width, height).data;

    const petals = [];
    const random = randomGenerator(219324);
    for (let y = 1; y < height - 1; y += 2) {
      for (let x = 1; x < width - 1; x += 2) {
        const i = (y * width + x) * 4;
        const [r, g, b, alpha] = pixels.subarray(i, i + 4);
        if (alpha < 170) continue;

        const edge = Math.min(.22 + y / 16, .14 + (height - y) / 28, 1);
        if (random() > edge) continue;
        const light = (r * .22 + g * .68 + b * .1) / 255;
        const hue = light < .27 ? 316 - random() * 48 : 16 + (g - b) * .18 - random() * 11;
        const pink = r - g > 68 && b - g > 19;
        const isHighlight = random() < .072;
        const brightness = 12 + light ** .88 * 75 + (random() - .5) * 9;
        const saturation = pink ? 69 : 48 + random() * 24;
        const color = 'hsl(' + (pink ? 335 + random() * 24 : hue) + ' ' + saturation + '% ' + clamp(brightness + (isHighlight ? 13 : 0), 10, 93) + '%)';
        petals.push({
          u: (x + (random() - .5) * 1.5) / width,
          v: (y + (random() - .5) * 1.5) / height,
          color,
          face: 1 - smooth(Math.hypot((x / width - .56) * 4.8, (y / height - .43) * 3.4)),
          specular: isHighlight,
          phase: random() * TAU,
          delay: random() * .37,
          radius: .67 + random() * .76,
          origin: Math.floor(random() * 1700),
        });
      }
    }
    ctx.globalCompositeOperation = 'destination-in';
    const matte = ctx.createLinearGradient(0, 0, 0, height);
    matte.addColorStop(0, '#ffffff00');
    matte.addColorStop(.07, '#ffffff');
    matte.addColorStop(.82, '#ffffff');
    matte.addColorStop(1, '#ffffff00');
    ctx.fillStyle = matte;
    ctx.fillRect(0, 0, width, height);
    return { petals, sample };
  }

  function makeSky() {
    const random = randomGenerator(111806);
    return Array.from({ length: 330 }, () => ({
      x: random(), y: random(),
      opacity: .13 + random() ** 2 * .71, size: .35 + random() ** 5 * 1.45,
      phase: random() * TAU,
    }));
  }

  const shots = [
    [0, -.23, 1.28, 28, .46],
    [2.15, -.08, .72, 21, .43],
    [4.2, .67, .20, 13, .45],
    [6.5, 1.18, .57, 20.5, .48],
  ];

  function cameraAt(time, width, height) {
    let pos = shots[shots.length - 1];
    for (let i = 1; i < shots.length; i++) {
      const next = shots[i];
      if (time < next[0]) {
        const start = shots[i - 1];
        const u = smooth((time - start[0]) / (next[0] - start[0]));
        pos = start.map((value, index) => lerp(value, next[index], u));
        break;
      }
    }
    const [, angle, pitch, distance, center] = pos;
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    const sinP = Math.sin(pitch);
    const cosP = Math.cos(pitch);
    const focal = Math.min(width * 1.1, height * .89);

    return (x, y, z) => {
      const front = x * sinA + z * cosA;
      const depth = distance - front * cosP - y * sinP;
      const scale = focal / Math.max(depth, .4);
      return {
        x: width / 2 + (x * cosA - z * sinA) * scale,
        y: height * center + (front * sinP - y * cosP) * scale,
        scale, depth,
      };
    };
  }

  function drawButterfly(ctx, x, y, size, time, phase, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 1.65 + phase) * .53);
    const flap = .24 + Math.abs(Math.sin(time * 11 + phase)) * .76;
    ctx.scale(size, size);
    ctx.lineWidth = .045;
    ctx.strokeStyle = tint;
    ctx.fillStyle = tint + '77';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * flap, 1);
      ctx.beginPath();
      ctx.moveTo(0, .11);
      ctx.bezierCurveTo(.18, -.79, 1.28, -.91, .82, -.27);
      ctx.bezierCurveTo(.75, -.14, .47, -.04, .3, 0);
      ctx.bezierCurveTo(.89, -.08, .8, .64, .47, .48);
      ctx.quadraticCurveTo(.18, .55, 0, .11);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, .11);
      ctx.quadraticCurveTo(.41, -.39, .68, -.45);
      ctx.moveTo(.08, .16);
      ctx.quadraticCurveTo(.31, .12, .54, .34);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#fff3d0';
    ctx.fillRect(-.035, -.23, .07, .54);
    ctx.restore();
  }

  function createGarden(canvas, photo, onArrival, onCheckpoint) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const sky = createSprite(1);
    const skyCtx = sky.getContext('2d', { alpha: false });
    const stars = makeSky();
    const sprites = colors.map(flowerSprite);
    const plants = makeFlowerBed();
    const { petals, sample } = portraitPetals(photo);
    const movement = matchMedia('(prefers-reduced-motion: reduce)');
    const clock = window.createGardenClock(ARRIVAL, onCheckpoint);
    let currentTime = 0;
    let width, height, ratio, portraitLayer, frame = 0, settled = false, frozen = false;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = sky.width = Math.round(width * ratio);
      canvas.height = sky.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      skyCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      portraitLayer = null;

      const skyGradient = skyCtx.createLinearGradient(0, 0, 0, height);
      skyGradient.addColorStop(0, '#090a19');
      skyGradient.addColorStop(.58, '#1a1027');
      skyGradient.addColorStop(1, '#251424');
      skyCtx.fillStyle = skyGradient;
      skyCtx.fillRect(0, 0, width, height);
      const moonX = width * .80;
      const moonY = height * .19;
      const moonSize = clamp(width * .038, 15, 35);
      const glow = skyCtx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonSize * 4.9);
      glow.addColorStop(0, '#fff0c2');
      glow.addColorStop(.20, '#f5d8a5');
      glow.addColorStop(.29, '#a68bc346');
      glow.addColorStop(1, '#7863a300');
      skyCtx.fillStyle = glow;
      skyCtx.fillRect(0, 0, width, height);

      for (const star of stars) {
        skyCtx.fillStyle = 'rgba(255, 226, 218, ' + star.opacity + ')';
        skyCtx.fillRect(star.x * width, star.y * height, star.size, star.size);
      }
      if (frozen || clock.paused) render(frozen ? ARRIVAL : currentTime, false);
    }

    function render(time, animate) {
      ctx.drawImage(sky, 0, 0, width, height);

      const depart = smooth((time - 5.6) / 3.35);
      const portraitWidth = Math.min(width * .90, height * .64, 650);
      const portraitHeight = portraitWidth * 272 / 223;
      const portraitTop = Math.min((height - portraitHeight) * .39, height * .17);
      const portraitLeft = (width - portraitWidth) / 2;
      const project = cameraAt(time, width, height);

      const mist = ctx.createRadialGradient(width / 2, height * .6, 0, width / 2, height * .6, Math.max(height, width) * .53);
      mist.addColorStop(0, 'rgba(118, 49, 114, ' + (.17 + depart * .14) + ')');
      mist.addColorStop(1, '#4f285600');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, width, height);

      const flowerFade = 1 - depart * .80;
      const groundShift = depart * height * .40;
      const visible = [];
      for (const plant of plants) {
        if (depart > .84 && plant.lift > .61) continue;
        const sway = animate ? Math.sin(time * 1.6 + plant.phase) * .15 : 0;
        const top = project(plant.x + sway * plant.height, plant.height, plant.z);
        const size = Math.min(205, top.scale * plant.size * 1.12);
        const y = top.y + groundShift;
        if (size < 2 || top.depth < .75 || top.x < -size || top.x > width + size || y < -size || y > height + size) continue;
        visible.push({ plant, top, y, size });
      }
      visible.sort((a, b) => b.top.depth - a.top.depth);
      for (const { plant, top, y, size } of visible) {
        ctx.globalAlpha = flowerFade * (.73 + .27 * plant.lift);
        const base = project(plant.x, 0, plant.z);
        if (size > 9) {
          ctx.strokeStyle = plant.green ? '#35544b' : '#473352';
          ctx.lineWidth = Math.max(1, size * .054);
          ctx.beginPath();
          ctx.moveTo(base.x, base.y + groundShift);
          ctx.quadraticCurveTo(base.x + size * plant.tilt, y + size * .17, top.x, y);
          ctx.stroke();
        }
        ctx.drawImage(sprites[plant.type], top.x - size / 2, y - size * .50, size, size * .94);
      }
      ctx.globalAlpha = 1;

      const resolve = smooth((time - 8.60) / 1.18);
      if (resolve > 0) {
        ctx.globalAlpha = resolve * .93;
        ctx.drawImage(sample, portraitLeft, portraitTop, portraitWidth, portraitHeight);
        ctx.globalAlpha = 1;
      }

      if (time >= ARRIVAL && portraitLayer) {
        ctx.drawImage(portraitLayer, 0, 0, width, height);
      } else if (time >= 5.25) {
        let painter = ctx;
        if (time >= ARRIVAL) {
          portraitLayer = document.createElement('canvas');
          portraitLayer.width = canvas.width;
          portraitLayer.height = canvas.height;
          painter = portraitLayer.getContext('2d');
          painter.setTransform(ratio, 0, 0, ratio, 0, 0);
        }
        const unit = portraitWidth / 223;
        const originCamera = cameraAt(6.5, width, height);
        const origins = plants.slice(0, 1700).map(plant => originCamera(plant.x, plant.height, plant.z));
        const alpha = smooth((time - 5.25) / 1.25);
        for (const petal of petals) {
          const travel = smooth(((time - 5.25) / 4.2 - petal.delay) / .66);
          if (travel === 0) continue;
          const { x: fromX, y: fromY } = origins[petal.origin];
          const bend = Math.sin(travel * Math.PI) * (1 - travel * .34);
          const x = lerp(fromX, portraitLeft + petal.u * portraitWidth, travel)
            + Math.cos(petal.phase + travel * 5) * bend * width * .24;
          const y = lerp(fromY, portraitTop + petal.v * portraitHeight, travel)
            + Math.sin(petal.phase + travel * 3) * bend * height * .20 - bend * height * .18;
          const radius = unit * petal.radius * (1 + bend * .38);
          painter.globalAlpha = alpha * (1 - resolve * (.35 + petal.face * .55));
          painter.fillStyle = petal.color;
          painter.beginPath();
          painter.ellipse(x, y, radius * 1.13, radius * .73, petal.phase + bend * 4, 0, TAU);
          painter.fill();
          if (petal.specular) {
            painter.globalAlpha = (.1 + .18 * Math.sin(time * 2.8 + petal.phase) ** 2) * alpha;
            painter.fillStyle = '#fff0ce';
            painter.fillRect(x + radius * .38, y - radius * .30, radius * .5, radius * .5);
          }
        }
        painter.globalAlpha = 1;
        if (portraitLayer) ctx.drawImage(portraitLayer, 0, 0, width, height);
      }

      // Motes stay in the scene even after the flower portrait has settled.
      for (let i = 0; i < 72; i++) {
        const star = stars[i];
        const pulse = animate ? .42 + .46 * Math.sin(time * 1.8 + star.phase) ** 2 : .6;
        const drift = animate ? Math.sin(time * .36 + star.phase) : 0;
        const x = star.x * width + drift * 18;
        const y = star.y * height * .91 + drift * 28;
        const size = star.size * 2.1 + .6;
        ctx.fillStyle = i % 3 ? '#ffe1a9' : '#ff9dd1';
        ctx.globalAlpha = pulse * .18;
        ctx.beginPath();
        ctx.arc(x, y, size * 2.4, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(x, y, size * .60, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = 0; i < 15; i++) {
        const star = stars[i + 72];
        const phase = star.phase;
        const a = phase + (animate ? time * (.22 + i % 3 * .04) : 2);
        const x = width * .5 + Math.cos(a) * width * (.20 + star.x * .29);
        const y = height * (.48 + Math.sin(a * 1.79 + i) * (.17 + star.y * .24));
        const size = clamp(width * .012, 7, 14) * (.6 + star.x);
        drawButterfly(ctx, x, y, size, animate ? time : .2, phase, ['#f598c6', '#ffcb85', '#a8a2fc'][i % 3]);
      }
    }

    function finish() {
      if (!settled) {
        settled = true;
        onArrival();
      }
    }

    function tick(now) {
      currentTime = clock.read(now, movement.matches);
      render(currentTime, !movement.matches);
      if (currentTime >= ARRIVAL) {
        frozen = movement.matches;
        finish();
      }
      if (!clock.paused && !movement.matches) frame = requestAnimationFrame(tick);
    }

    function jumpToPortrait() {
      cancelAnimationFrame(frame);
      frozen = true;
      render(ARRIVAL, false);
      finish();
    }

    function play() {
      cancelAnimationFrame(frame);
      settled = false;
      frozen = false;
      clock.reset();
      frame = requestAnimationFrame(tick);
    }

    resize();
    addEventListener('resize', resize);
    movement.addEventListener('change', () => {
      if (movement.matches && !clock.paused) jumpToPortrait();
    });
    return { play, jumpToPortrait, resume() {
      if (clock.resume()) frame = requestAnimationFrame(tick);
    } };
  }

  window.createMidnightGarden = createGarden;
})();
