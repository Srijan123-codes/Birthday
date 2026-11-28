// ---------- Balloon popping screen ----------
(() => {
  const screen = document.getElementById('sballoons');
  const sky = screen.querySelector('.balloon-sky');
  const list = screen.querySelector('.reason-list');
  const ending = screen.querySelector('.balloon-end');

  // Change these to your own reasons. One balloon is made for each line.
  const reasons = [
    'When I see your face and think how beautiful a girl can be 😳',
    'You are the happiest version of mine ❤️',
    'I fall in love with you harder day by day 🥹',
    'Ordinary moments are more fun with you ✨',
    'The world is a little warmer with you in it 💖'
  ];

  const colours = ['#f272ac', '#e9b949', '#9a72e8', '#35c9b0', '#ff1900'];

  let popped = 0;

  function burst(balloon, colour) {
    const box = balloon.getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const bit = document.createElement('i');
      bit.className = 'pop-bit';
      bit.style.left = box.left + box.width / 2 + 'px';
      bit.style.top = box.top + box.height / 2 + 'px';
      bit.style.background = i % 3 ? colour : colours[i % colours.length];
      document.body.appendChild(bit);

      const angle = (i / 18) * Math.PI * 2;
      const distance = 40 + Math.random() * 60;
      bit.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + 30}px) scale(.3)`, opacity: 0 }
        ],
        { duration: 800, easing: 'ease-out', fill: 'forwards' }
      );
      setTimeout(() => bit.remove(), 800);
    }
  }

  function addReason(colour) {
    const card = document.createElement('div');
    card.className = 'reason';
    card.style.setProperty('--colour', colour);

    const label = document.createElement('small');
    label.textContent = `REASON NO.${popped + 1}`;
    card.append(label, reasons[popped]);
    list.appendChild(card);

    popped++;
    let latest = card;
    if (popped === reasons.length) {
      sky.style.display = 'none'; // close the empty space left by the balloons
      ending.classList.add('show');
      latest = ending;
    }
    latest.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function reset() {
    popped = 0;
    list.replaceChildren();
    ending.classList.remove('show');
    sky.style.display = '';
    screen.scrollTop = 0;

    sky.replaceChildren(...reasons.map((_, i) => {
      const colour = colours[i % colours.length];
      const balloon = document.createElement('button');
      balloon.className = 'balloon';
      balloon.setAttribute('aria-label', 'Pop balloon ' + (i + 1));
      balloon.style.setProperty('--colour', colour);
      balloon.addEventListener('click', () => {
        if (balloon.classList.contains('popped')) return;
        balloon.classList.add('popped');
        burst(balloon, colour);
        addReason(colour);
      });
      return balloon;
    }));
  }

  // Fresh balloons every time the screen opens
  let wasActive = false;
  new MutationObserver(() => {
    const active = screen.classList.contains('active');
    if (active && !wasActive) reset();
    wasActive = active;
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });
})();
