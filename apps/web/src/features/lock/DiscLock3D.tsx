"use client";

import { colors } from "@smart-disc-lock/shared";
import { Pause, Play, Rotate3d, ShieldAlert, ShieldCheck, Unlock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type DiscLockVisualMode = "locked" | "unlocked" | "alarm";

export interface DiscLock3DProps {
  initialMode?: DiscLockVisualMode;
  showControls?: boolean;
  heightClassName?: string;
}

const MODE_META: Record<
  DiscLockVisualMode,
  {
    label: string;
    hint: string;
    colorHex: string;
    badgeClass: string;
    icon: typeof ShieldCheck;
  }
> = {
  locked: {
    label: "TERKUNCI",
    hint: "Pin baja masuk ke lubang cakram, proteksi SW-420 siaga.",
    colorHex: colors.emerald[500],
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-400",
    icon: ShieldCheck,
  },
  unlocked: {
    label: "TERBUKA",
    hint: "Pin pengunci ditarik keluar, gembok siap dilepas.",
    colorHex: colors.amber[500],
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-400",
    icon: Unlock,
  },
  alarm: {
    label: "ALARM",
    hint: "Getaran terdeteksi! Sirine aktif (auto-off 15 detik).",
    colorHex: colors.rose[500],
    badgeClass: "border-rose-500/50 bg-rose-600/20 text-rose-400",
    icon: ShieldAlert,
  },
};

function createDiscShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 2.2, 0, Math.PI * 2, false);

  const centerBore = new THREE.Path();
  centerBore.absarc(0, 0, 0.56, 0, Math.PI * 2, true);
  shape.holes.push(centerBore);

  const slotCount = 6;
  for (let i = 0; i < slotCount; i++) {
    const startAngle = (i / slotCount) * Math.PI * 2 + 0.14;
    const endAngle = ((i + 1) / slotCount) * Math.PI * 2 - 0.14;
    const cutout = new THREE.Path();
    const rInner = 0.88;
    const rOuter = 1.44;
    cutout.absarc(0, 0, rOuter, startAngle, endAngle, false);
    cutout.absarc(0, 0, rInner, endAngle, startAngle, true);
    cutout.closePath();
    shape.holes.push(cutout);
  }

  const holeCount = 18;
  for (let i = 0; i < holeCount; i++) {
    const angle = (i / holeCount) * Math.PI * 2;
    const r = i % 2 === 0 ? 1.78 : 1.96;
    const vent = new THREE.Path();
    vent.absarc(Math.cos(angle) * r, Math.sin(angle) * r, 0.085, 0, Math.PI * 2, true);
    shape.holes.push(vent);
  }

  return shape;
}

