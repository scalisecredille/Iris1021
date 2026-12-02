(() => {
  const art = document.querySelector('.hero__art');
  const canvas = art.querySelector('.hero__motion');
  const still = art.querySelector('.hero__picture img');
  const wind = art.querySelector('.hero__wind');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;

  const width = 2816;
  const height = 1584;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const boatOutline = new Path2D('M530 1082L546 1087L555 1048L584 1061L586 1032L592 1036L607 1018L611 1001L613 1018L628 1028L631 1035L623 1043L645 1038L649 1070L669 1057L675 1088L691 1077L685 1095L669 1124L650 1145Q606 1157 553 1149L535 1100Z');
  const clothPanels = [
    { left: 260, right: 490, hem: 999, phase: 0, curl: 8 },
    { left: 530, right: 728, hem: 791, phase: 1.7, curl: 45 },
    { left: 781, right: 955, hem: 885, phase: 3.3, curl: -16 }
  ];
  const domeCenter = { x: 1988, y: 194, tilt: -.15 };
  let scene;
  let visible = true;
  let frame = 0;
  let lastPaint = 0;
  let elapsed = 0;
  let gust = 0;
  let layout;

  function loadImage(url) {
    const image = new Image();
    image.src = url;
    return image.decode().then(() => image);
  }

  function buffer(w, h) {
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = h;
    return layer.getContext('2d');
  }

  function buildLayers(clean) {
    const base = buffer(width, height);
    base.drawImage(still, 0, 0, width, height);

    // 只合成左侧补景，保留原图的展板、穹顶、右侧器物与地面。
    const windowPatch = buffer(1030, 1210);
    windowPatch.drawImage(clean, 0, 0, width, height);
    windowPatch.globalCompositeOperation = 'destination-in';
    const rightFeather = windowPatch.createLinearGradient(950, 0, 995, 0);
    rightFeather.addColorStop(0, 'black');
    rightFeather.addColorStop(1, 'transparent');
    windowPatch.fillStyle = rightFeather;
    windowPatch.fillRect(0, 0, 1030, 1210);
    const bottomFeather = windowPatch.createLinearGradient(0, 1158, 0, 1190);
    bottomFeather.addColorStop(0, 'black');
    bottomFeather.addColorStop(1, 'transparent');
    windowPatch.fillStyle = bottomFeather;
    windowPatch.fillRect(0, 0, 1030, 1210);
    base.drawImage(windowPatch.canvas, 0, 0);

    const boat = buffer(166, 158);
    boat.translate(-529, -998);
    boat.clip(boatOutline);
    boat.drawImage(still, 0, 0, width, height);

    // 只取穹顶上未被展板遮挡的原图纹理，用镜像接缝拼成旋转用纹理。
    const texture = buffer(768, 768);
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < 2; column++) {
        texture.save();
        texture.translate(column ? 768 : 0, row ? 768 : 0);
        texture.scale(column ? -1 : 1, row ? -1 : 1);
        texture.drawImage(still, 1980, 44, 505, 213, 0, 0, 384, 384);
        texture.restore();
      }
    }
    return { clean: base.canvas, boat: boat.canvas, texture: texture.canvas };
  }

  function resize() {
    const rect = art.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const scale = Math.max(rect.width / width, rect.height / height);
    const x = (rect.width - width * scale) / 2;
    const y = rect.width < 768 ? (rect.height - height * scale) / 2 : rect.height - height * scale;
    layout = { scale: scale * dpr, x: x * dpr, y: y * dpr };
    const left = Math.max(0, x + 250 * scale);
    const top = Math.max(0, y);
    const right = Math.min(rect.width, x + 965 * scale);
    const bottom = Math.min(rect.height, y + 1008 * scale);
    art.style.setProperty('--wind-left', left + 'px');
    art.style.setProperty('--wind-top', top + 'px');
    art.style.setProperty('--wind-width', Math.max(0, right - left) + 'px');
    art.style.setProperty('--wind-height', Math.max(0, bottom - top) + 'px');
    if (scene && !reduced.matches) paint();
  }

  function drawBoat() {
    const progress = Math.min(1, elapsed / 28);
    if (progress === 1) return;
    const easing = 1 - (1 - progress) ** 1.45;
    const scale = 1 - easing * .72;
    const x = 612 - 115 * easing;
    const waterline = 1150 - 32 * easing;
    const opacity = 1 - Math.max(0, (progress - .72) / .28);
    context.save();
    context.translate(x, waterline);
    context.scale(scale, scale);
    // 倒影从同一艘船生成，随船身移动，并被水面压扁和柔化。
    context.save();
    context.globalAlpha = opacity * .24;
    context.scale(1, -.16);
    context.filter = 'blur(2px)';
    context.drawImage(scene.boat, -83, -151);
    context.restore();
    context.globalAlpha = opacity;
    context.drawImage(scene.boat, -83, -151);
    context.restore();
  }

  function drawCloth(panel) {
    const { left, right, hem, phase, curl } = panel;
    const extra = gust > 0 ? 42 * Math.min(1, (3.2 - gust) / .25) * (gust / 3.2) ** 2 : 0;
    const sway = Math.sin(elapsed * 1.5 + phase) * 8 + Math.sin(elapsed * 3 + phase) * extra;
    const hemLift = Math.sin(elapsed * 1.6 + phase) * 3 + Math.sin(elapsed * 3.2 + phase) * extra * .27;
    const shape = new Path2D();
    shape.moveTo(left, 0);
    shape.lineTo(right, 0);
    shape.bezierCurveTo(right - sway * .12, hem * .35, right + sway * .48, hem * .78, right + sway, hem + curl + hemLift);
    shape.bezierCurveTo(right - 58 + sway, hem + curl * .8, left + 53 + sway, hem + hemLift - 9, left + sway, hem + hemLift);
    shape.bezierCurveTo(left + sway * .7, hem * .72, left - sway * .17, hem * .32, left, 0);
    shape.closePath();

    const fabric = context.createLinearGradient(left, 0, right + sway, 0);
    fabric.addColorStop(0, 'rgba(208,193,174,.16)');
    fabric.addColorStop(.18, 'rgba(221,213,198,.22)');
    fabric.addColorStop(.48, 'rgba(177,171,164,.085)');
    fabric.addColorStop(.75, 'rgba(255,226,185,.20)');
    fabric.addColorStop(1, 'rgba(247,221,190,.31)');
    context.fillStyle = fabric;
    context.fill(shape);
    context.save();
    context.clip(shape);
    const light = context.createLinearGradient(0, hem * .32, 0, hem);
    light.addColorStop(0, 'rgba(255,215,165,0)');
    light.addColorStop(1, 'rgba(255,220,175,.16)');
    context.fillStyle = light;
    context.fillRect(left - 50, 0, right - left + 100, hem + 100);
    context.restore();
    context.strokeStyle = 'rgba(245,203,143,.16)';
    context.lineWidth = 2.4;
    context.stroke(shape);
  }

  function drawDome() {
    const { x, y, tilt } = domeCenter;
    context.save();
    // 固定窗框和展板遮挡边界，纹理在穹顶平面中旋转。
    context.clip(new Path2D('M1110 0H2660V485L1985 293L1920 315L1916 505Q1450 530 1180 330Z'));
    context.translate(x, y);
    context.rotate(tilt);
    context.scale(1, .47);

    function surface(outer, inner, rotation, opacity) {
      context.save();
      const mask = new Path2D();
      mask.arc(0, 0, outer, 0, Math.PI * 2);
      if (inner) {
        mask.moveTo(inner, 0);
        mask.arc(0, 0, inner, 0, Math.PI * 2);
      }
      context.clip(mask, 'evenodd');
      context.globalAlpha = opacity;
      context.globalCompositeOperation = 'soft-light';
      context.rotate(rotation);
      context.drawImage(scene.texture, -outer, -outer, 2 * outer, 2 * outer);
      context.restore();
    }

    surface(560, 0, elapsed * .075, .56);
    surface(703, 568, -elapsed * .055, .46);
    context.restore();
  }

  function paint() {
    if (!layout) return;
    const { scale, x, y } = layout;
    context.setTransform(scale, 0, 0, scale, x, y);
    context.drawImage(scene.clean, 0, 0, width, height);
    drawDome();
    clothPanels.forEach(drawCloth);
    drawBoat();
  }

  function tick(now) {
    frame = 0;
    if (!scene || !visible || document.hidden || reduced.matches) return;
    if (!lastPaint || now - lastPaint > 31) {
      const delta = lastPaint ? Math.min(.1, (now - lastPaint) / 1000) : 0;
      lastPaint = now;
      elapsed += delta;
      gust = Math.max(0, gust - delta);
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function synchronize() {
    const enabled = Boolean(scene) && !reduced.matches;
    canvas.hidden = !enabled;
    wind.hidden = !enabled;
    if (enabled && visible && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      lastPaint = 0;
    }
  }

  wind.addEventListener('click', () => { gust = 3.2; });
  reduced.addEventListener('change', synchronize);
  document.addEventListener('visibilitychange', synchronize);
  new ResizeObserver(resize).observe(art);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    synchronize();
  }).observe(art);

  Promise.all([still.decode(), loadImage('assets/hero-museum-clean.webp')])
    .then(([, clean]) => {
      scene = buildLayers(clean);
      resize();
      synchronize();
    })
    .catch(() => { /* 图片无法读取时保留首页静态图。 */ });
})();
