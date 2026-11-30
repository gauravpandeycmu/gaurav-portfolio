(() => {
  function picture(path) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = path;
    });
  }

  const evidence = Promise.all([
    picture('media/water.jpg'),
    picture('media/water-edges.png'),
    waterDetectionEvidence,
  ]);

  const lineY = (r, t, x) => (r - x * Math.cos(t)) / Math.sin(t);
  function diagram(kind, captions, draw) {
    const canvas = document.getElementById(kind + '-view');
    const ctx = canvas.getContext('2d');
    const slide = canvas.closest('.slide');
    const caption = document.getElementById(kind + '-caption');
    const buttons = [...document.querySelectorAll('[data-controls="' + kind + '"] button')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let stage = 0;
    let timer, loaded;
    const select = index => {
      stage = index;
      caption.textContent = captions[index];
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
      if (loaded) draw(ctx, index, ...loaded);
    };
    const restart = () => {
      clearInterval(timer);
      if (slide.classList.contains('active') && !reduced.matches) {
        timer = setInterval(() => {
          if (stage === captions.length - 1) clearInterval(timer);
          else select(stage + 1);
        }, 3300);
      }
    };
    buttons.forEach((button, index) => button.onclick = () => {
      clearInterval(timer);
      select(index);
    });
    new MutationObserver(() => {
      if (slide.classList.contains('active')) select(0);
      restart();
    }).observe(slide, {attributes:true, attributeFilter:['class']});
    evidence.then(data => { loaded = data; select(stage); }).catch(() => {
      caption.textContent = 'Detector preview unavailable.';
    });
    select(0);
    restart();
  }

  diagram('hough', [
    'Keep bright-to-dark edges.',
    'Let edges vote for near-horizontal line candidates.',
    'Reject land and wakes. Refine the supported sea–sky edge.',
  ], (ctx, stage, image, edges, data) => {
    ctx.drawImage(stage === 0 ? edges : image, 0, 0, 960, 540);
    if (stage === 1) {
      ctx.fillStyle = '#0e19265c';
      ctx.fillRect(0, 0, 960, 540);
      for (const [rho, theta] of data.candidates.slice(0, 7)) {
        ctx.strokeStyle = '#d9c2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, lineY(rho, theta, 0) / 2);
        ctx.lineTo(960, lineY(rho, theta, 1920) / 2);
        ctx.stroke();
      }
    }
    if (stage === 2) {
      ctx.fillStyle = '#b0ffdb';
      for (const [x, y] of data.samples) ctx.fillRect(x / 2 - 1, y / 2 - 2, 3, 4);
    }
  });
})();

{
  const video = document.getElementById('buoy-video');
  const button = document.getElementById('toggle-video');
  function updateLabel() {
    button.classList.toggle('is-playing', !video.paused);
    button.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
  }
  video.addEventListener('play', updateLabel);
  video.addEventListener('pause', updateLabel);
  button.onclick = () => {
    if (video.paused) video.play().catch(updateLabel);
    else video.pause();
  };
  updateLabel();
}
