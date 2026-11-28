(() => {
  const video = document.getElementById('midterm-camera-video');
  const values = [...document.querySelectorAll('#midterm-camera-values dd')];
  const timestamp = document.getElementById('midterm-source-time');
  const {fps, firstFrame, angles} = midtermCameraValues;
  let lastFrame = -1;

  function update(seconds) {
    const frame = Math.max(0, Math.min(angles.length - 1, Math.floor(seconds * fps + 1e-5)));
    if (frame === lastFrame) return;
    lastFrame = frame;
    angles[frame].forEach((angle, index) => {
      values[index].textContent = Number.isFinite(angle) ? angle.toFixed(1) + '°' : '—';
    });
    timestamp.textContent = 'Source ' + ((firstFrame + frame) / fps).toFixed(2) + ' s';
  }

  for (const event of ['loadedmetadata', 'seeked', 'timeupdate']) {
    video.addEventListener(event, () => update(video.currentTime));
  }
  if ('requestVideoFrameCallback' in video) {
    const present = (_, frame) => {
      update(frame.mediaTime);
      video.requestVideoFrameCallback(present);
    };
    video.requestVideoFrameCallback(present);
  }
  update(0);
})();
