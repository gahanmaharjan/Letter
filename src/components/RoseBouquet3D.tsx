import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createRoseBouquet} from '../three/createRoseBouquet';

interface RoseBouquet3DProps {
  /** Compact inline stage vs expanded pop-out view */
  variant?: 'inline' | 'expanded';
  /** Extra height class */
  className?: string;
}

export function RoseBouquet3D({
  variant = 'expanded',
  className = '',
}: RoseBouquet3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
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
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.74;
    pmremGenerator.dispose();

    // Lush 3/4 slightly elevated hero angle showcasing the 7-rose boutique bouquet
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.2, 2.25, 5.05);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.08, 0);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 3.6;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.62;
    controls.update();

    // Balanced warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#c4d6f5', '#3d221c', 0.92);
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffecd2', 2.5);
    keyLight.position.set(3.8, 5.8, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 3.0;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Delicate blush-rose rim backlight illuminating outer curled petal edges
    const rimLight = new THREE.DirectionalLight('#f8b6c7', 1.4);
    rimLight.position.set(-3.4, 3.0, -4.0);
    scene.add(rimLight);

    // Cool subtle fill on shadow side
    const fillLight = new THREE.DirectionalLight('#9cb9e8', 0.78);
    fillLight.position.set(-3.8, 1.4, 2.8);
    scene.add(fillLight);

    // Warm heart light catching the inner crimson swirls and satin gold ribbon
    const innerGlow = new THREE.PointLight('#ffe4be', 1.6, 8, 1.8);
    innerGlow.position.set(0.3, 1.9, 2.5);
    scene.add(innerGlow);

    const bouquet = createRoseBouquet();
    scene.add(bouquet.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let popProgress = prefersReduced || isSoftwareGl ? 1 : 0;

    // Gentle software-WebGL pacing helper
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const easeOutBack = (t: number) => {
      const c1 = 1.42;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!prefersReduced) {
        elapsed += dt;
        // Smooth elastic pop-out entrance as the bouquet springs toward her
        if (popProgress < 1) {
          popProgress = Math.min(1, popProgress + dt * 1.45);
          const eased = easeOutBack(popProgress);
          const scale = 0.45 + eased * 0.55;
          bouquet.root.scale.setScalar(scale);
          bouquet.root.position.y = (1 - Math.min(1, eased)) * -0.95;
          bouquet.root.rotation.y = (1 - Math.min(1, eased)) * -0.55;
        } else {
          bouquet.root.scale.setScalar(1);
          bouquet.root.position.y = Math.sin(elapsed * 0.95) * 0.05;
          bouquet.root.rotation.z = Math.sin(elapsed * 0.62) * 0.015;
        }

        // Tumbling ambient 3D rose petals
        for (let i = 0; i < bouquet.driftingPetals.length; i += 1) {
          const p = bouquet.driftingPetals[i];
          p.y -= p.speedY * dt;
          if (p.y < -2.1) {
            p.y = 2.3;
          }
          p.mesh.position.x =
            p.baseX + Math.sin(elapsed * p.swaySpeed + p.phase) * p.swayAmp;
          p.mesh.position.y = p.y;
          p.mesh.position.z =
            p.baseZ + Math.cos(elapsed * p.swaySpeed * 0.8 + p.phase) * p.swayAmp;
          p.mesh.rotation.x += p.rotSpeedX * dt;
          p.mesh.rotation.y += p.rotSpeedY * dt;
          p.mesh.rotation.z += p.rotSpeedZ * dt;
        }

        bouquet.dustPoints.rotation.y = elapsed * 0.06;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const nextW = Math.max(container.clientWidth, 240);
      const nextH = Math.max(container.clientHeight, 280);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      bouquet.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  if (webglError) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-[12px] border border-[#d4af63]/25 bg-[#091529] px-6 py-10 text-center ${className}`}
      >
        <p className="font-serif text-xl italic text-[#f2e8d6]">
          A bouquet of crimson, blush, and ivory roses for you.
        </p>
        <p className="mt-2 text-xs text-[#b8a98d]">
          3D view requires WebGL support in this browser.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full touch-none select-none ${
        variant === 'expanded' ? 'h-[66vh] min-h-[380px] max-h-[680px]' : 'h-[360px] sm:h-[420px]'
      } ${className}`}
    >
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D bouquet of roses. Drag to rotate, scroll or pinch to zoom."
      />
    </div>
  );
}
