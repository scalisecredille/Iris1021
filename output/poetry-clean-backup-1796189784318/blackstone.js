(() => {
  const root = document.querySelector(".blackstone");
  if (!root) return;
  const viewport = root.querySelector("[data-ship-viewport]");
  const world = root.querySelector("[data-ship-world]");
  const status = root.querySelector("[data-gesture-status]");
  const dialog = document.querySelector("[data-treasure-dialog]");
  const stage = dialog.querySelector("[data-vessel-stage]");
  const vessel = dialog.querySelector("[data-vessel-object]");
  const cursor = root.querySelector("[data-hand-cursor]");
  const cameraView = root.querySelector("[data-camera-view]");
  const video = root.querySelector("[data-camera-video]");
  const treasures = {
    bow: { title: "馆藏诗文执壶", image: "https://res.cloudinary.com/mwzwfisz/image/upload/museum-vessel.webp", description: "从诗文纹饰入手观察器身、釉色和题字。船首的发光线索带你进入器物观察。" },
    hold: { title: "残口诗文壶", image: "https://res.cloudinary.com/mwzwfisz/image/upload/broken-vessel.webp", description: "残缺的口沿保留了器物的历史痕迹。靠近船舱，观察壶身上的诗文。" },
    stern: { title: "诗文碗", image: "https://res.cloudinary.com/mwzwfisz/image/upload/bowl-vessel.webp", description: "从船尾发现诗文碗。转动观察碗的轮廓，再放大阅读原始照片中的题字。" }
  };
  let pan = 0, zoom = 1, angle = 0, pointer = null, cameraStream = null, landmarker = null;
  const found = new Set();
  let lastVideoTime = -1, lastDetectionAt = 0, lastFist = 0, lastPinchX = null, lastHandsDistance = null;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const setStatus = message => {
    if (status.dataset.rawMessage === message) return;
    status.dataset.rawMessage = message;
    status.textContent = message;
  };
  function bounds() { return Math.min(0, viewport.clientWidth - world.offsetWidth * zoom); }
  function renderShip() { pan = clamp(pan, bounds(), 0); world.style.transform = `translate3d(${pan}px,-125px,0) scale(${zoom})`; }
  function setZoom(next) {
    const previousWidth = world.offsetWidth * zoom;
    const centerRatio = (viewport.clientWidth / 2 - pan) / Math.max(1, previousWidth);
    zoom = clamp(next, .75, 1.8);
    pan = viewport.clientWidth / 2 - centerRatio * world.offsetWidth * zoom;
    renderShip();
    setStatus(`船体缩放 ${Math.round(zoom * 100)}%；拖动或移动手掌继续寻找线索。`);
  }
  function burst(button) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = root.querySelector("[data-ship-particles]");
    const x = button.offsetLeft, y = button.offsetTop;
    for (let i = 0; i < 24; i++) {
      const dot = document.createElement("i");
      const a = (i / 24) * Math.PI * 2;
      const distance = 55 + Math.random() * 75;
      dot.style.left = x + "px"; dot.style.top = y + "px";
      dot.style.setProperty("--dx", Math.cos(a) * distance + "px");
      dot.style.setProperty("--dy", Math.sin(a) * distance + "px");
      host.append(dot); dot.addEventListener("animationend", () => dot.remove(), { once: true });
    }
  }
  function rotateVessel(delta) {
    angle = (angle + delta + 360) % 360;
    vessel.style.transform = "none";
    dialog.querySelector("[data-vessel-angle]").textContent = Math.round(angle) + "°";
    dialog.dispatchEvent(new CustomEvent("blackstone:rotate", { detail: { angle } }));
  }
  function openTreasure(button) {
    const item = treasures[button.dataset.treasure];
    if (!item) return;
    button.dataset.found = "true";
    found.add(button.dataset.treasure);
    root.querySelector("[data-treasure-progress]").textContent = found.size === 3
      ? "3 / 3 件器物已发现 · 黑石号宝藏图鉴已集齐"
      : `已发现 ${found.size} / 3 件器物`;
    burst(button);
    dialog.querySelector("[data-treasure-title]").textContent = item.title;
    dialog.querySelector("[data-treasure-description]").textContent = item.description;
    const img = dialog.querySelector("[data-vessel-image]");
    img.src = item.image; img.alt = item.title + "原始照片去背景";
    angle = 0; rotateVessel(0);
    if (!dialog.open) dialog.showModal();
    dialog.dispatchEvent(new CustomEvent("blackstone:treasure", { detail: { ...item, key: button.dataset.treasure } }));
    setStatus(`已解锁${item.title}。返回船体可继续寻找其余宝物。`);
  }
  root.querySelectorAll("[data-treasure]").forEach(button => button.addEventListener("click", () => openTreasure(button)));
  root.querySelector("[data-zoom-in]").addEventListener("click", () => setZoom(zoom + .15));
  root.querySelector("[data-zoom-out]").addEventListener("click", () => setZoom(zoom - .15));
  viewport.addEventListener("wheel", event => { event.preventDefault(); setZoom(zoom + (event.deltaY < 0 ? .1 : -.1)); }, { passive: false });
  viewport.addEventListener("pointerdown", event => {
    if (event.target.closest("[data-treasure]")) return;
    pointer = { id: event.pointerId, x: event.clientX, pan };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (pointer?.id !== event.pointerId) return;
    pan = pointer.pan + event.clientX - pointer.x; renderShip();
  });
  ["pointerup", "pointercancel"].forEach(type => viewport.addEventListener(type, () => { pointer = null; }));
  viewport.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault(); pan += event.key === "ArrowLeft" ? -80 : 80; renderShip();
    } else if (event.key === "+" || event.key === "=") setZoom(zoom + .1);
    else if (event.key === "-") setZoom(zoom - .1);
  });
  dialog.querySelectorAll("[data-treasure-close],[data-treasure-back]").forEach(button => button.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  let rotatePointer = null;
  stage.addEventListener("pointerdown", event => { rotatePointer = { id: event.pointerId, x: event.clientX }; stage.setPointerCapture(event.pointerId); });
  stage.addEventListener("pointermove", event => {
    if (rotatePointer?.id !== event.pointerId) return;
    rotateVessel((event.clientX - rotatePointer.x) * .65); rotatePointer.x = event.clientX;
  });
  ["pointerup", "pointercancel"].forEach(type => stage.addEventListener(type, () => { rotatePointer = null; }));
  stage.addEventListener("wheel", event => { event.preventDefault(); rotateVessel(event.deltaY > 0 ? 12 : -12); }, { passive: false });
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function isFist(hand) {
    const wrist = hand[0];
    return [[8,6],[12,10],[16,14],[20,18]].filter(([tip,pip]) => distance(hand[tip], wrist) < distance(hand[pip], wrist) * 1.08).length >= 3;
  }
  function nearestTreasure(clientX, clientY) {
    let match = null, best = 125;
    root.querySelectorAll("[data-treasure]").forEach(button => {
      const r = button.getBoundingClientRect();
      const d = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
      if (d < best) { best = d; match = button; }
    });
    return match;
  }
  function processHands(result) {
    const hands = result.landmarks || [];
    if (!hands.length) { cursor.hidden = true; lastPinchX = null; lastHandsDistance = null; return; }
    const hand = hands[0];
    const x = (1 - hand[9].x) * innerWidth, y = hand[9].y * innerHeight;
    cursor.hidden = false; cursor.style.left = x + "px"; cursor.style.top = y + "px";
    const pinch = distance(hand[4], hand[8]) < .065;
    if (dialog.open) {
      if (pinch) { if (lastPinchX !== null) rotateVessel((x - lastPinchX) * .8); lastPinchX = x; }
      else lastPinchX = null;
      return;
    }
    if (hands.length > 1) {
      const d = distance(hands[0][9], hands[1][9]);
      if (lastHandsDistance !== null && Math.abs(d - lastHandsDistance) > .003) setZoom(zoom + (d - lastHandsDistance) * 1.2);
      lastHandsDistance = d;
    } else lastHandsDistance = null;
    if (isFist(hand)) {
      const hit = nearestTreasure(x, y);
      if (hit && performance.now() - lastFist > 1200) { lastFist = performance.now(); openTreasure(hit); }
      else setStatus("握拳已识别；把手移动到发光宝物附近解锁。");
    } else {
      const area = viewport.getBoundingClientRect();
      if (y > area.top - 100 && y < area.bottom + 100) {
        pan = bounds() * clamp((x - area.left) / area.width, 0, 1);
        renderShip();
      }
    }
  }
  async function cameraLoop() {
    if (!cameraStream) return;
    if (video.readyState >= 2 && video.currentTime !== lastVideoTime && performance.now() - lastDetectionAt >= 66) {
      lastVideoTime = video.currentTime;
      lastDetectionAt = performance.now();
      try { processHands(landmarker.detectForVideo(video, performance.now())); }
      catch (error) { setStatus("手势识别暂时中断，可继续使用拖动和点击。"); }
    }
    requestAnimationFrame(cameraLoop);
  }
  root.querySelector("[data-camera-start]").addEventListener("click", async event => {
    const button = event.currentTarget;
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop()); cameraStream = null;
      cameraView.hidden = true; cursor.hidden = true; button.textContent = "开启手势探索";
      setStatus("摄像头已关闭；可继续拖动船体并点击宝物。");
      return;
    }
    button.disabled = true; setStatus("正在加载手势识别并请求摄像头权限…");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("当前浏览环境不支持摄像头。");
      const { FilesetResolver, HandLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.0/vision_bundle.mjs");
      const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.0/wasm");
      if (!landmarker) {
        const options = delegate => ({
          baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate },
          runningMode: "VIDEO", numHands: 2
        });
        try { landmarker = await HandLandmarker.createFromOptions(vision, options("GPU")); }
        catch { landmarker = await HandLandmarker.createFromOptions(vision, options("CPU")); }
      }
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      video.srcObject = cameraStream; await video.play();
      cameraView.hidden = false; button.textContent = "关闭手势探索";
      setStatus("手势已开启：移动手掌改变船体位置；握拳解锁；双手张合缩放。");
      cameraLoop();
    } catch (error) { setStatus("无法开启手势：" + error.message + "。可用鼠标或触屏继续探索。"); }
    finally { button.disabled = false; }
  });
  window.addEventListener("pagehide", () => {
    cameraStream?.getTracks().forEach(track => track.stop());
    cameraStream = null;
    video.srcObject = null;
    cameraView.hidden = true;
    cursor.hidden = true;
    root.querySelector("[data-camera-start]").textContent = "开启手势探索";
    setStatus("摄像头已关闭；可继续拖动船体并点击宝物。");
  });
  window.addEventListener("resize", renderShip);
  pan = bounds() / 2; renderShip();
})();
