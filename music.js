// ---------- Background music ----------
(() => {
  const music = new Audio('song.mp3'); // change the file name here if needed
  music.loop = true;
  music.volume = 0.5; // 0 is silent, 1 is full

  const button = document.createElement('button');
  button.className = 'music-button';
  document.body.appendChild(button);

  let wanted = true; // becomes false when she turns the music off

  function update() {
    button.textContent = music.paused ? '🔇' : '🎵';
    button.setAttribute('aria-label', music.paused ? 'Play music' : 'Pause music');
  }

  function play() {
    music.play().catch(() => {}); // browsers may refuse until the page is tapped
  }

  // Browsers do not allow sound before a tap, so start on the first one
  document.addEventListener('click', event => {
    if (wanted && music.paused && event.target !== button) play();
  }, true);

  button.addEventListener('click', () => {
    wanted = music.paused;
    if (wanted) play();
    else music.pause();
  });

  // Pause when she leaves the tab or app, resume when she returns
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) music.pause();
    else if (wanted) play();
  });

  music.addEventListener('play', update);
  music.addEventListener('pause', update);
  update();
})();
