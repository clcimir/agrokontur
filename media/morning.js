// A single pass along the ridge. Keep the landscape and typography stationary.
(() => {
  const scene = document.querySelector('.morning');
  const tractor = scene.querySelector('.tractor');
  if (!tractor.animate || !window.ResizeObserver || !window.IntersectionObserver) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 24000;
  let visible = false;
  let motion = [];
  // Hub position and rolling radius in the 1086 × 362 reference frame.
  const wheels = [[164, 276, 74], [434, 254, 94]].map(([x, y, radius]) => {
    const wheel = document.createElement('span');
    wheel.className = 'wheel';
    const size = 2 * (radius - 4);
    const left = x - size / 2, top = y - size / 2;
    Object.assign(wheel.style, {
      width: 100 * size / 1086 + '%', left: 100 * left / 1086 + '%', top: 100 * top / 362 + '%',
      backgroundSize: 108600 / size + '% auto',
      backgroundPosition: 100 * left / (1086 - size) + '% ' + 100 * top / (362 - size) + '%'
    });
    tractor.append(wheel);
    return {wheel, radius};
  });
  const dust = Array.from({length: 5}, (_, i) => {
    const puff = document.createElement('span');
    puff.className = 'dust';
    puff.style.left = 58 + i * 6 + '%';
    tractor.append(puff);
    return puff;
  });

  function sync() {
    const running = !reduced.matches && visible && !document.hidden;
    for (const track of motion) {
      if (!running) track.pause();
      else if (track.currentTime < track.effect.getComputedTiming().endTime) track.play();
    }
  }
  function layout() {
    const width = tractor.getBoundingClientRect().width;
    if (!width) return;
    const elapsed = motion[0]?.currentTime || 0;
    for (const track of motion) track.cancel();
    motion = [];
    function animate(node, frames, options = {}) {
      const track = node.animate(frames, {duration, fill:'both', ...options});
      track.pause();
      track.currentTime = elapsed;
      motion.push(track);
    }
    const distance = (scene.clientWidth - width) * .7;
    // The ridge drops away on the left. A portrait crop only shows its flat centre.
    const ratio = scene.clientWidth / scene.clientHeight;
    const slope = Math.min(1, Math.max(0, (ratio - .8) / .95));
    const path = [0, -.002, -.004, -.005, -.002, .003, .012, .024, .04];
    const poses = path.map((height, i) => {
      const x = -distance * i / (path.length - 1);
      const y = height * scene.clientHeight * slope;
      const tilt = .6 - 2.2 * slope * (i / (path.length - 1)) ** 2;
      return 'translate(' + x + 'px,' + y + 'px) rotate(' + tilt + 'deg)';
    });
    const roll = {easing:'cubic-bezier(.25,.26,.75,1)'};
    animate(tractor, {transform:poses}, roll);
    for (const {wheel, radius} of wheels) {
      const angle = -distance / (radius * width / 1086);
      animate(wheel, {transform:['rotate(0rad)', 'rotate(' + angle + 'rad)']}, roll);
    }
    animate(scene.querySelector('.fog'), {transform:['translateX(0)', 'translateX(45%)'], opacity:[.5,1,.4]});
    animate(scene.querySelector('.glint'), {opacity:[.3,.9,.45,1,.5,.15,.3]});
    dust.forEach((puff, i) => {
      const period = 1900 + i * 170;
      const delay = i * 410;
      animate(puff, {
        transform:['translate(0,0) scale(.4)', 'translate(56%,-55%) scale(1.6)'],
        opacity:[0,.72,.42,0]
      }, {duration:period, delay, iterations:Math.floor((duration - 900 - delay) / period)});
    });
    sync();
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync()}).observe(scene);
  new ResizeObserver(layout).observe(scene);
  layout();
})();
