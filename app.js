(() => {
  'use strict';

  const gate = document.querySelector('#gate');
  const reveal = document.querySelector('#reveal');
  const form = document.querySelector('#unlock');
  const password = document.querySelector('#password');
  const status = document.querySelector('#status');
  const submit = document.querySelector('#unlock-button');
  const show = document.querySelector('#show-password');
  const ending = document.querySelector('#ending');
  const skip = document.querySelector('#skip');
  const replay = document.querySelector('#replay');
  const revealTitle = document.querySelector('#reveal-title');
  const cinematicCanvas = document.querySelector('#cinematic');
  const fallbackCanvas = document.querySelector('#garden');
  const checkpoint = document.querySelector('#checkpoint');
  const line = document.querySelector('#checkpoint-line');
  const proceed = document.querySelector('#continue-tour');
  const notes = [
    ['Yo, before proceeding, wait. Have a smile on your face.', "I'm smiling"],
    ['Yeah, you seem pretty when smiling.', 'Keep going'],
    ['Ready to see what these flowers turn into?', 'Show me'],
  ];
  let garden;

  function showCheckpoint(index) {
    [line.textContent, proceed.textContent] = notes[index];
    checkpoint.hidden = false;
    proceed.focus({ preventScroll: true });
  }

  proceed.addEventListener('click', () => {
    checkpoint.hidden = true;
    skip.focus({ preventScroll: true });
    garden.resume();
  });

  const fromBase64 = value => Uint8Array.from(atob(value), letter => letter.charCodeAt(0));

  async function openPortrait(passphrase) {
    const asset = window.midnightPortrait;
    const subtle = window.crypto?.subtle;
    if (!subtle || !asset) throw new Error('The garden could not load in this browser.');

    const inputKey = await subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    const key = await subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: asset.iterations, salt: fromBase64(asset.salt) },
      inputKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
    );

    const bytes = await subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(asset.iv) }, key, fromBase64(asset.data)
    );
    const url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
    try {
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      return photo;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  show.addEventListener('click', () => {
    const showing = password.type === 'password';
    password.type = showing ? 'text' : 'password';
    show.textContent = showing ? 'Hide' : 'Show';
    show.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
  });

  password.addEventListener('input', () => {
    status.textContent = '';
    password.removeAttribute('aria-invalid');
  });

  function showEnding() {
    const hadFocus = document.activeElement === skip || document.activeElement === proceed;
    checkpoint.hidden = true;
    ending.hidden = false;
    skip.hidden = true;
    if (hadFocus) replay.focus();
  }

  function createFallback(photo) {
    cinematicCanvas.hidden = true;
    fallbackCanvas.hidden = false;
    return window.createMidnightGarden(fallbackCanvas, photo, showEnding, showCheckpoint);
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = 'Opening the garden…';

    try {
      const photo = await openPortrait(password.value);

      if (window.createCinematicGarden) {
        try {
          garden = await window.createCinematicGarden(cinematicCanvas, photo, showEnding, () => {
            garden = createFallback(photo);
            garden.jumpToPortrait();
          }, showCheckpoint);
          cinematicCanvas.hidden = false;
        } catch (error) {
          console.info('Using the canvas garden.', error.message);
        }
      }
      reveal.hidden = false;
      gate.hidden = true;
      if (!garden) garden = createFallback(photo);
      form.reset();
      revealTitle.focus({ preventScroll: true });
      garden.play();
    } catch (error) {
      reveal.hidden = true;
      gate.hidden = false;
      if (error.name === 'OperationError') {
        status.textContent = 'That password didn’t open the garden. Try again?';
        password.setAttribute('aria-invalid', 'true');
        password.focus();
        password.select();
      } else {
        status.textContent = 'The garden couldn’t load. Try refreshing the page.';
        console.error(error);
      }
    } finally {
      submit.disabled = false;
    }
  });

  skip.addEventListener('click', () => garden.jumpToPortrait());
  replay.addEventListener('click', () => {
    ending.hidden = true;
    skip.hidden = false;
    skip.focus({ preventScroll: true });
    garden.play();
  });
})();
