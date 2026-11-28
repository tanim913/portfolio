"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";

// One WebGL scene behind the whole page:
// - a deep starfield the camera flies through as the page scrolls;
// - the portrait as ~30k coloured particles that gather from the galaxy into the scope,
//   ripple away from the pointer, and scatter back into stars as the hero scrolls away.
// The portrait follows the DOM element [data-portrait] so the SVG scope overlay always lines up.
// - while a jump is under way (<html data-jump="kind">, set by Jump.tsx) the chosen galaxy spins up
//   and swells toward the camera, the others hide, and the stars streak.
// In the light theme the same scene is printed: crisp blue-black ink dots on paper (normal blending).

const STAR_VS = /* glsl */ `
  uniform float uTravel; uniform float uTime; uniform float uPR;
  attribute float aSize; attribute float aTw;
  varying float vA;
  void main() {
    vec3 p = position;
    p.z = mod(p.z + uTravel + 240.0, 250.0) - 240.0;   // wrap: stars stream past forever
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = clamp(-mv.z / 240.0, 0.0, 1.0);
    gl_PointSize = aSize * uPR * (34.0 / -mv.z);
    vA = (1.0 - depth) * (0.55 + 0.45 * sin(uTime * 1.3 + aTw * 30.0));
    vA *= smoothstep(1.0, 6.0, -mv.z); // fade stars as they pass the camera
  }
`;
const STAR_FS = /* glsl */ `
  varying float vA;
  uniform vec3 uTint; uniform float uAlpha; uniform float uLight;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    float a = mix(glow * glow, smoothstep(0.5, 0.3, d), uLight);   // crisp printed dots on paper
    gl_FragColor = vec4(uTint, a * vA * uAlpha);
  }
`;

const FACE_VS = /* glsl */ `
  uniform float uTime; uniform float uAssemble; uniform float uScatter; uniform float uPx; uniform float uCamZ; uniform float uPR;
  uniform vec2 uMouse; uniform float uMouseOn; uniform vec3 uCenter; uniform float uScale; uniform float uSolid; uniform float uLight;
  attribute vec3 aTarget; attribute vec3 aStart; attribute vec3 aColor; attribute float aRand;
  varying vec3 vColor; varying float vA;
  void main() {
    float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);
    vec3 p = mix(aStart, aTarget, t);
    // drift in a slow spiral while gathering
    float sw = (1.0 - t) * 2.2;
    p.xy = mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * p.xy;
    p += normalize(aStart) * uScatter * (0.8 + aRand * 2.4);
    p.z += uScatter * (0.5 + aRand) * 1.2;
    p.z += sin(uTime * 1.4 + aRand * 50.0) * 0.004 * t;
    vec2 d = p.xy - uMouse;
    float f = uMouseOn * smoothstep(0.22, 0.0, length(d));
    p.xy += d * f * 0.35;          // gentle lens: points spread a little
    p.z += f * f * 0.9;            // and bulge toward the camera
    vec4 mv = modelViewMatrix * vec4(uCenter + p * uScale, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(uPx * uPR * (uCamZ / -mv.z), uPx * uPR * 1.8);
    vColor = mix(aColor * (1.0 + f * 0.25), mix(vec3(0.86, 0.9, 1.0), vec3(0.06, 0.1, 0.22), uLight), smoothstep(0.0, 0.5, uScatter));
    // at rest the sharp photo shows; particles stay visible only where the pointer lifts them
    vA = mix((0.25 + 0.75 * t) * (1.0 - uScatter * 0.85), smoothstep(0.02, 0.35, f), uSolid);
    float sc = smoothstep(0.0, 0.12, uScatter);
    vA *= mix(1.0, smoothstep(1.05, 0.45, length(p.xy)), sc);   // stay off the text column while scattering
    vA *= mix(1.0, step(aRand, 1.0 - uScatter * 0.8), sc);       // thin out: most points dissolve, a few stars remain
  }
`;
const FACE_FS = /* glsl */ `
  varying vec3 vColor; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.3, d) * vA);
  }
`;


