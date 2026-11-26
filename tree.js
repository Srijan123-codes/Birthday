// ---------- Heart tree screen ----------
(() => {
  const screen = document.getElementById('stree');
  const canvas = screen.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const kicker = document.getElementById('treekicker');
  const heading = document.getElementById('treename');
  const age = document.getElementById('treeline');
  const hint = screen.querySelector('.tree-hint');

  const greeting = 'Happy Birthday,\nGulabjamun';
  const END = 5; // seconds until the animation is complete

  let width, height, size, branches, hearts, falling, frame, startTime, skipped;

  // Small heart pictures, drawn once and reused
  const sprites = ['#f0548a', '#ff8fb5', '#ffb45e', '#e63d73'].map(colour => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 30);
    g.scale(1.7, 1.7);
    g.beginPath();
    g.moveTo(0, 15);
    g.bezierCurveTo(-22, 0, -16, -17, 0, -7);
    g.bezierCurveTo(16, -17, 22, 0, 0, 15);
    g.fillStyle = colour;
    g.fill();
    g.beginPath();
    g.arc(-7, -5, 3, 0, Math.PI * 2);
    g.fillStyle = '#ffffff88';
    g.fill();
    return c;
  });

  const clamp = x => Math.max(0, Math.min(1, x));

  function build() {
    width = screen.clientWidth;
    height = screen.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    size = Math.min(width * 0.9 / 32, height * 0.46 / 30);
    const cx = width / 2;
    const cy = height * 0.3;

    // Trunk, then branches that split again and again
    const fork = { x: cx, y: cy + size * 11 };
    branches = [{ x1: cx + size * 2, y1: height, x2: fork.x, y2: fork.y, w: size * 0.7, from: 0.6, to: 1.6 }];

    function grow(x, y, angle, length, level) {
      const x2 = x + Math.sin(angle) * length;
      const y2 = y - Math.cos(angle) * length;
      const from = 1.6 + level * 0.35;
      branches.push({ x1: x, y1: y, x2, y2, w: size * (0.45 - level * 0.09), from, to: from + 0.35 });
      if (level < 3) {
        grow(x2, y2, angle - 0.4, length * 0.75, level + 1);
        grow(x2, y2, angle + 0.4, length * 0.75, level + 1);
      }
    }
    [-0.65, 0, 0.65].forEach(a => grow(fork.x, fork.y, a, size * 6.5, 0));

    // Hearts scattered inside a big heart shape, appearing from the bottom up
    hearts = [];
    for (let i = 0; i < 750; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.42);
      const x = 16 * Math.sin(t) ** 3 * r;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r;
      hearts.push({
        x: cx + x * size,
        y: cy + y * size,
        s: size * (1.6 + Math.random() * 1.3),
        turn: (Math.random() - 0.5) * 0.8,
        from: 2.8 + clamp((17 - y) / 29) * 1.4 + Math.random() * 0.4,
        sprite: sprites[i % sprites.length]
      });
    }

    falling = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * width,
      offset: Math.random(),
      speed: 0.07 + Math.random() * 0.07,
      s: size * (0.7 + Math.random() * 0.7),
      sprite: sprites[i % sprites.length]
    }));
  }

  function drawHeart(sprite, x, y, s, turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  function draw(now) {
    const t = (now - startTime) / 1000 + (skipped ? END : 0);
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = '#6b4144';
    ctx.lineCap = 'round';
    branches.forEach(b => {
      const p = clamp((t - b.from) / (b.to - b.from));
      if (!p) return;
      ctx.lineWidth = b.w;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x1 + (b.x2 - b.x1) * p, b.y1 + (b.y2 - b.y1) * p);
      ctx.stroke();
    });

    const beat = t > END ? 1 + Math.sin(t * 3) * 0.04 : 1;
    hearts.forEach(h => {
      const p = clamp((t - h.from) / 0.4);
      if (p) drawHeart(h.sprite, h.x, h.y, h.s * p * beat, h.turn);
    });

    if (t > 4) {
      falling.forEach(f => {
        const p = ((t - 4) * f.speed + f.offset) % 1;
        drawHeart(f.sprite, f.x + Math.sin(p * 9) * 12, height * (0.35 + p * 0.7), f.s, Math.sin(p * 7) * 0.5);
      });
    }

    // Words
    kicker.classList.toggle('show', t > 2);
    const letters = Math.floor(clamp((t - 2.4) / 1.4) * greeting.length);
    heading.textContent = greeting.slice(0, letters);
    age.classList.toggle('show', t > 4);
    hint.classList.toggle('show', t > END);

    frame = requestAnimationFrame(draw);
  }

  function start() {
    cancelAnimationFrame(frame);
    skipped = false;
    heading.textContent = '';
    [kicker, age, hint].forEach(el => el.classList.remove('show'));
    build();
    startTime = performance.now();
    frame = requestAnimationFrame(draw);
  }

  // First tap finishes the animation, the next one moves on to the cake
  screen.addEventListener('click', () => {
    if (!skipped && performance.now() - startTime < END * 1000) {
      skipped = true;
    } else {
      go('cake');
    }
  });

  window.addEventListener('resize', () => {
    if (screen.classList.contains('active')) build();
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