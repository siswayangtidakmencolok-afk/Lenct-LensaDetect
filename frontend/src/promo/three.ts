/**
 * Three.js layer of the promo. Everything here is built from primitive geometry
 * (no external models), and every frame is a pure function of narration time `t`.
 *
 * 3D moments:
 *   1. Lens / circular logo — intro (logoIn)
 *   2. Phone mockup showing the presenter clips (demo-1, demo-2), muted
 *   3. Camera fly-through ring tunnel (between the two narration files)
 *   4. Lens / circular logo — outro (logoOut)
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PRESENTERS, SCENES, TOTAL_DURATION, presenterAt, type PresenterId } from './timeline';
import { clamp, easeInOut, easeOut, prog } from './motion';

const W = 1920;
const H = 1080;
const MINT = 0x99d3af;
const CAM_Z = 16;
const FOV = 35;
/** World units per stage pixel at z = 0. */
const UNIT = (2 * CAM_Z * Math.tan(((FOV / 2) * Math.PI) / 180)) / H;

/** Stage x (px) where the phone's centre sits. Exported so DOM labels can align. */
export const PHONE_X = 330;
export const PHONE_SCREEN_H = 760; // px at rest
const VIDEO_ASPECT = 478 / 850; // the clips' native aspect; never stretched

const span = (id: string) => SCENES.find((s) => s.id === id)!;

