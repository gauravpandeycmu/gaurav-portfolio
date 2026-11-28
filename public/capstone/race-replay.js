(() => {
  const video = document.getElementById('race-replay-video');
  const values = [...document.querySelectorAll('#race-camera-values dd')];
  const status = document.getElementById('race-frame-status');
  const {fps, firstFrame, angles} = raceCameraValues;
  let lastFrame = -1;

  function update(seconds) {
    const index = Math.max(0, Math.min(angles.length - 1, Math.floor(seconds * fps + 1e-5)));
    if (index === lastFrame) return;
    lastFrame = index;
    const estimate = angles[index];
    for (let i = 0; i < values.length; i++) {
      values[i].textContent = estimate ? estimate[i].toFixed(1) + '°' : '—';
    }
    const sourceFrame = firstFrame + index;
    const minutes = Math.floor(sourceFrame / (60 * fps));
    const rest = ((sourceFrame % (60 * fps)) / fps).toFixed(2).padStart(5, '0');
    const labels = ['Fresh estimate', 'Short prediction', 'Offline visual recovery'];
    const label = estimate ? labels[estimate[3]] : 'Unavailable';
    status.textContent = minutes + ':' + rest + ' · ' + label;
  }

  for (const event of ['loadedmetadata', 'seeked']) {
    video.addEventListener(event, () => update(video.currentTime));
  }
  if ('requestVideoFrameCallback' in video) {
    const present = (_, frame) => {
      update(frame.mediaTime);
      video.requestVideoFrameCallback(present);
    };
    video.requestVideoFrameCallback(present);
  } else {
    video.addEventListener('timeupdate', () => update(video.currentTime));
  }
  update(0);
})();
