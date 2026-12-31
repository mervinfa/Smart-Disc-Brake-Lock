"use client";

import { colors } from "@smart-disc-lock/shared";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export type ComponentModelKind =
  | "esp32"
  | "limit-switch"
  | "sw420"
  | "siren"
  | "battery"
  | "cloud";

export interface Component3DModelProps {
  kind: ComponentModelKind;
}

export function Component3DModel({ kind }: Component3DModelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const size = 76;
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 1.4, 4.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(colors.zinc[100], 0.7));
    const keyLight = new THREE.DirectionalLight(colors.zinc[100], 2.1);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(colors.emerald[400], 1.2);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackM = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const group = new THREE.Group();
    scene.add(group);

    const darkMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.zinc[900], metalness: 0.45, roughness: 0.45 }),
    );
    const metalMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.zinc[400], metalness: 0.9, roughness: 0.22 }),
    );
    const lightMetalMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.zinc[100], metalness: 0.92, roughness: 0.18 }),
    );
    const emeraldMat = trackM(
      new THREE.MeshStandardMaterial({
        color: colors.emerald[500],
        emissive: colors.emerald[500],
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.32,
      }),
    );
    const skyMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.sky[500], metalness: 0.4, roughness: 0.35 }),
    );
    const amberMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.amber[500], metalness: 0.5, roughness: 0.32 }),
    );
    const roseMat = trackM(
      new THREE.MeshStandardMaterial({ color: colors.rose[500], metalness: 0.45, roughness: 0.35 }),
    );

    if (kind === "esp32") {
      const pcb = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.7, 0.14, 1.05)), darkMat);
      group.add(pcb);
      const shield = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.85, 0.2, 0.68)), metalMat);
      shield.position.set(0.18, 0.16, 0);
      group.add(shield);
      const usb = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.24, 0.14, 0.36)), lightMetalMat);
      usb.position.set(-0.82, 0.12, 0);
      group.add(usb);
      const led = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.1, 0.08, 0.1)), emeraldMat);
      led.position.set(-0.48, 0.11, 0.28);
      group.add(led);
      const pinGeo = trackG(new THREE.BoxGeometry(0.06, 0.16, 0.06));
      for (let i = -3; i <= 3; i++) {
        for (const z of [-0.46, 0.46]) {
          const pin = new THREE.Mesh(pinGeo, lightMetalMat);
          pin.position.set(i * 0.2, -0.11, z);
          group.add(pin);
        }
      }
      group.rotation.x = 0.28;
    } else if (kind === "limit-switch") {
      const body = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.3, 0.68, 0.52)), darkMat);
      group.add(body);
      const button = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.22, 0.2, 0.18)), roseMat);
      button.position.set(0.25, 0.42, 0);
      group.add(button);
      const lever = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.35, 0.07, 0.26)), metalMat);
      lever.position.set(0.1, 0.56, 0);
      lever.rotation.z = 0.18;
      group.add(lever);
      const holeGeo = trackG(new THREE.CylinderGeometry(0.09, 0.09, 0.56, 16));
      for (const x of [-0.4, 0.4]) {
        const hole = new THREE.Mesh(holeGeo, lightMetalMat);
        hole.rotation.x = Math.PI / 2;
        hole.position.set(x, -0.12, 0);
        group.add(hole);
      }
      group.rotation.x = 0.22;
    } else if (kind === "sw420") {
      const pcb = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.55, 0.14, 0.85)), skyMat);
      group.add(pcb);
      const sensor = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.22, 0.22, 0.65, 20)),
        amberMat,
      );
      sensor.rotation.z = Math.PI / 2;
      sensor.position.set(0.32, 0.26, 0);
      group.add(sensor);
      const pot = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.42, 0.36, 0.42)), darkMat);
      pot.position.set(-0.34, 0.24, 0);
      group.add(pot);
      const screw = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16)),
        lightMetalMat,
      );
      screw.position.set(-0.34, 0.44, 0);
      group.add(screw);
      group.rotation.x = 0.28;
    } else if (kind === "siren") {
      const housing = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.55, 0.5, 0.72, 24)),
        darkMat,
      );
      housing.rotation.z = Math.PI / 2;
      housing.position.x = -0.35;
      group.add(housing);
      const horn = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.78, 0.36, 0.75, 28, 1, true)),
        metalMat,
      );
      horn.rotation.z = -Math.PI / 2;
      horn.position.x = 0.32;
      group.add(horn);
      const core = new THREE.Mesh(
        trackG(new THREE.SphereGeometry(0.18, 16, 16)),
        emeraldMat,
      );
      core.position.x = 0.16;
      group.add(core);
      group.rotation.z = 0.12;
    } else if (kind === "battery") {
      const cell = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.52, 0.52, 1.65, 28)),
        emeraldMat,
      );
      cell.rotation.z = Math.PI / 2;
      group.add(cell);
      const capPos = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20)),
        lightMetalMat,
      );
      capPos.rotation.z = Math.PI / 2;
      capPos.position.x = 0.88;
      group.add(capPos);
      const band = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.535, 0.535, 0.24, 28)),
        darkMat,
      );
      band.rotation.z = Math.PI / 2;
      band.position.x = -0.7;
      group.add(band);
      group.rotation.z = 0.2;
    } else {
      for (let i = -1; i <= 1; i++) {
        const ring = new THREE.Mesh(
          trackG(new THREE.TorusGeometry(0.62 - Math.abs(i) * 0.06, 0.09, 16, 36)),
          i === 0 ? emeraldMat : metalMat,
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = i * 0.42;
        group.add(ring);
      }
      const core = new THREE.Mesh(
        trackG(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 16)),
        darkMat,
      );
      group.add(core);
    }

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      group.rotation.y = t * 0.55;
      group.position.y = Math.sin(t * 1.1) * 0.06;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
    };
  }, [kind]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="flex h-[76px] w-[76px] shrink-0 items-center justify-center"
    />
  );
}
