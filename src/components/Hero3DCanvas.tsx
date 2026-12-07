import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Pre-allocated math helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(167, 139, 250, 0.7)');
    grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Hero3DCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050508, 0.06);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    // Procedural Studio Environment Map for metallic & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xc4b5fd, 0x090910, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5f3ff, 2.2);
    keyLight.position.set(6, 7, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 1.3);
    fillLight.position.set(-6, -2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x8b5cf6, 5, 22, 1.8);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // Composite Multi-Part Procedural Sculpture (7 distinct parts in a Group)
    const sculpture = new THREE.Group();
    const isDesktop = width >= 1024;
    sculpture.position.set(isDesktop ? 2.1 : 0, isDesktop ? 0.1 : -0.4, 0);
    scene.add(sculpture);

    // Part 1: Central Faceted Obsidian Titanium Core
    const coreGeo = new THREE.IcosahedronGeometry(1.22, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x121324,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    // Part 2: Inner Architectural Edge Lattice
    const latticeEdges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.28, 1), 1);
    const latticeMat = new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.55,
    });
    const latticeMesh = new THREE.LineSegments(latticeEdges, latticeMat);
    sculpture.add(latticeMesh);

    // Part 3: Inner Translucent Sapphire Shell
    const shellGeo = new THREE.OctahedronGeometry(1.62, 0);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.15,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 0.65,
      ior: 1.6,
      thickness: 0.8,
      wireframe: false,
      depthWrite: false,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    sculpture.add(shellMesh);

    // Part 4: Primary Brushed Cobalt Orbital Ring
    const ring1Geo = new THREE.TorusGeometry(2.15, 0.045, 20, 120);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.95,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 3.2, Math.PI / 6, 0);
    sculpture.add(ring1);

    // Part 5: Secondary Anodized Obsidian Gimbal Ring
    const ring2Geo = new THREE.TorusGeometry(2.48, 0.025, 16, 120);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.75,
      roughness: 0.45,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 4, Math.PI / 3, 0);
    sculpture.add(ring2);

    // Part 6: Electric Violet Telemetry Meridian Ring
    const ring3Geo = new THREE.TorusGeometry(2.78, 0.014, 12, 128);
    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x6d28d9,
      emissiveIntensity: 1.6,
      metalness: 0.5,
      roughness: 0.3,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.set(Math.PI / 2.2, -Math.PI / 5, 0);
    sculpture.add(ring3);

    // Part 7: 36 Instanced Orbiting Micro-Nodes
    const nodeCount = 36;
    const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.85,
      roughness: 0.2,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeData = new Float32Array(nodeCount * 3); // radius, speed, phase
    for (let i = 0; i < nodeCount; i++) {
      const radius = 2.0 + (i % 5) * 0.24;
      const speed = 0.25 + (i % 7) * 0.05;
      const phase = (i / nodeCount) * Math.PI * 2;
      nodeData[i * 3] = radius;
      nodeData[i * 3 + 1] = speed;
      nodeData[i * 3 + 2] = phase;

      _dummy.position.set(
        Math.cos(phase) * radius,
        Math.sin(phase * 2) * 0.6,
        Math.sin(phase) * radius,
      );
      _dummy.scale.setScalar(0.75 + (i % 3) * 0.3);
      _dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, _dummy.matrix);

      _color.setHex(i % 2 === 0 ? 0xa78bfa : 0x60a5fa);
      nodeInstances.setColorAt(i, _color);
    }
    nodeInstances.instanceMatrix.needsUpdate = true;
    if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
    nodeInstances.frustumCulled = false;
    sculpture.add(nodeInstances);

    // Ambient Deep-Space Architectural Particle Field
    const starCount = 160;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starTexture = createSoftParticleTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.09,
      map: starTexture,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };
    const onScroll = () => {
      scrollRef.current = window.scrollY;
    };
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const desktop = w >= 1024;
      sculpture.position.x = desktop ? 2.1 : 0;
      sculpture.position.y = desktop ? 0.1 : -0.4;
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(elapsed: number, delta: number) {
      coreMesh.rotation.y += delta * 0.24;
      coreMesh.rotation.x += delta * 0.12;
      latticeMesh.rotation.copy(coreMesh.rotation);
      shellMesh.rotation.y -= delta * 0.16;
      shellMesh.rotation.z += delta * 0.08;

      ring1.rotation.z += delta * 0.22;
      ring2.rotation.x -= delta * 0.18;
      ring3.rotation.y += delta * 0.14;

      for (let i = 0; i < nodeCount; i++) {
        const radius = nodeData[i * 3];
        const speed = nodeData[i * 3 + 1];
        const phase = nodeData[i * 3 + 2] + elapsed * speed;
        _dummy.position.set(
          Math.cos(phase) * radius,
          Math.sin(phase * 1.5 + i) * 0.72,
          Math.sin(phase) * radius,
        );
        _dummy.rotation.set(phase, phase * 0.5, 0);
        _dummy.scale.setScalar(0.75 + (i % 3) * 0.28);
        _dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      stars.rotation.y = elapsed * 0.025;

      const targetRotY = pointerRef.current.x * 0.28;
      const targetRotX = -pointerRef.current.y * 0.18;
      sculpture.rotation.y = THREE.MathUtils.damp(sculpture.rotation.y, targetRotY, 3.2, delta);
      sculpture.rotation.x = THREE.MathUtils.damp(sculpture.rotation.x, targetRotX, 3.2, delta);

      const scrollOffset = Math.min(scrollRef.current * 0.002, 1.4);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 - scrollOffset * 0.5, 4, delta);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      updateScene(elapsed, delta);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      coreGeo.dispose();
      coreMat.dispose();
      latticeEdges.dispose();
      latticeMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      starTexture.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      {contextLost ? (
        <div className="w-full h-full bg-obsidian-radial opacity-80" />
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
    </div>
  );
}
