const dialog = document.querySelector("[data-treasure-dialog]");
if (dialog) {
  const stage = dialog.querySelector("[data-vessel-stage]");
  const canvas = dialog.querySelector("[data-vessel-canvas]");
  const toggle = dialog.querySelector("[data-view-toggle]");
  let three, renderer, scene, camera, group, artifact, currentAngle = 0;

  function profile(key, T) {
    const points = key === "stern"
      ? [[0,-.9],[.35,-.9],[.5,-.82],[.65,-.55],[.9,-.1],[1.15,.45],[1.18,.55],[1.1,.58],[.98,.48],[.72,-.22],[.44,-.67],[0,-.72]]
      : [[0,-1.45],[.38,-1.45],[.54,-1.38],[.72,-1.12],[.86,-.7],[.88,-.28],[.78,.12],[.56,.45],[.34,.62],[.31,.98],[.37,1.2],[.42,1.24],[.42,1.32],[.29,1.32],[.26,1.22],[.26,.88],[.3,.6]];
    return points.map(([r,y]) => new T.Vector2(r,y));
  }
  function setup() {
    if (renderer) return;
    const T = window.THREE;
    if (!T) throw new Error("3D 库未加载");
    three = T;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(34, 1, .1, 100);
    camera.position.set(0, .35, 5.9);
    camera.lookAt(0, -.1, 0);
    scene.add(new T.HemisphereLight(0xffe9c8, 0x435c6d, 2.2));
    const key = new T.DirectionalLight(0xffd49d, 3.4);
    key.position.set(-3, 5, 4); scene.add(key);
    const rim = new T.DirectionalLight(0x95c8cd, 1.6);
    rim.position.set(3, 2, -3); scene.add(rim);
    group = new T.Group(); scene.add(group);
    const pedestal = new T.Mesh(
      new T.CylinderGeometry(1.25, 1.35, .13, 80),
      new T.MeshStandardMaterial({ color: 0x544131, roughness: .6, metalness: .1 })
    );
    pedestal.position.y = -1.58; scene.add(pedestal);
    const ring = new T.Mesh(new T.TorusGeometry(1.27, .025, 8, 80), new T.MeshStandardMaterial({ color: 0xd9a95e, metalness: .5, roughness: .35 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = -1.51; scene.add(ring);
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    new ResizeObserver(resize).observe(stage);
    resize();
    function draw() {
      if (dialog.open && stage.classList.contains("is-3d")) renderer.render(scene, camera);
      requestAnimationFrame(draw);
    }
    draw();
  }
  function createArtifact(key) {
    const T = three;
    if (artifact) { group.remove(artifact); artifact.geometry.dispose(); artifact.material.dispose(); }
    const ceramic = new T.MeshPhysicalMaterial({
      color: key === "bow" ? 0xb99261 : key === "hold" ? 0xc5b18d : 0xb7a27d,
      roughness: .72, metalness: 0, clearcoat: .17, clearcoatRoughness: .55,
      side: T.DoubleSide, flatShading: false
    });
    artifact = new T.Mesh(new T.LatheGeometry(profile(key, T), 96), ceramic);
    artifact.scale.setScalar(key === "stern" ? 1.12 : 1);
    group.add(artifact);
    group.rotation.y = currentAngle * Math.PI / 180;
    renderer.render(scene, camera);
  }
  dialog.addEventListener("blackstone:treasure", event => {
    try {
      setup();
      currentAngle = 0;
      createArtifact(event.detail.key);
      stage.classList.add("has-3d", "is-3d");
      toggle.textContent = "查看原始照片";
    } catch (error) {
      stage.classList.remove("is-3d", "has-3d");
      console.warn("3D 展示不可用，已保留原始照片。", error);
    }
  });
  dialog.addEventListener("blackstone:rotate", event => {
    currentAngle = event.detail.angle;
    if (group && renderer) {
      group.rotation.y = currentAngle * Math.PI / 180;
      renderer.render(scene, camera);
    }
  });
  toggle.addEventListener("click", () => {
    const showModel = !stage.classList.contains("is-3d");
    stage.classList.toggle("is-3d", showModel);
    toggle.textContent = showModel ? "查看原始照片" : "查看 3D 复原";
    if (showModel && renderer) renderer.render(scene, camera);
  });
}
