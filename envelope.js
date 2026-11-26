// ---------- Envelope before the letter ----------
const letterScreen = document.getElementById('s3');
const envelope = letterScreen.querySelector('.envelope');
let envelopeTimer;

// Called each time the letter screen opens
function resetEnvelope() {
  clearTimeout(envelopeTimer);
  envelope.classList.remove('open');
  letterScreen.classList.add('sealed');
}

envelope.addEventListener('click', () => {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');

  // Wait for the flap to open, then pop up the letter and start writing
  envelopeTimer = setTimeout(() => {
    letterScreen.classList.remove('sealed');
    startLetter();
  }, 800);
});