import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface Book3DCanvasProps {
  title: string;
  topic: string;
  accentLabel?: string;
  heightClass?: string;
}

const TOPIC_COLORS: Record<string, { cover: string; accent: string }> = {
  'Mental Health': { cover: '#153534', accent: '#D6B979' },
  Education: { cover: '#8F3922', accent: '#FAF7F1' },
  Community: { cover: '#1F2C2B', accent: '#D6B979' },
};

/** Render a crisp procedural book cover texture onto an offscreen canvas. */
function createCoverTexture(title: string, topic: string, accentLabel: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  const palette = TOPIC_COLORS[topic] || TOPIC_COLORS['Mental Health'];

  if (ctx) {
    // Rich gradient background for the book cover
    const grad = ctx.createLinearGradient(0, 0, 512, 680);
    grad.addColorStop(0, palette.cover);
    grad.addColorStop(1, '#0D2221');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 680);

    // Subtle spine crease highlight
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(0, 0, 26, 680);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(26, 0, 2, 680);

    // Decorative organic arc
    ctx.strokeStyle = 'rgba(214, 185, 121, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(410, 530, 175, 0, Math.PI * 2);
    ctx.stroke();

    // Top topic eyebrow
    ctx.fillStyle = palette.accent;
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(topic.toUpperCase(), 58, 86);

    // Accent bar
    ctx.fillStyle = '#B54E33';
    ctx.fillRect(58, 120, 64, 5);

    // Wrapped serif title
    ctx.fillStyle = '#FAF7F1';
    ctx.font = 'bold 46px Georgia, serif';
    const words = title.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const test = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(test).width > 395) {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) lines.push(currentLine);

    lines.slice(0, 5).forEach((line, idx) => {
      ctx.fillText(line, 58, 200 + idx * 58);
    });

    // Bottom footer imprint
    ctx.fillStyle = 'rgba(250, 247, 241, 0.78)';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('RETROVITAL UK', 58, 616);

    ctx.fillStyle = '#D6B979';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText(accentLabel, 340, 616);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function Book3DCanvas({
  title,
  topic,
  accentLabel = '£1.99 DIGITAL',
  heightClass = 'h-72 sm:h-80',
}: Book3DCanvasProps) {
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 5.2);

    // Warm editorial studio lighting
    const ambientLight = new THREE.AmbientLight(0xfaf7f1, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.5);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd6b979, 0.8);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // Assemble the 3D Book Group (front/back boards + paper block + spine + ribbon)
    const bookGroup = new THREE.Group();
    const coverTexture = createCoverTexture(title, topic, accentLabel);
    const palette = TOPIC_COLORS[topic] || TOPIC_COLORS['Mental Health'];

    const boardMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.cover),
      roughness: 0.45,
      metalness: 0.1,
    });
    const frontFaceMaterial = new THREE.MeshStandardMaterial({
      map: coverTexture,
      roughness: 0.38,
      metalness: 0.08,
    });
    const paperMaterial = new THREE.MeshStandardMaterial({
      color: 0xfaf7f1,
      roughness: 0.85,
      metalness: 0.0,
    });
    const spineMaterial = new THREE.MeshStandardMaterial({
      color: 0xd6b979,
      roughness: 0.35,
      metalness: 0.35,
    });
    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: 0xb54e33,
      roughness: 0.55,
    });

    // Front cover board (with dynamic cover texture on +Z face)
    const frontGeo = new THREE.BoxGeometry(1.78, 2.38, 0.05);
    const frontMaterials = [
      boardMaterial,
      boardMaterial,
      boardMaterial,
      boardMaterial,
      frontFaceMaterial,
      boardMaterial,
    ];
    const frontCover = new THREE.Mesh(frontGeo, frontMaterials);
    frontCover.position.z = 0.14;
    bookGroup.add(frontCover);

    // Back cover board
    const backGeo = new THREE.BoxGeometry(1.78, 2.38, 0.05);
    const backCover = new THREE.Mesh(backGeo, boardMaterial);
    backCover.position.z = -0.14;
    bookGroup.add(backCover);

    // Stacked ivory pages
    const pagesGeo = new THREE.BoxGeometry(1.7, 2.28, 0.24);
    const pagesMesh = new THREE.Mesh(pagesGeo, paperMaterial);
    pagesMesh.position.x = 0.02;
    bookGroup.add(pagesMesh);

    // Rounded spine strip
    const spineGeo = new THREE.BoxGeometry(0.08, 2.38, 0.33);
    const spineMesh = new THREE.Mesh(spineGeo, spineMaterial);
    spineMesh.position.x = -0.89;
    bookGroup.add(spineMesh);

    // Terracotta bookmark ribbon peeking at bottom
    const ribbonGeo = new THREE.BoxGeometry(0.11, 0.36, 0.02);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMaterial);
    ribbonMesh.position.set(0.28, -1.24, 0.02);
    bookGroup.add(ribbonMesh);

    bookGroup.rotation.set(0.08, -0.35, 0.02);
    scene.add(bookGroup);

    // Subtle orbiting knowledge spheres
    const orbs: THREE.Mesh[] = [];
    const orbGeo = new THREE.SphereGeometry(0.06, 16, 16);
    const orbColors = [0xd6b979, 0xb54e33, 0xe9efea];
    orbColors.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.3,
        metalness: 0.2,
      });
      const orb = new THREE.Mesh(orbGeo, mat);
      const angle = (idx / orbColors.length) * Math.PI * 2;
      orb.position.set(Math.cos(angle) * 1.55, (idx - 1) * 0.45, Math.sin(angle) * 0.7);
      scene.add(orb);
      orbs.push(orb);
    });

    // Pointer interaction for smooth drag rotation
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.35;
    let targetRotX = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.01;
      targetRotX = Math.max(-0.45, Math.min(0.45, targetRotX + dy * 0.008));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop
    let frameId = 0;
    let elapsed = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      elapsed += 0.016;

      if (!prefersReduced && !isDragging) {
        targetRotY += 0.003;
        bookGroup.position.y = Math.sin(elapsed * 1.5) * 0.06;
      }

      bookGroup.rotation.y += (targetRotY - bookGroup.rotation.y) * 0.08;
      bookGroup.rotation.x += (targetRotX - bookGroup.rotation.x) * 0.08;

      if (!prefersReduced) {
        orbs.forEach((orb, idx) => {
          const angle = elapsed * 0.45 + idx * 2.1;
          orb.position.x = Math.cos(angle) * 1.55;
          orb.position.z = Math.sin(angle) * 0.75;
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      frontGeo.dispose();
      backGeo.dispose();
      pagesGeo.dispose();
      spineGeo.dispose();
      ribbonGeo.dispose();
      orbGeo.dispose();
      coverTexture.dispose();
      boardMaterial.dispose();
      frontFaceMaterial.dispose();
      paperMaterial.dispose();
      spineMaterial.dispose();
      ribbonMaterial.dispose();
      orbs.forEach((o) => (o.material as THREE.Material).dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [title, topic, accentLabel]);

  if (webglFailed) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      className={`w-full ${heightClass} select-none touch-pan-y`}
      aria-label={`Interactive 3D preview of ${title}`}
    />
  );
}
