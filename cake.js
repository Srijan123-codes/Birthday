// ---------- Cake baking screen ----------
(() => {
  const screen = document.getElementById('scake');
  const canvas = screen.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const wish = screen.querySelector('.cake-wish');
  const status = screen.querySelector('.cake-status');

  const message = 'Happy Birthday, Gulabjamun!';
  const END = 7.5; // seconds until the animation is complete
  const colours = ['#ff8fbd', '#ffd58f', '#bda2ff', '#7ee7d4', '#ff7a6b'];

  let width, height, unit, specks, burst, frame, startTime, skipped;

  const clamp = x => Math.max(0, Math.min(1, x));
  const progress = (t, from, length) => clamp((t - from) / length);

  function resize() {
    width = screen.clientWidth;
    height = screen.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    unit = Math.min(width / 360, height / 700);
  }

  function box(x, y, w, h, radius, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function dot(x, y, r, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // The cake is drawn around (0, 0), which is the middle of the plate
  function drawCake(t) {
    ctx.save();
    ctx.translate(width / 2, height * 0.68);
    ctx.scale(unit, unit);

    box(-90, 0, 180, 5, 3, '#fff1e8');

    // Three layers drop in one by one and squash as they land
    [0.4, 1.3, 2.2].forEach((from, i) => {
      const p = progress(t, from, 0.5);
      if (!p) return;
      const landing = progress(t, from + 0.5, 0.3);
      const squash = Math.sin(landing * Math.PI) * 0.18;
      const w = 148 * (1 + squash * 0.4);
      const h = 28 * (1 - squash);
      const y = -i * 28 - h - (1 - p * p) * 320;
      box(-w / 2, y, w, h, 6, '#f3a0c0');
      box(-w / 2, y + h * 0.62, w, h * 0.38, 4, '#d05a8c');
    });

    const top = -84;

    // Icing falls as a drop, spreads across the top, then drips
    const pour = progress(t, 3.2, 0.45);
    if (pour > 0 && pour < 1) {
      ctx.fillStyle = '#fff8fb';
      ctx.beginPath();
      ctx.ellipse(0, top - 220 * (1 - pour * pour) - 22, 9, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const spread = progress(t, 3.65, 0.5);
    if (spread) {
      const w = 40 + 114 * spread;
      box(-w / 2, top - 8, w, 22, 11, '#fff8fb');
      [[-62, 34], [-36, 17], [-8, 27], [24, 14], [58, 38]].forEach(([x, length], i) => {
        const drip = progress(t, 4.05 + i * 0.1, 0.6);
        if (drip) box(x - 6, top + 4, 12, 8 + length * drip, 6, '#fff8fb');
      });
    }

    // Candle drops in and lights up
    const candle = progress(t, 4.9, 0.5);
    if (candle) {
      const y = top - 50 - (1 - candle * candle) * 260;
      box(-4, y, 8, 44, 2, '#fff1d8');
      box(-4, y + 12, 8, 5, 0, '#ff8fbd');
      box(-4, y + 28, 8, 5, 0, '#ff8fbd');

      if (t > 5.45) {
        const flicker = 1 + Math.sin(t * 18) * 0.08;
        ctx.shadowColor = '#ffae35';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#ffb53e';
        ctx.beginPath();
        ctx.ellipse(0, y - 10, 6, 11 * flicker, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        dot(0, y - 7, 3, '#fff4b8');
      }
    }
    ctx.restore();
  }

  function draw(now) {
    const t = (now - startTime) / 1000 + (skipped ? END : 0);
    ctx.clearRect(0, 0, width, height);

    // Gently falling sprinkles
    specks.forEach((s, i) => {
      const y = ((s.y + t * s.speed) % 1) * height;
      ctx.globalAlpha = 0.65;
      if (i % 2) dot(s.x * width, y, 2.5, '#f5d5ea');
      else box(s.x * width, y, 7, 4, 1, '#e579b0');
    });
    ctx.globalAlpha = 1;

    drawCake(t);

    // Confetti burst from the candle once it is lit
    const age = t - 5.6;
    if (age > 0 && age < 2) {
      ctx.globalAlpha = 1 - age / 2;
      burst.forEach(b => {
        dot(
          width / 2 + b.vx * age * unit,
          height * 0.68 + (-145 + b.vy * age + 160 * age * age) * unit,
          b.r * unit,
          b.colour
        );
      });
      ctx.globalAlpha = 1;
    }

    // Words
    wish.textContent = message.slice(0, Math.floor(progress(t, 5.7, 1.4) * message.length));
    const text = t < 5.6 ? 'Baking something sweet…' : t < END ? 'Make a wish 🕯️' : 'Tap anywhere to continue';
    if (status.textContent !== text) status.textContent = text;

    frame = requestAnimationFrame(draw);
  }

  function start() {
    cancelAnimationFrame(frame);
    skipped = false;
    resize();
    specks = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.03 + Math.random() * 0.06
    }));
    burst = Array.from({ length: 55 }, (_, i) => ({
      vx: (Math.random() - 0.5) * 220,
      vy: -60 - Math.random() * 200,
      r: 2 + Math.random() * 3,
      colour: colours[i % colours.length]
    }));
    startTime = performance.now();
    draw(startTime);
  }

  // First tap finishes the animation, the next one moves on to the balloons
  screen.addEventListener('click', () => {
    if (!skipped && performance.now() - startTime < END * 1000) {
      skipped = true;
    } else {
      go('balloons');
    }
  });

  window.addEventListener('resize', () => {
    if (screen.classList.contains('active')) resize();
  });

  // Start when the screen opens, stop when it closes
  let wasActive = false;
  new MutationObserver(() => {
    const active = screen.classList.contains('active');
    if (active === wasActive) return;
    wasActive = active;
    if (active) start();
    else cancelAnimationFrame(frame);
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });
})();