const GAL_VS = /* glsl */ `
  uniform float uAngle; uniform float uTilt; uniform float uHover; uniform float uPR; uniform float uPx; uniform float uCamZ;
  uniform vec3 uCenter; uniform float uScale; uniform float uTime; uniform float uFade;
  attribute vec3 aColor; attribute float aRand;
  varying vec3 vColor; varying float vA;
  void main() {
    vec3 p = position;
    float r = length(p.xy);
    float a = uAngle * (0.35 / (r + 0.12));               // inner stars orbit faster
    p.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xy;
    float t = uTilt;
    p = vec3(p.x, p.y * cos(t) - p.z * sin(t), p.y * sin(t) + p.z * cos(t));
    vec4 mv = modelViewMatrix * vec4(uCenter + p * uScale, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * uPR * (uCamZ / -mv.z) * (0.6 + aRand * 0.9) * (1.0 + uHover * 0.35);
    vColor = aColor;
    vA = (0.35 + 0.65 * smoothstep(0.5, 0.0, r)) * (0.55 + uHover * 0.45) * (0.75 + 0.25 * sin(uTime * 2.0 + aRand * 40.0)) * uFade;
  }
`;
const GAL_FS = /* glsl */ `
  varying vec3 vColor; varying float vA;
  uniform float uLight;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    // on paper a soft glow reads as a smudge: print crisp dots instead, blue-black core, slate-blue arms
    float dot = smoothstep(0.5, 0.32, d);
    vec3 ink = mix(vec3(0.05, 0.09, 0.2), vec3(0.24, 0.35, 0.58), clamp((vColor.b - vColor.r) * 4.0 + 0.15, 0.0, 1.0));
    vec3 c = mix(vColor, vColor.g < 0.5 ? vec3(0.89, 0.22, 0.1) : ink, uLight);
    float a = mix(glow * glow * vA, min(0.8, dot * vA * 0.95), uLight);
    gl_FragColor = vec4(c, a);
  }
`;

type Kind = "office" | "personal" | "other" | "hobby";

// Builds one galaxy as points on a unit disc (radius 0.5): a different structure for each galaxy.
function galaxyGeometry(kind: Kind, n: number) {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const rnd = new Float32Array(n);
  let seed = { office: 11, personal: 23, other: 37, hobby: 51 }[kind];
  const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * Math.PI * R());
  const core: [number, number, number] = [1, 0.94, 0.86];
  const arm: [number, number, number] = kind === "hobby" ? [0.95, 0.82, 0.88] : kind === "other" ? [0.88, 0.86, 1] : [0.8, 0.87, 1];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, z = G() * 0.012;
    const u = R();
    if (kind === "office") {
      if (u < 0.16) { x = (R() - 0.5) * 0.32; y = G() * 0.025; } // the bar
      else { const r = 0.06 + Math.pow(R(), 0.7) * 0.44; const th = (i % 2) * Math.PI + r * 8.5 + G() * 0.22; x = Math.cos(th) * r; y = Math.sin(th) * r; }
    } else if (kind === "personal") {
      const r = 0.04 + Math.pow(R(), 0.8) * 0.46; const th = (i % 4) * (Math.PI / 2) + r * 5.5 + G() * 0.35;
      x = Math.cos(th) * r; y = Math.sin(th) * r;
      if (u < 0.3) { const c = (i * 7) % 9; const ca = c * 0.7 + 1; const cr = 0.15 + (c % 3) * 0.1; x = Math.cos(ca) * cr + G() * 0.02; y = Math.sin(ca) * cr + G() * 0.02; }
    } else if (kind === "other") {
      const g = Math.abs(G()); x = Math.cos(R() * 6.283) * g * 0.17; y = Math.sin(R() * 6.283) * g * 0.17 * 0.55; z = G() * 0.03;
    } else {
      const b = i % 5; const cx = [0, 0.18, -0.2, 0.08, -0.06][b]; const cy = [0, 0.1, -0.06, -0.18, 0.2][b];
      x = cx + G() * 0.11; y = cy + G() * 0.08; z = G() * 0.05;
      if (u < 0.25) { const t = R() * 6.283; x = Math.cos(t) * (0.3 + G() * 0.04); y = Math.sin(t * 1.5) * 0.16 + G() * 0.03; }
    }
    const r = Math.min(0.5, Math.hypot(x, y));
    const k = Math.min(1, r / 0.35);
    const c = R() < 0.012 ? [1, 0.29, 0.17] : [core[0] + (arm[0] - core[0]) * k, core[1] + (arm[1] - core[1]) * k, core[2] + (arm[2] - core[2]) * k];
    pos.set([x, y, z], i * 3);
    col.set(c, i * 3);
    rnd[i] = R();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  return g;
}

