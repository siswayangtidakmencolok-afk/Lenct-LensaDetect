/**
 * Three.js layer for promo v2: lens logo (scenes 1, 18), laptop mockup (3, 16)
 * and phone mockup (17). Built from primitive geometry only. Screens are
 * textured with real captures of the deployed site, unmodified.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SCENES_V2, SHOTS } from './timelineV2';
import { PANEL } from './Screen';
import { clamp, easeInOut, easeOut, prog } from '../motion';

const W = 1920;
const H = 1080;
const MINT = 0x99d3af;
const FOV = 35;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);

const scene = (n: number) => SCENES_V2.find((s) => s.n === n)!;

export class PromoThreeV2 {
  readonly ready: Promise<void>;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 300);
  private logo = new THREE.Group();
  private logoArcs = new THREE.Group();
  private logoMats: THREE.Material[] = [];
  private laptop = new THREE.Group();
  private lid = new THREE.Group();
  private laptopScreen: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private laptopMats: THREE.Material[] = [];
  private phone = new THREE.Group();
  private phoneMats: THREE.Material[] = [];
  private tex: Record<'home' | 'history' | 'mobile', THREE.Texture>;
  private readonly screenW = 13.2;
  private readonly screenH = 8.25; // 16:10

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.renderer.setClearColor(0x000000, 0);

    this.scene.add(new THREE.AmbientLight(0xe8f5ec, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(6, 10, 12);
    this.scene.add(key);
    const rim = new THREE.PointLight(MINT, 80, 60);
    rim.position.set(-10, 2, 6);
    this.scene.add(rim);

    const loader = new THREE.TextureLoader();
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    const load = (src: string) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(
          src,
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = aniso;
            t.minFilter = THREE.LinearMipmapLinearFilter;
            res(t);
          },
          undefined,
          rej,
        ),
      );
    const placeholder = new THREE.Texture();
    this.tex = { home: placeholder, history: placeholder, mobile: placeholder };
    this.ready = Promise.all([load(SHOTS.homeHero.src), load(SHOTS.history.src), load(SHOTS.mobileHome.src)]).then(([a, b, c]) => {
      this.tex = { home: a, history: b, mobile: c };
    });

    this.buildLogo();
    this.laptopScreen = this.buildLaptop();
    this.buildPhone();
  }

  private buildLogo() {
    const metal = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.45, roughness: 0.28, transparent: true });
    const deep = new THREE.MeshStandardMaterial({ color: 0x2b4e3b, metalness: 0.3, roughness: 0.5, transparent: true });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfeccc, roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1 });
    this.logoMats.push(metal, deep, glass);
    this.logo.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.2, 32, 128), metal));
    this.logo.add(new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 24, 96), deep));
    this.logo.add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 96), glass));
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.07, 16, 64, Math.PI * 0.48), metal));
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 24), metal);
      const a = Math.PI * 0.48;
      head.position.set(Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0);
      head.rotation.z = a;
      g.add(head);
      g.rotation.z = (i * Math.PI * 2) / 3;
      this.logoArcs.add(g);
    }
    this.logo.add(this.logoArcs);
    this.scene.add(this.logo);
  }

  private buildLaptop() {
    const body = new THREE.MeshStandardMaterial({ color: 0x1c2a22, metalness: 0.55, roughness: 0.35, transparent: true });
    const edge = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.5, roughness: 0.3, transparent: true });
    const bezel = new THREE.MeshStandardMaterial({ color: 0x0b0f0d, roughness: 0.6, transparent: true });
    const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false });
    this.laptopMats.push(body, edge, bezel, screenMat);

    const bw = this.screenW + 1.0;
    const base = new THREE.Mesh(new RoundedBoxGeometry(bw, 0.36, 9.6, 4, 0.18), body);
    base.position.set(0, 0.18, 4.8);
    this.laptop.add(base);
    const pad = new THREE.Mesh(new RoundedBoxGeometry(4.2, 0.02, 2.6, 2, 0.01), edge);
    pad.position.set(0, 0.37, 7.6);
    this.laptop.add(pad);

    const lidBox = new THREE.Mesh(new RoundedBoxGeometry(bw, this.screenH + 1.0, 0.28, 4, 0.2), body);
    lidBox.position.set(0, (this.screenH + 1.0) / 2, -0.14);
    this.lid.add(lidBox);
    const bez = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.3, this.screenH + 0.7), bezel);
    bez.position.set(0, (this.screenH + 1.0) / 2, 0.005);
    this.lid.add(bez);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(this.screenW, this.screenH), screenMat);
    screen.position.set(0, (this.screenH + 1.0) / 2, 0.01);
    this.lid.add(screen);
    this.lid.position.set(0, 0.36, 0);
    this.lid.rotation.x = -0.18;
    this.laptop.add(this.lid);
    this.scene.add(this.laptop);
    return screen;
  }

  private buildPhone() {
    const sh = 8.6;
    const sw = sh * (SHOTS.mobileHome.w / SHOTS.mobileHome.h);
    const body = new THREE.MeshStandardMaterial({ color: 0x0d1f16, metalness: 0.6, roughness: 0.35, transparent: true });
    const edge = new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.5, roughness: 0.3, transparent: true });
    const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false });
    screenMat.name = 'phoneScreen';
    this.phoneMats.push(body, edge, screenMat);
    this.phone.add(new THREE.Mesh(new RoundedBoxGeometry(sw + 0.5, sh + 0.5, 0.34, 6, 0.5), body));
    const frame = new THREE.Mesh(new RoundedBoxGeometry(sw + 0.56, sh + 0.56, 0.2, 6, 0.52), edge);
    frame.position.z = -0.08;
    this.phone.add(frame);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), screenMat);
    screen.position.z = 0.175;
    this.phone.add(screen);
    this.scene.add(this.phone);
  }

  /** Camera pose that shows the laptop screen exactly where the flat PANEL sits. */
  private screenPose() {
    this.laptop.updateMatrixWorld(true);
    const c = new THREE.Vector3();
    this.laptopScreen.getWorldPosition(c);
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(this.laptopScreen.getWorldQuaternion(new THREE.Quaternion()));
    // visible height so that screenH maps to PANEL.h px
    const visH = (this.screenH * H) / PANEL.h;
    const d = visH / 2 / TAN;
    // panel centre is offset from stage centre; shift camera so the screen lands there
    const dy = ((PANEL.y + PANEL.h / 2 - H / 2) / H) * visH;
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.laptopScreen.getWorldQuaternion(new THREE.Quaternion()));
    const target = c.clone().addScaledVector(up, dy);
    return { pos: target.clone().addScaledVector(n, d), target, up };
  }

  render(t: number) {
    const s1 = scene(1);
    const s3 = scene(3);
    const s16 = scene(16);
    const s17 = scene(17);
    const s18 = scene(18);

    /* logo */
    let lv = 0;
    let spin = 0;
    let ls = 1;
    if (t < s1.end + 0.6) {
      const p = easeOut(prog(t, 0, 2));
      lv = p * (1 - easeInOut(prog(t, s1.end - 0.6, s1.end + 0.4)));
      ls = 0.55 + 0.45 * p;
      spin = (1 - p) * -2.4 + t * 0.25;
    } else if (t > s18.start) {
      // starts only after the phone has fully left (see phone below)
      const p = easeOut(prog(t, s18.start + 0.05, s18.start + 1.6));
      lv = p;
      ls = 0.7 + 0.3 * p;
      spin = (1 - p) * 2 + (t - s18.start) * 0.3;
    }
    this.logo.visible = lv > 0.002;
    this.logo.position.set(0, 1.0, 0);
    this.logo.scale.setScalar(ls);
    this.logo.rotation.set(0.25 * Math.sin(t * 0.6), spin, 0);
    this.logoArcs.rotation.z = -0.9 * t;
    this.logoMats.forEach((m, i) => ((m as THREE.MeshStandardMaterial).opacity = lv * (i === 2 ? 0.22 : 1)));

    /* laptop */
    let av = 0;
    const camDefault = { pos: new THREE.Vector3(0, 0, 22), target: new THREE.Vector3(0, 0, 0) };
    let pos = camDefault.pos;
    let target = camDefault.target;
    let up = new THREE.Vector3(0, 1, 0);
    if (t >= s3.start - 0.1 && t < s3.start + (s3.handoff ?? 6) + 0.6) {
      const lt = t - s3.start;
      const enter = easeOut(prog(lt, 0, 1.6));
      av = enter * (1 - prog(lt, (s3.handoff ?? 6) + 0.1, (s3.handoff ?? 6) + 0.5));
      this.laptopScreen.material.map = this.tex.home;
      this.laptop.rotation.set(0, -0.55 + 0.45 * easeInOut(prog(lt, 0, 4.6)), 0);
      this.laptop.position.set(0, -4.6 - (1 - enter) * 3, 0);
      const orbit = { pos: new THREE.Vector3(0, 3.2, 27), target: new THREE.Vector3(0, -0.2, 0) };
      const k = easeInOut(prog(lt, 4.4, s3.handoff ?? 6));
      if (k > 0) {
        const sp = this.screenPose();
        pos = orbit.pos.clone().lerp(sp.pos, k);
        target = orbit.target.clone().lerp(sp.target, k);
        up = new THREE.Vector3(0, 1, 0).lerp(sp.up, k);
      } else {
        pos = orbit.pos;
        target = orbit.target;
      }
    } else if (t >= s16.start - 0.6 && t < s16.end + 0.6) {
      const lt = t - s16.start;
      av = easeOut(prog(lt, -0.6, 0.8)) * (1 - easeInOut(prog(lt, s16.dur - 0.3, s16.dur + 0.6)));
      this.laptopScreen.material.map = this.tex.history;
      this.laptop.rotation.set(0, 0.45 - 0.75 * easeInOut(prog(lt, 0, s16.dur)), 0);
      this.laptop.position.set(0, -4.4, 0);
      pos = new THREE.Vector3(0, 4.5, 31);
      target = new THREE.Vector3(0, -0.4, 0);
    }
    this.laptop.visible = av > 0.002;
    this.laptopScreen.material.needsUpdate = true;
    this.laptopMats.forEach((m) => ((m as THREE.MeshStandardMaterial).opacity = av));

    /* phone */
    const pl = t - s17.start;
    // Fades and slides out during the last second of scene 17, gone before scene 18.
    const pin = easeOut(prog(pl, -0.6, 0.9));
    const pout = easeInOut(prog(pl, s17.dur - 1.0, s17.dur - 0.1));
    const pv = t >= s17.start - 0.6 && t < s17.end ? pin * (1 - pout) : 0;
    this.phone.visible = pv > 0.002;
    const pm = this.phoneMats[2] as THREE.MeshBasicMaterial;
    if (pm.map !== this.tex.mobile) {
      pm.map = this.tex.mobile;
      pm.needsUpdate = true;
    }
    this.phone.position.set(-6 * pout, -0.3 - (1 - pin) * 2, 0);
    this.phone.rotation.set(0.05 * Math.sin(t * 0.4), -0.35 + 0.6 * easeInOut(clamp(pl / s17.dur)), 0);
    this.phoneMats.forEach((m) => ((m as THREE.MeshStandardMaterial).opacity = pv));

    this.camera.position.copy(pos);
    this.camera.up.copy(up);
    this.camera.lookAt(target);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
  }
}