export class PromoThree {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 200);
  private logo = new THREE.Group();
  private logoMats: THREE.Material[] = [];
  private phone = new THREE.Group();
  private phoneMats: THREE.Material[] = [];
  private screenMat: THREE.MeshBasicMaterial;
  private tunnel = new THREE.Group();
  private tunnelMats: THREE.MeshStandardMaterial[] = [];
  private videos: Record<PresenterId, HTMLVideoElement>;
  private frameCanvas: HTMLCanvasElement;
  private frameCtx: CanvasRenderingContext2D;
  private screenTex: THREE.CanvasTexture;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.renderer.setClearColor(0x000000, 0);

    this.camera.position.set(0, 0, CAM_Z);

    this.scene.add(new THREE.AmbientLight(0xdff5e6, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(6, 8, 10);
    this.scene.add(key);
    const rim = new THREE.PointLight(MINT, 60, 40);
    rim.position.set(-8, -3, 6);
    this.scene.add(rim);

    // Muted presenter clips (audio comes only from the narration track).
    const mk = (id: PresenterId) => {
      const v = document.createElement('video');
      v.src = PRESENTERS[id].src;
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.crossOrigin = 'anonymous';
      return v;
    };
    this.videos = { demo1: mk('demo1'), demo2: mk('demo2') };
    // Video frames are copied into a fixed-size 2D canvas (native 478x850, so the
    // aspect is preserved), which is uploaded as a regular texture.
    this.frameCanvas = document.createElement('canvas');
    this.frameCanvas.width = 478;
    this.frameCanvas.height = 850;
    this.frameCtx = this.frameCanvas.getContext('2d')!;
    this.frameCtx.fillStyle = '#06140D';
    this.frameCtx.fillRect(0, 0, 478, 850);
    this.screenTex = new THREE.CanvasTexture(this.frameCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.minFilter = THREE.LinearFilter;
    this.screenTex.generateMipmaps = false;

    this.buildLogo();
    this.screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, map: this.screenTex });
    this.buildPhone();
    this.buildTunnel();
    if (new URLSearchParams(location.search).get('render') === '1') {
      (window as unknown as { __promoDebug: () => unknown }).__promoDebug = () =>
        Object.fromEntries(Object.entries(this.videos).map(([k, v]) => [k, { rs: v.readyState, w: v.videoWidth, t: v.currentTime, err: v.error?.code }]));
    }
  }

  /* ---------------------------------------------------------------- build */

  private buildLogo() {
    const metal = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.45, roughness: 0.28, transparent: true });
    const deep = new THREE.MeshStandardMaterial({ color: 0x2b4e3b, metalness: 0.3, roughness: 0.5, transparent: true });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xbfeccc,
      metalness: 0,
      roughness: 0.05,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1,
    });
    this.logoMats.push(metal, deep, glass);

    // Lens barrel: outer ring + inner ring + glass disc.
    this.logo.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.2, 32, 128), metal));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 24, 96), deep);
    this.logo.add(inner);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 96), glass);
    this.logo.add(disc);

    // Circular arrows: three arcs with cone heads, orbiting the lens.
    const arcs = new THREE.Group();
    arcs.name = 'arcs';
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      const arc = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.07, 16, 64, Math.PI * 0.48), metal);
      g.add(arc);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 24), metal);
      const a = Math.PI * 0.48;
      head.position.set(Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0);
      head.rotation.z = a; // tangent direction
      g.add(head);
      g.rotation.z = (i * Math.PI * 2) / 3;
      arcs.add(g);
    }
    this.logo.add(arcs);
    this.scene.add(this.logo);
  }

  private buildPhone() {
    const sh = PHONE_SCREEN_H * UNIT;
    const sw = sh * VIDEO_ASPECT;
    const bezel = 0.22;
    const body = new THREE.MeshStandardMaterial({ color: 0x0d1f16, metalness: 0.6, roughness: 0.35, transparent: true });
    const edge = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.5, roughness: 0.3, transparent: true });
    this.phoneMats.push(body, edge, this.screenMat);
    const bodyMesh = new THREE.Mesh(new RoundedBoxGeometry(sw + bezel * 2, sh + bezel * 2, 0.32, 6, 0.42), body);
    this.phone.add(bodyMesh);
    // Thin mint frame line.
    const frame = new THREE.Mesh(new RoundedBoxGeometry(sw + bezel * 2 + 0.06, sh + bezel * 2 + 0.06, 0.2, 6, 0.45), edge);
    frame.position.z = -0.08;
    this.phone.add(frame);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), this.screenMat);
    screen.position.z = 0.165;
    this.phone.add(screen);
    this.scene.add(this.phone);
  }

  private buildTunnel() {
    for (let i = 0; i < 14; i++) {
      const m = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? MINT : 0x2b4e3b,
        metalness: 0.4,
        roughness: 0.35,
        transparent: true,
        emissive: MINT,
        emissiveIntensity: 0.08,
      });
      this.tunnelMats.push(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2 + (i % 2) * 0.35, 0.06 + (i % 3) * 0.03, 16, 96), m);
      ring.position.z = -i * 4;
      ring.rotation.z = i * 0.4;
      this.tunnel.add(ring);
    }
    this.scene.add(this.tunnel);
  }

  /* ---------------------------------------------------------------- video sync */

  /**
   * Bring the presenter clip to the frame that matches narration time `t`.
   * exact = true (offline render): seek and wait for the decoded frame.
   * exact = false (live preview): let the clip play and correct drift only.
   */
  async syncVideo(t: number, playing: boolean, exact: boolean): Promise<void> {
    const want = presenterAt(t);
    for (const id of Object.keys(this.videos) as PresenterId[]) {
      const v = this.videos[id];
      if (!want || want.id !== id) {
        if (!v.paused) v.pause();
        continue;
      }
      if (exact) {
        if (!v.paused) v.pause();
        if (Math.abs(v.currentTime - want.videoTime) > 0.001 || v.readyState < 2) {
          await new Promise<void>((resolve) => {
            const done = () => {
              v.removeEventListener('seeked', done);
              resolve();
            };
            v.addEventListener('seeked', done);
            v.currentTime = want.videoTime;
          });
        }
        if (v.readyState < 2) {
          await new Promise<void>((r) => v.addEventListener('loadeddata', () => r(), { once: true }));
        }
      } else {
        if (Math.abs(v.currentTime - want.videoTime) > (playing ? 0.2 : 0.05)) v.currentTime = want.videoTime;
        if (playing && v.paused) void v.play().catch(() => undefined);
        if (!playing && !v.paused) v.pause();
      }
    }
  }

  /* ---------------------------------------------------------------- frame */

  render(t: number) {
    const logoIn = span('logoIn');
    const logoOut = span('logoOut');
    const fly = span('flyThrough');
    const pres = presenterAt(t);

    // Camera: gentle drift; dolly forward through the tunnel during flyThrough.
    const fp = prog(t, fly.start - 0.4, fly.end + 0.4);
    this.camera.position.set(Math.sin(t * 0.12) * 0.25, Math.cos(t * 0.1) * 0.15, CAM_Z);
    this.camera.lookAt(0, 0, 0);

    /* logo (moments 1 and 4) */
    const inV = 1 - easeInOut(prog(t, logoIn.end - 0.6, logoIn.end + 0.4));
    const inP = easeOut(prog(t, 0, 1.6));
    const outP = easeOut(prog(t, logoOut.start - 0.9, logoOut.start + 0.4));
    let lv = 0;
    let ls = 1;
    let spin = 0;
    if (t < logoIn.end + 0.5) {
      lv = inP * inV;
      ls = 0.55 + 0.45 * inP;
      spin = (1 - inP) * -2.4 + t * 0.25;
    } else if (t > logoOut.start - 1) {
      lv = outP;
      ls = 0.7 + 0.3 * outP;
      spin = (1 - outP) * 2 + (t - logoOut.start) * 0.3;
    }
    this.logo.visible = lv > 0.002;
    this.logo.position.set(0, 0.9, 0);
    this.logo.scale.setScalar(ls);
    this.logo.rotation.set(0.25 * Math.sin(t * 0.6), spin, 0);
    const arcs = this.logo.getObjectByName('arcs');
    if (arcs) arcs.rotation.z = t * -0.9;
    this.logoMats.forEach((m, i) => (m.opacity = lv * (i === 2 ? 0.22 : 1)));

    /* phone (moment 2) */
    let pv = 0;
    if (pres) {
      const s = SCENES.filter((x) => x.presenter === pres.id);
      const a = s[0].start;
      const b = s[s.length - 1].end;
      pv = easeOut(prog(t, a, a + 1.1)) * (1 - easeInOut(prog(t, b - 0.7, b)));
      const v = this.videos[pres.id];
      if (v.readyState >= 2) {
        this.frameCtx.drawImage(v, 0, 0, 478, 850);
        this.screenTex.needsUpdate = true;
      }
    }
    this.phone.visible = pv > 0.002;
    const px = (PHONE_X - W / 2) * UNIT;
    this.phone.position.set(px - (1 - pv) * 2.5, -0.15, (1 - pv) * -3);
    // Slow, small rotation so the presenter always stays fully readable.
    this.phone.rotation.set(0.04 * Math.sin(t * 0.21), 0.2 + 0.1 * Math.sin(t * 0.17) + (1 - pv) * 0.9, 0);
    this.phoneMats.forEach((m) => (m.opacity = pv));

    /* tunnel (moment 3) */
    const tv = Math.sin(Math.PI * clamp(fp));
    this.tunnel.visible = tv > 0.002;
    this.tunnel.position.z = 8 + easeInOut(fp) * 50;
    this.tunnel.rotation.z = t * 0.35;
    this.tunnelMats.forEach((m) => (m.opacity = tv));

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    Object.values(this.videos).forEach((v) => {
      v.pause();
      v.removeAttribute('src');
      v.load();
    });
    this.renderer.dispose();
  }
}

export const PROMO_DURATION = TOTAL_DURATION;