export default function Cosmos() {
  const path = usePathname();
  const warp = useRef(0);
  useEffect(() => {
    warp.current = 1; // a jump through the stars on every page change
  }, [path]);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: the page keeps its CSS background and the <img> portrait
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 760;
    const pr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camZ = 10;
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
    camera.position.z = camZ;

    // starfield
    const N = small ? 3500 : 7000;
    const pos = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const tw = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 2] = -Math.random() * 240;
      size[i] = 0.6 + Math.pow(Math.random(), 4) * 3.4;
      tw[i] = Math.random();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sg.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    sg.setAttribute("aTw", new THREE.BufferAttribute(tw, 1));
    const starU = { uTravel: { value: 0 }, uTime: { value: 0 }, uPR: { value: pr }, uTint: { value: new THREE.Color(0.86, 0.9, 1.0) }, uAlpha: { value: 1 }, uLight: { value: 0 } };
    const starM = new THREE.ShaderMaterial({ uniforms: starU, vertexShader: STAR_VS, fragmentShader: STAR_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const stars = new THREE.Points(sg, starM);
    const starGroup = new THREE.Group();
    starGroup.add(stars);
    scene.add(starGroup);

    const kinds: Kind[] = ["office", "personal", "other", "hobby"];
    const gals = kinds.map((kind, i) => {
      const u = { uAngle: { value: i * 1.3 }, uTilt: { value: [1.0, 0.85, 1.15, 0.6][i] }, uHover: { value: 0 }, uPR: { value: pr }, uPx: { value: 2 }, uCamZ: { value: camZ }, uCenter: { value: new THREE.Vector3() }, uScale: { value: 1 }, uTime: { value: 0 }, uFade: { value: 1 }, uLight: { value: 0 } };
      const m = new THREE.Points(galaxyGeometry(kind, small ? 5000 : 9000), new THREE.ShaderMaterial({ uniforms: u, vertexShader: GAL_VS, fragmentShader: GAL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.frustumCulled = false;
      m.visible = false;
      scene.add(m);
      return { kind, u, m, spin: 0.05 };
    });


    // portrait particles
    let anchor: HTMLElement | null = null;
    let photo: HTMLImageElement | null = null;
    const faceU = {
      uTime: { value: 0 }, uAssemble: { value: reduce ? 1 : 0 }, uScatter: { value: 0 }, uPx: { value: 3 }, uCamZ: { value: camZ }, uPR: { value: pr },
      uMouse: { value: new THREE.Vector2(9, 9) }, uMouseOn: { value: 0 }, uSolid: { value: 0 }, uCenter: { value: new THREE.Vector3() }, uScale: { value: 1 }, uLight: { value: 0 },
    };

    // theme: additive light on black, or ink on paper
    const root = document.documentElement;
    const applyTheme = () => {
      const light = root.dataset.theme === "light" ? 1 : 0;
      const blend = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      for (const m of [starM, ...gals.map((g) => g.m.material as THREE.ShaderMaterial)]) {
        m.blending = blend;
        m.needsUpdate = true;
      }
      if (light) starU.uTint.value.setRGB(0.07, 0.12, 0.26);
      else starU.uTint.value.setRGB(0.86, 0.9, 1.0);
      starU.uAlpha.value = light ? 0.45 : 1;
      starU.uLight.value = light;
      gals.forEach((g) => (g.u.uLight.value = light));
      faceU.uLight.value = light;
    };
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    applyTheme();
    let face: THREE.Points | null = null;
    const G = small ? 160 : 240;
    const img = new Image();
    img.src = "/img/portrait-960.webp";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = G;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(img, 0, 0, G, G);
      const d = x.getImageData(0, 0, G, G).data;
      const tgt: number[] = [], st: number[] = [], col: number[] = [], rnd: number[] = [];
      for (let j = 0; j < G; j++)
        for (let i = 0; i < G; i++) {
          const u = (i + 0.5) / G - 0.5;
          const v = 0.5 - (j + 0.5) / G;
          if (u * u + v * v > 0.25) continue; // round scope
          const o = (j * G + i) * 4;
          const r = d[o] / 255, g = d[o + 1] / 255, b = d[o + 2] / 255;
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          tgt.push(u, v, (lum - 0.5) * 0.12);
          const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), R = 2.5 + Math.random() * 5;
          st.push(R * Math.sin(ph) * Math.cos(th), R * Math.sin(ph) * Math.sin(th), R * Math.cos(ph) - 2);
          col.push(r, g, b);
          rnd.push(Math.random());
        }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute("position", new THREE.Float32BufferAttribute(tgt, 3));
      fg.setAttribute("aTarget", new THREE.Float32BufferAttribute(tgt, 3));
      fg.setAttribute("aStart", new THREE.Float32BufferAttribute(st, 3));
      fg.setAttribute("aColor", new THREE.Float32BufferAttribute(col, 3));
      fg.setAttribute("aRand", new THREE.Float32BufferAttribute(rnd, 1));
      face = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: faceU, vertexShader: FACE_VS, fragmentShader: FACE_FS, transparent: true, depthWrite: false }));
      face.frustumCulled = false;
      scene.add(face);
      document.documentElement.classList.add("webgl");
      assembleStart = performance.now() + (document.documentElement.classList.contains("flown") ? -9e3 : 1350);
      anchor = null; // re-resolve on the next frame
    };

    let assembleStart = Infinity;
    const mouse = { x: 0, y: 0, nx: 0, ny: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.nx = e.clientX / innerWidth - 0.5;
      mouse.ny = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", onMove, { passive: true });


    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener("resize", resize);

    let raf = 0;
    let zoom = 0;
    let jumpKind: Kind | null = null;
    let travel = 0;
    let scrolled = 0;
    let lastY = window.scrollY;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      starU.uTime.value = t;
      faceU.uTime.value = t;
      // camera flies forward with scroll, plus a slow cruise
      const sy = window.scrollY;
      scrolled += Math.abs(sy - lastY);
      lastY = sy;
      warp.current = Math.max(0, warp.current - dt * 0.9);
      const target = scrolled * 0.03 + (reduce ? 0 : t * 0.4);
      travel += (target - travel) * Math.min(1, dt * 4) + (reduce ? 0 : warp.current * warp.current * dt * 140);
      starU.uTravel.value = travel;
      starGroup.rotation.x += ((-mouse.ny * 0.08) - starGroup.rotation.x) * dt * 2;
      starGroup.rotation.y += ((-mouse.nx * 0.12) - starGroup.rotation.y) * dt * 2;

      if (!anchor || !anchor.isConnected) {
        anchor = document.querySelector<HTMLElement>("[data-portrait]");
        photo = anchor?.querySelector("img") ?? null;
        if (anchor && face && !reduce) assembleStart = Math.min(assembleStart, now + 300);
      }
      // jump (Jump.tsx sets <html data-jump>): ease the chosen galaxy's swell in and out
      const jk = root.dataset.jump as Kind | undefined;
      if (jk) jumpKind = jk;
      zoom += ((jk ? 1 : 0) - zoom) * Math.min(1, dt * (jk ? 2.2 : 3));
      if (jk && !reduce) warp.current = Math.max(warp.current, 0.9);
      const kpx = (2 * camZ * Math.tan((camera.fov * Math.PI) / 360)) / innerHeight;
      for (const g of gals) {
        const jumping = zoom > 0.002 && jumpKind === g.kind;
        const el = document.querySelector<HTMLElement>(`[data-galaxy="${g.kind}"]`);
        const r = el?.getBoundingClientRect();
        g.m.visible = !!r && r.bottom > -100 && r.top < innerHeight + 100 && r.width > 0;
        if (jk && !jumping) g.m.visible = false; // only the chosen galaxy stays in view
        if (!r || !g.m.visible) continue;
        const base = el!.classList.contains("ghead-galaxy") ? 0.7 : 0; // page-head galaxies glow brighter
        const hover = jumping ? 1 : Math.max(base, el!.closest("a")?.matches(":hover") || el!.matches(":hover") ? 1 : 0);
        g.u.uHover.value += (hover - g.u.uHover.value) * Math.min(1, dt * 5);
        g.spin += (0.05 + g.u.uHover.value * 0.35 + (jumping ? zoom * 2.5 : 0)) * dt * (reduce ? 0 : 1);
        g.u.uAngle.value = g.spin;
        g.u.uTime.value = t;
        const z = jumping ? zoom : 0;
        g.u.uCenter.value.set((r.left + r.width / 2 - innerWidth / 2) * kpx * (1 - z), -(r.top + r.height / 2 - innerHeight / 2) * kpx * (1 - z), z * 2.5);
        g.u.uScale.value = Math.min(r.width * 0.86, r.height * 1.45) * kpx * (1 + z * z * 5);
        g.u.uFade.value = 1 - z * 0.75;
        g.u.uPx.value = Math.max(1.4, r.width / 260);
      }
      if (face) face.visible = !!anchor;
      if (face && anchor) {
        const r = anchor.getBoundingClientRect();
        const k = (2 * camZ * Math.tan((camera.fov * Math.PI) / 360)) / innerHeight;
        faceU.uCenter.value.set((r.left + r.width / 2 - innerWidth / 2) * k, -(r.top + r.height / 2 - innerHeight / 2) * k, 0);
        faceU.uScale.value = r.width * k;
        faceU.uPx.value = (r.width / G) * 1.8;
        faceU.uAssemble.value = reduce ? 1 : Math.min(1, Math.max(0, (now - assembleStart) / 2600));
        const s = Math.min(1, Math.max(0, window.scrollY / (innerHeight * 0.85)));
        faceU.uScatter.value = s;
        // crossfade to the photo once gathered, and back to particles as soon as the scatter starts
        const gathered = Math.min(1, Math.max(0, (faceU.uAssemble.value - 0.92) / 0.08));
        const solid = gathered * Math.max(0, 1 - s * 6);
        faceU.uSolid.value += (solid - faceU.uSolid.value) * Math.min(1, dt * 5);
        if (photo) photo.style.opacity = faceU.uSolid.value.toFixed(3);
        face.visible = s < 0.999 && r.bottom > -200;
        const mx = (mouse.x - (r.left + r.width / 2)) / r.width;
        const my = -(mouse.y - (r.top + r.height / 2)) / r.width;
        faceU.uMouse.value.set(mx, my);
        const on = mx * mx + my * my < 0.36 ? 1 : 0;
        faceU.uMouseOn.value += (on - faceU.uMouseOn.value) * Math.min(1, dt * 6);
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", vis);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      themeWatch.disconnect();
      removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", vis);
      sg.dispose();
      gals.forEach((g) => g.m.geometry.dispose());
      face?.geometry.dispose();
      renderer.dispose();
      document.documentElement.classList.remove("webgl");
    };
  }, []);

  return <canvas ref={ref} className="cosmos" aria-hidden="true" />;
}
