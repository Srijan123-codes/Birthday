// ---------- Twinkling stars ----------
const starBox = document.getElementById('stars');

for (let i = 0; i < 90; i++) {
  let s = document.createElement('i');
  s.className = 'star';
  s.style.left = Math.random() * 100 + '%';
  s.style.top = Math.random() * 100 + '%';
  s.style.animationDelay = Math.random() * 3 + 's';
  starBox.appendChild(s);
}

// ---------- Floating hearts ----------
for (let i = 0; i < 18; i++) {
  let h = document.createElement('i');
  h.className = 'float';
  h.textContent = ['♡', '✦', '♥'][i % 3];
  h.style.left = Math.random() * 100 + '%';
  h.style.animationDelay = Math.random() * 9 + 's';
  h.style.fontSize = (10 + Math.random() * 15) + 'px';
  document.getElementById('hearts').appendChild(h);
}

// ---------- Memory lane ----------
const track = document.getElementById('track');
const slides = [...track.querySelectorAll('.polaroid')];
const galleryNext = document.getElementById('gallerynext');
let current = 0;
let galleryTimer;

const dots = slides.map((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot';
  dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
  dot.addEventListener('click', () => {
    clearInterval(galleryTimer);
    showSlide(i);
  });
  document.getElementById('dots').appendChild(dot);
  return dot;
});

function markSlide(index) {
  current = index;
  slides.forEach((slide, i) => slide.classList.toggle('current', i === index));
  dots.forEach((dot, i) => dot.classList.toggle('on', i === index));
  if (index > 0) galleryNext.classList.add('show');
}

// Scroll so that the chosen photo sits in the middle
function showSlide(index, behavior = 'smooth') {
  const slide = slides[index];
  track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2, behavior });
}

// Update the dots as she swipes: pick the photo nearest the middle
track.addEventListener('scroll', () => {
  const middle = track.scrollLeft + track.clientWidth / 2;
  const distance = slide => Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
  const nearest = slides.reduce((best, slide, i) => (distance(slide) < distance(slides[best]) ? i : best), 0);
  markSlide(nearest);
});

// Stop sliding by itself once she takes over
['pointerdown', 'wheel', 'touchstart'].forEach(type =>
  track.addEventListener(type, () => clearInterval(galleryTimer), { passive: true })
);

slides.forEach((slide, i) => slide.addEventListener('click', () => showSlide(i)));

function startGallery() {
  galleryNext.classList.remove('show');
  showSlide(0, 'instant');
  markSlide(0);
  galleryTimer = setInterval(() => {
    if (current === slides.length - 1) clearInterval(galleryTimer);
    else showSlide(current + 1);
  }, 2500);
}

// ---------- Live letter writing ----------
const letterCard = document.querySelector('#s3 .card');

// Remember the full text of each line before animating it
const letterLines = [...letterCard.querySelectorAll('h2, p')].map(el => ({
  el,
  text: el.textContent.replace(/\s+/g, ' ').trim()
}));

let letterTimer;

// Show the first `count` letters; the rest stay invisible so the card keeps its size
function drawLine({ el, text }, count, writing) {
  const written = document.createElement('span');
  written.textContent = text.slice(0, count);
  if (writing) written.className = 'writing';

  const hidden = document.createElement('span');
  hidden.textContent = text.slice(count);
  hidden.style.visibility = 'hidden';

  el.replaceChildren(written, hidden);
}

function startLetter() {
  clearTimeout(letterTimer);
  letterLines.forEach(line => drawLine(line, 0, false));

  let row = 0;
  let count = 0;

  function type() {
    const line = letterLines[row];
    count++;
    drawLine(line, count, true);

    // Pause a little longer after punctuation, like real writing
    let delay = /[.,!?]/.test(line.text[count - 1]) ? 250 : 35;

    if (count === line.text.length) {
      if (row === letterLines.length - 1) return; // finished
      drawLine(line, count, false);
      row++;
      count = 0;
      delay = 400;
    }

    letterTimer = setTimeout(type, delay);
  }

  letterTimer = setTimeout(type, 700);
}

// Tap the letter to show all of it at once
letterCard.addEventListener('click', () => {
  clearTimeout(letterTimer);
  letterLines.forEach(line => drawLine(line, line.text.length, false));
});

// ---------- Navigation ----------
function go(n) {
  document.querySelectorAll('.screen').forEach(x => x.classList.remove('active'));
  document.getElementById('s' + n).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  clearTimeout(letterTimer);
  clearInterval(galleryTimer);
  if (n === 2) startGallery();
  if (n === 3) resetEnvelope();
  if (n === 5) confetti();
}

function restart() {
  go(0);
}

// ---------- Wish animation ----------
function wish() {
  document.getElementById('wishnote').textContent = 'Your wish has been sent into the universe ✨';

  for (let i = 0; i < 12; i++) {
    let h = document.createElement('div');
    h.textContent = '💗';
    h.style.position = 'fixed';
    h.style.left = (35 + Math.random() * 30) + '%';
    h.style.top = (40 + Math.random() * 20) + '%';
    h.style.fontSize = '24px';
    h.style.zIndex = 5;
    h.style.transition = 'all 1.5s';
    document.body.appendChild(h);

    setTimeout(() => {
      h.style.transform = `translate(${(Math.random() - .5) * 300}px, -220px) scale(.2)`;
      h.style.opacity = 0;
    }, 30);

    setTimeout(() => h.remove(), 1600);
  }
}

// ---------- Confetti ----------
function confetti() {
  for (let i = 0; i < 90; i++) {
    let c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + '%';
    c.style.background = ['#ff9fc8', '#ffd58f', '#bda2ff', '#9ee7d4', '#fff'][i % 5];
    c.style.animationDelay = Math.random() * 2 + 's';
    c.style.animationDuration = (2.5 + Math.random() * 3) + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}