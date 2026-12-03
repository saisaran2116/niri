"use client";

import { useEffect, useRef, useState } from "react";

export function CricketBall() {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!host.current) return;
    const element = host.current;
    let disposed = false;
    let cleanUp = () => {};

    async function open() {
      const THREE = await import("three");
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);
      element.appendChild(renderer.domElement);
      renderer.domElement.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab";
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
      camera.position.z = 4.0;
      scene.add(new THREE.HemisphereLight(0xfff5e6, 0x4e1822, 2.5));
      const key = new THREE.DirectionalLight(0xfff5eb, 2.8);
      key.position.set(-3, 4, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffebd8, 0.85);
      rim.position.set(3, 1, -2);
      scene.add(rim);
      const ball = new THREE.Group();
      ball.rotation.set(0, 0, -0.65);
      ball.rotateY(1.32);
      scene.add(ball);

      const leather = new THREE.MeshPhysicalMaterial({
        color: 0xa52c32, roughness: 0.56, clearcoat: 0.22, clearcoatRoughness: 0.38,
      });
      const loader = new THREE.TextureLoader();
      const applyTexture = (texture: import("three").Texture) => {
        if (disposed) return;
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 1);
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        leather.needsUpdate = true;
        renderer.render(scene, camera);
      };
      const dye = loader.load("/media/ball-leather.webp", (texture) => {
        if (disposed) return;
        texture.colorSpace = THREE.SRGBColorSpace;
        leather.color.set(0xffffff);
        leather.map = texture;
        applyTexture(texture);
      });
      const grain = loader.load("/media/ball-grain.webp", (texture) => {
        if (disposed) return;
        leather.bumpMap = texture;
        leather.bumpScale = 0.016;
        leather.roughnessMap = texture;
        applyTexture(texture);
      });
      // Revolve a pair of folded leather lips. Their narrow central groove
      // and sloping shoulders stay visible when the seam turns edge-on.
      const shoulderHeight = (offset: number) =>
        0.021 * Math.exp(-Math.pow((Math.abs(offset) - 0.012) / 0.047, 2));
      const latitudes = Array.from({ length: 65 }, (_, i) => Math.sin((i / 64 - 0.5) * Math.PI));
      const seamLatitudes = Array.from({ length: 65 }, (_, i) => (i - 32) / 200);
      const offsets = [...new Set([...latitudes, ...seamLatitudes])].sort((a, b) => a - b);
      const profile = offsets.map((z) => {
        const groove = 0.010 * Math.exp(-Math.pow(z / 0.007, 2));
        return new THREE.Vector2(Math.sqrt(1 - z * z) + shoulderHeight(z) - groove, z);
      });
      const ridge = new THREE.Mesh(new THREE.LatheGeometry(profile, 144), leather);
      ridge.rotation.x = Math.PI / 2;
      ball.add(ridge);

      const thread = new THREE.MeshStandardMaterial({ color: 0xe6cfab, roughness: 0.9 });
      const rows = [-0.081, -0.054, -0.027, 0.027, 0.054, 0.081];
      const stitchCount = 68;
      const transform = new THREE.Object3D();
      // Two twisted plies follow each stitch over the leather and back under it.
      for (const phase of [0, Math.PI]) {
        const points = Array.from({ length: 25 }, (_, index) => {
          const t = index / 24;
          const twist = t * Math.PI * 5 + phase;
          return new THREE.Vector3(
            -0.009 + 0.019 * Math.sin(Math.PI * t) + 0.0026 * Math.cos(twist),
            (t - 0.5) * 0.067,
            (t - 0.5) * 0.015 + 0.0026 * Math.sin(twist),
          );
        });
        const cord = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, 0.0042, 5, false);
        const stitches = new THREE.InstancedMesh(cord, thread, rows.length * stitchCount);
        rows.forEach((offset, row) => {
          for (let i = 0; i < stitchCount; i++) {
            const angle = (i + (row % 2) * 0.35) / stitchCount * Math.PI * 2;
            const radius = Math.sqrt(1 - offset * offset) + shoulderHeight(offset);
            transform.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, offset);
            transform.rotation.set(0, 0, angle);
            if (offset < 0) transform.rotateX(-0.36);
            transform.updateMatrix();
            stitches.setMatrixAt(row * stitchCount + i, transform.matrix);
          }
        });
        ball.add(stitches);
      }
      const render = () => renderer.render(scene, camera);
      const resize = new ResizeObserver(() => {
        renderer.setSize(element.clientWidth, element.clientHeight, false);
        camera.aspect = element.clientWidth / element.clientHeight;
        camera.updateProjectionMatrix();
        render();
      });
      resize.observe(element);
      const canvas = renderer.domElement;
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "group");
      canvas.setAttribute("aria-label", "Interactive cricket ball");
      canvas.setAttribute("aria-describedby", "ball-controls");

      // Project pointer positions onto a virtual sphere around the ball.
      function trackballPoint(event: PointerEvent) {
        const bounds = canvas.getBoundingClientRect();
        const radius = bounds.height * 0.41;
        const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
        const y = (bounds.top + bounds.height / 2 - event.clientY) / radius;
        return new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x*x - y*y))).normalize();
      }
      let previous: import("three").Vector3 | null = null;
      const rotation = new THREE.Quaternion();
      const down = (event: PointerEvent) => {
        if (!event.isPrimary || event.button !== 0) return;
        previous = trackballPoint(event);
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = "grabbing";
      };
      const move = (event: PointerEvent) => {
        if (!previous || !canvas.hasPointerCapture(event.pointerId)) return;
        const next = trackballPoint(event);
        ball.quaternion.premultiply(rotation.setFromUnitVectors(previous, next));
        previous = next;
        render();
      };
      const up = (event: PointerEvent) => {
        if (!event.isPrimary) return;
        previous = null;
        canvas.style.cursor = "grab";
      };
      const keydown = (event: KeyboardEvent) => {
        const steps: Record<string, [number, number]> = {
          ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        };
        const step = steps[event.key];
        if (!step) return;
        event.preventDefault();
        ball.rotateOnWorldAxis(new THREE.Vector3(...step, 0), Math.PI / 12);
        render();
      };
      canvas.addEventListener("keydown", keydown);
      canvas.addEventListener("lostpointercapture", up);
      renderer.domElement.addEventListener("pointerdown", down);
      renderer.domElement.addEventListener("pointermove", move);
      renderer.domElement.addEventListener("pointerup", up);
      renderer.domElement.addEventListener("pointercancel", up);
      cleanUp = () => {
        resize.disconnect();
        renderer.domElement.removeEventListener("pointerdown", down);
        renderer.domElement.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("pointerup", up);
        renderer.domElement.removeEventListener("pointercancel", up);
        scene.traverse((object) => {
          if (object instanceof THREE.InstancedMesh) object.dispose();
          if (object instanceof THREE.Mesh) object.geometry.dispose();
        });
        leather.dispose(); thread.dispose(); dye.dispose(); grain.dispose();
        renderer.dispose(); renderer.domElement.remove();
        canvas.removeEventListener("keydown", keydown);
        canvas.removeEventListener("lostpointercapture", up);
      };
      setStatus("ready");
    }
    open().catch(() => { if (!disposed) setStatus("error"); });
    return () => { disposed = true; cleanUp(); };
  }, []);

  return <section aria-labelledby="ball-title" className="border-y border-base-300 bg-base-200">
    <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 py-9 sm:px-8 md:grid-cols-2">
      <div className="max-w-md">
        <h2 id="ball-title" className="font-display text-4xl sm:text-5xl">The ball, up close.</h2>
        <p className="mt-4 leading-relaxed text-base-content/80">Turn the cricket ball to explore its raised seam and rows of stitches.</p>
        <p id="ball-controls" className="mt-3 text-sm text-base-content/70">Drag in any direction to turn the ball, or use the arrow keys.</p>
      </div>
      <div ref={host} className="relative mx-auto h-72 w-72 max-w-full sm:h-80 sm:w-80" role="group" aria-label="Cricket ball viewer">
        {status !== "ready" && <p role="status" className="absolute inset-0 grid place-items-center text-center text-sm">
          {status === "error" ? "3D is unavailable in this browser." : "Loading cricket ball…"}
        </p>}
      </div>
    </div>
  </section>;
}
