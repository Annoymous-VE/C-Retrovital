import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreeLoaderCanvasProps {
  sizePx?: number;
}

/**
 * Compact 3D geometric loader built with Three.js:
 * an emerald faceted core surrounded by two counter-rotating brand rings.
 */
export function ThreeLoaderCanvas({ sizePx = 112 }: ThreeLoaderCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(sizePx, sizePx);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    // Balanced studio lights
    const ambient = new THREE.AmbientLight(0xf7f9f8, 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.6);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd6b979, 0.9);
    rimLight.position.set(-3, -2, -2);
    scene.add(rimLight);

    // Central faceted core
    const coreGeo = new THREE.IcosahedronGeometry(0.52, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x153534,
      roughness: 0.25,
      metalness: 0.35,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Subtle wireframe outline around core
    const wireGeo = new THREE.IcosahedronGeometry(0.54, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd6b979,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    // Inner gold ring
    const ring1Geo = new THREE.TorusGeometry(0.88, 0.036, 16, 64);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xd6b979,
      roughness: 0.28,
      metalness: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 3, 0.2, 0);
    scene.add(ring1);

    // Outer terracotta ring
    const ring2Geo = new THREE.TorusGeometry(1.12, 0.028, 16, 64);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xb54e33,
      roughness: 0.35,
      metalness: 0.3,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 4, 0.4, 0);
    scene.add(ring2);

    let frameId = 0;
    let t = 0;

    const renderFrame = () => {
      if (!prefersReduced) {
        t += 0.025;
        coreMesh.rotation.y += 0.02;
        coreMesh.rotation.x += 0.012;
        wireMesh.rotation.copy(coreMesh.rotation);
        coreMesh.position.y = Math.sin(t * 1.4) * 0.06;
        wireMesh.position.y = coreMesh.position.y;

        ring1.rotation.z += 0.024;
        ring1.rotation.x = Math.PI / 3 + Math.sin(t * 0.7) * 0.18;

        ring2.rotation.z -= 0.018;
        ring2.rotation.y = 0.4 + Math.cos(t * 0.6) * 0.22;
      }

      renderer.render(scene, camera);
      if (!prefersReduced) {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(frameId);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sizePx]);

  if (webglFailed) {
    return (
      <div
        className="h-12 w-12 animate-spin rounded-full border-[3px] border-[#153534]/15 border-t-[#153534] border-r-[#B54E33]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      style={{ width: sizePx, height: sizePx }}
      className="flex items-center justify-center"
      aria-hidden="true"
    />
  );
}
