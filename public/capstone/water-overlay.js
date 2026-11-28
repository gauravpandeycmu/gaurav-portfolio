(() => {
  const video = document.getElementById('water-clip');
  const canvas = document.getElementById('water-overlay');
  const status = document.getElementById('water-fit-status');
  const fields = ['water-pan', 'water-tilt', 'water-fov'].map(id => document.getElementById(id));
  const context = canvas.getContext('2d');
  const fps = 25;

  function stroke(colour, width, dash = []) {
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.setLineDash(dash);
    context.stroke();
  }

  function trace(points) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
  }

  function draw(time) {
    const frame = waterClipFrames[Math.round(time * fps)];
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (frame?.line) {
      trace(frame.line);
      stroke('#152b34', 5);
      stroke('#81ffe2', 2.5, [11, 7]);
    }
    if (frame?.points) {
      trace(frame.points);
      context.closePath();
      stroke('#152b34b0', 3);
      stroke('#ffe37cbf', 1.5, [4, 5]);
      for (const [x, y] of frame.points) {
        context.beginPath();
        context.arc(x, y, 10, 0, 2 * Math.PI);
        stroke('#152b34', 5);
        stroke('#ffe37c', 2.5);
        context.beginPath();
        context.arc(x, y, 2, 0, 2 * Math.PI);
        context.fillStyle = '#ffe37c';
        context.fill();
      }
    }
    status.textContent = frame?.pose ? 'Horizon + buoy fit' : frame?.line ? 'Horizon only' : 'No current measurement';
    fields.forEach((field, i) => {
      field.textContent = frame?.pose ? frame.pose[i].toFixed(1) + '°' : '—';
    });
  }

  if ('requestVideoFrameCallback' in video) {
    const onFrame = (_, {mediaTime}) => {
      draw(mediaTime);
      video.requestVideoFrameCallback(onFrame);
    };
    video.requestVideoFrameCallback(onFrame);
  } else {
    video.addEventListener('timeupdate', () => draw(video.currentTime));
  }
  video.addEventListener('seeked', () => draw(video.currentTime));
  document.getElementById('water-jump').addEventListener('click', () => {
    const firstFit = waterClipFrames.findIndex(frame => frame.pose);
    video.currentTime = firstFit / fps;
    video.play().catch(() => {});
  });
})();