export function DiscLock3D({
  initialMode = "locked",
  showControls = true,
  heightClassName = "h-[380px] sm:h-[440px]",
}: DiscLock3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<DiscLockVisualMode>(initialMode);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const modeRef = useRef<DiscLockVisualMode>(initialMode);
  const autoRotateRef = useRef<boolean>(true);

  useEffect(() => {
    setMode(initialMode);
    modeRef.current = initialMode;
  }, [initialMode]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(3.2, 2.1, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.045;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.05;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.target.set(0.25, 0, 0);

    const ambientLight = new THREE.AmbientLight(colors.zinc[100], 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(colors.zinc[100], 2.2);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(colors.emerald[400], 1.45);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(colors.sky[400], 1.6, 16);
    fillLight.position.set(-3, -2, 4);
    scene.add(fillLight);

    const statusPointLight = new THREE.PointLight(colors.emerald[500], 2.4, 8);
    statusPointLight.position.set(2.35, -0.5, 1.3);
    scene.add(statusPointLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const track = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const assembly = new THREE.Group();
    assembly.rotation.x = -0.14;
    assembly.rotation.y = -0.22;
    scene.add(assembly);

    const discMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[400],
        metalness: 0.9,
        roughness: 0.24,
      }),
    );

    const discGeo = track(
      new THREE.ExtrudeGeometry(createDiscShape(), {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: 48,
      }),
    );
    discGeo.center();
    const discMesh = new THREE.Mesh(discGeo, discMat);
    assembly.add(discMesh);

    const hubMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[800],
        metalness: 0.72,
        roughness: 0.38,
      }),
    );
    const hubRingGeo = track(new THREE.TorusGeometry(0.76, 0.11, 16, 48));
    const hubRing = new THREE.Mesh(hubRingGeo, hubMat);
    hubRing.scale.set(1, 1, 1.2);
    assembly.add(hubRing);

    const outerAccentGeo = track(new THREE.TorusGeometry(1.56, 0.022, 12, 64));
    const outerAccentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[700],
        metalness: 0.8,
        roughness: 0.3,
      }),
    );
    const outerAccentFront = new THREE.Mesh(outerAccentGeo, outerAccentMat);
    outerAccentFront.position.z = 0.095;
    assembly.add(outerAccentFront);

    const outerAccentBack = outerAccentFront.clone();
    outerAccentBack.position.z = -0.095;
    assembly.add(outerAccentBack);

    const boltGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 6));
    const boltMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[100],
        metalness: 0.92,
        roughness: 0.18,
      }),
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
      assembly.add(bolt);
    }

    const caliperGroup = new THREE.Group();
    caliperGroup.rotation.z = Math.PI * 0.76;
    const caliperMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[900],
        metalness: 0.55,
        roughness: 0.48,
      }),
    );
    const caliperBodyGeo = track(new THREE.BoxGeometry(1.05, 1.22, 0.62));
    const caliperBody = new THREE.Mesh(caliperBodyGeo, caliperMat);
    caliperBody.position.set(1.98, 0, 0);
    caliperGroup.add(caliperBody);

    const caliperRidgeGeo = track(new THREE.BoxGeometry(0.4, 0.96, 0.7));
    const caliperRidgeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[700],
        metalness: 0.65,
        roughness: 0.35,
      }),
    );
    const caliperRidge = new THREE.Mesh(caliperRidgeGeo, caliperRidgeMat);
    caliperRidge.position.set(2.08, 0, 0);
    caliperGroup.add(caliperRidge);

    for (const dy of [-0.36, 0.36]) {
      const pin = new THREE.Mesh(boltGeo, boltMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(2.12, dy, 0.31);
      pin.scale.set(0.75, 0.5, 0.75);
      caliperGroup.add(pin);
    }
    assembly.add(caliperGroup);

    const lockGroup = new THREE.Group();
    lockGroup.rotation.z = -0.35;
    assembly.add(lockGroup);

    const lockArmorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[900],
        metalness: 0.62,
        roughness: 0.36,
      }),
    );
    const lockSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[700],
        metalness: 0.78,
        roughness: 0.28,
      }),
    );

    const jawGeo = track(new THREE.BoxGeometry(1.32, 0.88, 0.26));
    const frontJaw = new THREE.Mesh(jawGeo, lockArmorMat);
    frontJaw.position.set(2.06, 0, 0.26);
    lockGroup.add(frontJaw);

    const backJaw = new THREE.Mesh(jawGeo, lockArmorMat);
    backJaw.position.set(2.06, 0, -0.26);
    lockGroup.add(backJaw);

    const spineGeo = track(new THREE.BoxGeometry(0.46, 0.92, 0.78));
    const spine = new THREE.Mesh(spineGeo, lockSideMat);
    spine.position.set(2.58, 0, 0);
    lockGroup.add(spine);

    const ledMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.emerald[500],
        emissive: colors.emerald[500],
        emissiveIntensity: 2.1,
        roughness: 0.2,
        metalness: 0.1,
      }),
    );
    const ledRingGeo = track(new THREE.TorusGeometry(0.2, 0.036, 16, 40));
    const ledRing = new THREE.Mesh(ledRingGeo, ledMat);
    ledRing.position.set(1.92, 0, 0.4);
    lockGroup.add(ledRing);

    const stripGeo = track(new THREE.BoxGeometry(0.08, 0.62, 0.06));
    const strip = new THREE.Mesh(stripGeo, ledMat);
    strip.position.set(2.82, 0, 0);
    lockGroup.add(strip);

    const cylinderGeo = track(new THREE.CylinderGeometry(0.145, 0.145, 0.12, 24));
    const cylinderMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[400],
        metalness: 0.92,
        roughness: 0.22,
      }),
    );
    const keyCylinder = new THREE.Mesh(cylinderGeo, cylinderMat);
    keyCylinder.rotation.x = Math.PI / 2;
    keyCylinder.position.set(1.92, 0, 0.36);
    lockGroup.add(keyCylinder);

    const slotGeo = track(new THREE.BoxGeometry(0.03, 0.16, 0.04));
    const slotMat = trackMat(
      new THREE.MeshStandardMaterial({ color: colors.zinc[950], roughness: 0.9 }),
    );
    const keySlot = new THREE.Mesh(slotGeo, slotMat);
    keySlot.position.set(1.92, 0, 0.42);
    lockGroup.add(keySlot);

    const pinGeo = track(new THREE.CylinderGeometry(0.078, 0.078, 0.56, 20));
    const pinMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colors.zinc[100],
        metalness: 0.95,
        roughness: 0.14,
      }),
    );
    const lockPin = new THREE.Mesh(pinGeo, pinMat);
    lockPin.rotation.x = Math.PI / 2;
    lockPin.position.set(1.78, 0, 0);
    lockGroup.add(lockPin);

    const baseRingGeo = track(new THREE.RingGeometry(2.55, 2.6, 72));
    const baseRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: colors.zinc[800],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = -2.42;
    scene.add(baseRing);

    const glowRingGeo = track(new THREE.RingGeometry(2.15, 2.22, 72));
    const glowRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: colors.emerald[500],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      }),
    );
    const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = -2.41;
    scene.add(glowRing);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const targetColor = new THREE.Color(colors.emerald[500]);
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const currentMode = modeRef.current;

      controls.autoRotate = autoRotateRef.current;
      controls.update();

      const hex =
        currentMode === "alarm"
          ? colors.rose[500]
          : currentMode === "unlocked"
            ? colors.amber[500]
            : colors.emerald[500];
      targetColor.set(hex);

      ledMat.color.lerp(targetColor, 0.065);
      ledMat.emissive.lerp(targetColor, 0.065);
      glowRingMat.color.lerp(targetColor, 0.065);
      statusPointLight.color.lerp(targetColor, 0.065);

      const pulse =
        currentMode === "alarm"
          ? 2.2 + Math.sin(t * 14) * 1.4
          : 1.5 + Math.sin(t * 2.4) * 0.45;
      ledMat.emissiveIntensity = pulse;
      statusPointLight.intensity = currentMode === "alarm" ? 3.2 + Math.sin(t * 14) * 1.6 : 2.1;

      const targetLockOffset = currentMode === "unlocked" ? 0.36 : 0;
      lockGroup.position.x += (targetLockOffset - lockGroup.position.x) * 0.08;
      const targetPinZ = currentMode === "unlocked" ? 0.48 : 0;
      lockPin.position.z += (targetPinZ - lockPin.position.z) * 0.1;

      if (currentMode === "alarm") {
        assembly.position.x = Math.sin(t * 58) * 0.04;
        assembly.position.y = Math.cos(t * 47) * 0.03;
      } else {
        assembly.position.x += (0 - assembly.position.x) * 0.15;
        assembly.position.y += (Math.sin(t * 1.1) * 0.06 - assembly.position.y) * 0.08;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      renderer.dispose();
    };
  }, []);

  const meta = MODE_META[mode];
  const MetaIcon = meta.icon;

  return (
    <div className="glass-panel smooth-card relative overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
          >
            <MetaIcon className="h-3.5 w-3.5" strokeWidth={2} />
            {meta.label}
          </span>
          <span className="hidden font-mono text-xs text-zinc-500 sm:inline">
            Model 3D Interaktif
          </span>
        </div>

        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-zinc-100"
        >
          {autoRotate ? (
            <>
              <Pause className="h-3.5 w-3.5" strokeWidth={2} />
              Jeda putar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" strokeWidth={2} />
              Putar otomatis
            </>
          )}
        </button>
      </div>

      <div className={`relative w-full bg-zinc-950/60 ${heightClassName}`}>
        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <Rotate3d className="h-8 w-8 text-zinc-500" strokeWidth={1.8} />
            <p className="mt-3 text-sm font-medium text-zinc-100">
              Pratinjau 3D tidak tersedia
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Browser ini tidak mendukung WebGL.
            </p>
          </div>
        ) : (
          <div
            ref={containerRef}
            aria-label="Model 3D cakram rem motor dengan gembok pintar yang dapat diputar 360 derajat"
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        )}

        <div className="pointer-events-none bottom-3 left-3 right-3 absolute flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800/80 bg-zinc-900/65 px-2.5 py-1 text-xs text-zinc-400 backdrop-blur-md">
            <Rotate3d className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
            Seret untuk putar 360 derajat
          </span>
          <span className="hidden rounded-md border border-zinc-800/80 bg-zinc-900/65 px-2.5 py-1 font-mono text-xs text-zinc-400 backdrop-blur-md sm:inline">
            Dekkson / SW-420
          </span>
        </div>
      </div>

      {showControls && (
        <div className="border-t border-zinc-800/80 bg-zinc-900/60 p-3 backdrop-blur-md sm:p-4">
          <div className="grid grid-cols-3 gap-2">
            {(["locked", "unlocked", "alarm"] as const).map((item) => {
              const active = mode === item;
              const itemMeta = MODE_META[item];
              const ItemIcon = itemMeta.icon;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                    active
                      ? itemMeta.badgeClass
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
                  }`}
                >
                  <ItemIcon className="h-4 w-4" strokeWidth={2} />
                  <span>{itemMeta.label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-center text-xs text-zinc-400">{meta.hint}</p>
        </div>
      )}
    </div>
  );
}
