// Draw only the farm, at the desktop game's frame rate. No player input or save data.
(() => {
  const canvas = document.querySelector('#garden');
  const still = document.querySelector('.still');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  const {fps, cols, cell, limit, tracks} = work;
  const chores = ['harvest', 'sow', 'water', 'chase'];
  const cycleCost = chores.reduce((sum, name) => sum + tracks[name].cost, 0);
  let fields, sprites, basket, bird, loading, visible = false, timer;
  let job = 0, frame = -12, energy = limit, shown = limit, stage = 4;
  ctx.scale(3, 3);

  function meter(x, y) {
    const fill = 30 * shown / limit;
    function bar(w, h, color) {
      if (w <= 0) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x - 16 + (5 - h) / 2, y - 54 + (5 - h) / 2, w, h, h / 2);
      ctx.fill();
    }
    bar(32, 5, '#243947');
    bar(fill, 3, '#ffc551');
    if (fill > 2) {
      ctx.fillStyle = '#ffeb89';
      ctx.fillRect(x - 14, y - 53, fill - 2, 1);
    }
  }

  function drawBird(flight) {
    if (flight >= 10) return;
    const k = Math.min(1, Math.max(0, flight / 10));
    const [x, y] = work.bird;
    ctx.save();
    ctx.translate(x - k * 23, y - 35 * (2 * k - k * k));
    ctx.scale(1 - k * k, 1 - k * k);
    if (flight < 0) ctx.rotate(Math.max(0, Math.sin(frame * .55)) * -.26);
    ctx.drawImage(bird, -9, -14, 18, 17);
    ctx.restore();
  }

  function tick() {
    const action = chores[job];
    const track = tracks[action];
    // Debit on the actual contact frame exported by the game's CompleteTask.
    if (frame === track.spend) {
      energy -= track.cost;
      if (action === 'harvest') stage = 0;
      if (action === 'sow') stage = 1;
      if (action === 'water') stage = 2;
    }
    if (action === 'chase') {
      if (frame === 6) stage = 3;
      if (frame === track.spend + 10) stage = 4;
    }
    shown += Math.sign(energy - shown) * Math.min(12, Math.abs(energy - shown));
    ctx.clearRect(0, 0, 270, 146);
    ctx.drawImage(fields, 0, stage * 438, 660, 438, 0, 0, 220, 146);
    if (action === 'chase') drawBird(frame - track.spend);
    const [px, py, slot] = track.points[Math.max(frame, 0)];
    const x = px / 2, y = py / 2;
    ctx.drawImage(sprites, slot % cols * cell, Math.floor(slot / cols) * cell,
      cell, cell, x - 32, y - 56, 64, 64);
    meter(x, y);
    ctx.drawImage(basket, 217, 94, 23, 23);
    if (++frame === track.points.length) {
      job = (job + 1) % chores.length;
      frame = -8;
      // Simulate a fresh burst of typing while resting at the basket.
      if (job === 0 && energy < cycleCost) {
        energy = limit;
        frame = -Math.ceil((limit - shown) / 12) - 8;
      }
    }
  }

  async function load(name) {
    const img = new Image();
    img.src = './art/' + name;
    await img.decode();
    return img;
  }
  function sync() {
    clearInterval(timer);
    if (!visible || document.hidden || motion.matches) {
      if (motion.matches) {
        ctx.clearRect(0, 0, 270, 146);
        still.hidden = false;
      }
      return;
    }
    if (!fields) {
      if (!loading) {
        loading = Promise.all(['fields.webp', 'work.webp', 'basket.webp', 'bird.png'].map(load))
          .then(images => {
            [fields, sprites, basket, bird] = images;
            sync();
          }).catch(() => { loading = null; });
      }
      return;
    }
    tick();
    still.hidden = true;
    timer = setInterval(tick, 1000 / fps);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
})();
