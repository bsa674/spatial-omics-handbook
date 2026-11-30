// Shared shell for every 3D scene: lazy start, render only while visible, play/step controls,
// captions for screen readers, reduced-motion and no-WebGL fallbacks.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

// Soft round sprite, used for fluorescent spots and points.
export function dotTexture(glow = true) {
  const c = el("canvas", { width: 64, height: 64 });
  const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(glow ? 0.28 : 0.8, "rgba(255,255,255,0.95)");
  r.addColorStop(glow ? 0.55 : 0.95, `rgba(255,255,255,${glow ? 0.28 : 0.5})`);
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createStage(box, build) {
  const view = box.querySelector(".view");
  let started = false;
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !started) { started = true; start(); }
    box.dataset.visible = entry.isIntersecting ? "1" : "";
    box.dispatchEvent(new Event("visibility"));
  }, { rootMargin: "120px" });
  io.observe(box);

  function start() {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      view.querySelector(".fallback").textContent =
        "This browser cannot draw 3D (WebGL is unavailable). The steps below describe the scene in words.";
    }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f15);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    const api = build({ scene, camera, view, box });

    let controls, dirty = true;
    const invalidate = () => { dirty = true; };
    if (!api.tick) renderer = null; // scene could not be built; keep its message on screen
    if (renderer) {
      view.querySelector(".fallback").remove();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.localClippingEnabled = true; // lets a scene cut its own objects
      view.prepend(renderer.domElement);
      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.setAttribute("aria-label", box.dataset.label);
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableZoom = false;       // never trap page scrolling
      controls.enablePan = false;
      controls.enableDamping = !reducedMotion;
      renderer.domElement.style.touchAction = "pan-y";
      controls.addEventListener("change", invalidate);
      new ResizeObserver(() => {
        const { clientWidth: w, clientHeight: h } = view;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = w / h < 1 ? 58 : 42; // keep the subject framed on narrow screens
        camera.updateProjectionMatrix();
        invalidate();
      }).observe(view);
    }
    wireControls(box, api, invalidate);

    if (!renderer) return;
    const timer = new THREE.Timer();
    timer.connect(document);
    const loop = () => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      controls.update();
      const moved = api.tick?.(dt, api.playing) ?? false;
      if (moved || dirty) { renderer.render(scene, camera); dirty = false; }
    };
    const run = () => renderer.setAnimationLoop(box.dataset.visible ? loop : null);
    box.addEventListener("visibility", run);
    run();
    api.controls?.(controls, invalidate);
  }
}

// Play / previous / next for stepped scenes. Scenes without `steps` get no stepper.
function wireControls(box, api, invalidate) {
  api.invalidate = invalidate;
  api.ready?.();
  if (!api.steps) return;
  const [prev, play, next] = ["prev", "play", "next"].map((k) => box.querySelector(`[data-act=${k}]`));
  const caption = box.querySelector(".caption");
  const counter = box.querySelector("[data-count]");
  let i = 0, timer = 0;
  const show = (n) => {
    i = (n + api.steps.length) % api.steps.length;
    api.go(i);
    caption.textContent = api.steps[i];
    counter.textContent = `Step ${i + 1} of ${api.steps.length}`;
    invalidate();
  };
  const setPlaying = (on) => {
    api.playing = on;
    play.textContent = on ? "Pause" : "Play";
    caption.setAttribute("aria-live", on ? "off" : "polite");
    clearInterval(timer);
    if (on) timer = setInterval(() => box.dataset.visible && show(i + 1), api.period ?? 2600);
    invalidate();
  };
  prev.onclick = () => { setPlaying(false); show(i - 1); };
  next.onclick = () => { setPlaying(false); show(i + 1); };
  play.onclick = () => setPlaying(!api.playing);
  api.jump = (n) => { setPlaying(false); show(n); };
  show(0);
  setPlaying(!reducedMotion);
}
