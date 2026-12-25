"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { SCROLL_KEYFRAMES, type ProjectAccentId } from "@/data/portfolio";

/**
 * Scroll-timeline keyframes for OrbitalCoreRig (normalized document progress 0..1):
 *   0.00 - 0.14  Hero Docking     Core docked behind/beside right portrait frame; pointer parallax active
 *   0.14 - 0.32  Dock-to-Launch   Core undocks to center, scales forward so camera glides through its gimbals;
 *                                 2600-particle tunnel (1100 mobile) & connecting lines open smoothly
 *   0.32 - 1.00  Tunnel Flight    Camera scrubs z: 30 -> -140 with mouse parallax and subtle roll (rotation.z),
 *                                 passing wireframe landmarks at z = -22, -58, -92, -124
 */

const PROJECT_TINTS: Record<
  ProjectAccentId,
  { primary: THREE.Color; secondary: THREE.Color; rim: THREE.Color }
> = {
  default: {
    primary: new THREE.Color("#5ee7ff"),
    secondary: new THREE.Color("#8f7dff"),
    rim: new THREE.Color("#5ee7ff"),
  },
  zeriq: {
    primary: new THREE.Color("#5ee7ff"),
    secondary: new THREE.Color("#33ffd4"),
    rim: new THREE.Color("#7df2ff"),
  },
  tony: {
    primary: new THREE.Color("#a88eff"),
    secondary: new THREE.Color("#5ee7ff"),
    rim: new THREE.Color("#c0abff"),
  },
  nexora: {
    primary: new THREE.Color("#a58bff"),
    secondary: new THREE.Color("#4f8bff"),
    rim: new THREE.Color("#8c7bff"),
  },
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.58)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface OrbitalCoreRigProps {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
  activeProject: ProjectAccentId;
  motionOff: boolean;
  isSmall: boolean;
}

export function OrbitalCoreRig({
  progressRef,
  pointerRef,
  activeProject,
  motionOff,
  isSmall,
}: OrbitalCoreRigProps) {
  const { camera, size } = useThree();

  // Core group & sub-component refs
  const coreGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const icoSolidRef = useRef<THREE.Mesh>(null);
  const icoWireRef = useRef<THREE.Mesh>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const orbitNodesRef = useRef<THREE.Group>(null);

  // Tunnel refs
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const landmarkRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Animated material refs for rim tint lerping
  const outerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const midRingMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const innerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const icoSolidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const icoWireMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const nucleusMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const linesMatRef = useRef<THREE.LineBasicMaterial>(null);
  const lightPrimaryRef = useRef<THREE.PointLight>(null);
  const lightSecondaryRef = useRef<THREE.PointLight>(null);

  const timeRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const coreHoveredRef = useRef(0);
  const hasSnappedRef = useRef(false);

  // Build deterministic particle tunnel & connecting network lines
  const { spriteTex, pointsGeo, linesGeo, orbitNodeData } = useMemo(() => {
    const N = isSmall ? 1100 : 2600;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const c1 = new THREE.Color("#5ee7ff");
    const c2 = new THREE.Color("#8f7dff");
    const tmp = new THREE.Color();

    // Deterministic seeded PRNG for stable SSR-safe layout
    let seed = 20270619;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < N; i++) {
      const r = 6 + Math.pow(rand(), 0.6) * 46;
      const a = rand() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r * 0.72;
      pos[i * 3 + 2] = 24 - rand() * 184;
      tmp.copy(c1).lerp(c2, rand());
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }

    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pg.setAttribute("color", new THREE.BufferAttribute(col, 3));

    const seg: number[] = [];
    const limit = isSmall ? 320 : 700;
    for (let s = 0; s < limit; s++) {
      let links = 0;
      for (let j = 0; j < N && links < 2; j += 3) {
        if (j === s) continue;
        const dx = pos[s * 3] - pos[j * 3];
        const dy = pos[s * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[s * 3 + 2] - pos[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < 121) {
          seg.push(
            pos[s * 3],
            pos[s * 3 + 1],
            pos[s * 3 + 2],
            pos[j * 3],
            pos[j * 3 + 1],
            pos[j * 3 + 2]
          );
          links++;
        }
      }
    }

    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(seg), 3));

    const nodes = Array.from({ length: 6 }, (_, i) => ({
      radius: i % 2 === 0 ? 3.2 : 2.55,
      speed: 0.45 + i * 0.11,
      phase: (i / 6) * Math.PI * 2,
      tiltX: i % 2 === 0 ? 0.55 : -0.85,
      tiltZ: i % 2 === 0 ? 0.25 : 0.72,
      cyan: i % 2 === 0,
      size: i % 3 === 0 ? 0.12 : 0.085,
    }));

    return {
      spriteTex: createParticleSpriteTexture(),
      pointsGeo: pg,
      linesGeo: lg,
      orbitNodeData: nodes,
    };
  }, [isSmall]);

  // Dispose GPU assets cleanly
  useEffect(() => {
    return () => {
      spriteTex.dispose();
      pointsGeo.dispose();
      linesGeo.dispose();
    };
  }, [spriteTex, pointsGeo, linesGeo]);

  // Landmark geometry data matching the exact tunnel rig spec
  const k = isSmall ? 0.5 : 1;

  // Apply one frame of camera + orbital core + landmarks given progress `p`
  const applyRigState = (p: number, t: number, ease: number, mx: number, my: number) => {
    const launchMix = smoothstep(SCROLL_KEYFRAMES.dockEnd, SCROLL_KEYFRAMES.launchEnd, p);
    const tunnelMix = smoothstep(SCROLL_KEYFRAMES.launchStart, SCROLL_KEYFRAMES.launchEnd, p);
    const flightMix = smoothstep(SCROLL_KEYFRAMES.tunnelStart, SCROLL_KEYFRAMES.tunnelEnd, p);

    // Camera scrubbed along z: 30 -> -140 (gentle start during dock/launch, full flight during 0.32..1.00)
    const camProgress = launchMix * 0.08 + flightMix * 0.92;
    const targetZ =
      SCROLL_KEYFRAMES.cameraZStart +
      camProgress * (SCROLL_KEYFRAMES.cameraZEnd - SCROLL_KEYFRAMES.cameraZStart);
    const targetX = mx * (isSmall ? 2.2 : 4.2);
    const targetY = -my * (isSmall ? 1.8 : 3.2);

    camera.position.z += (targetZ - camera.position.z) * ease;
    camera.position.x += (targetX - camera.position.x) * ease * 0.7;
    camera.position.y += (targetY - camera.position.y) * ease * 0.7;
    camera.rotation.z = p * SCROLL_KEYFRAMES.maxRoll;

    // Hero-anchored Orbital Core docking & launch transform
    const core = coreGroupRef.current;
    if (core) {
      const aspect = size.width / Math.max(1, size.height);
      const isMobileStack = aspect < 0.88;
      // Dock position: framed cleanly behind/beside right portrait on desktop, upper portrait zone on mobile
      const dockX = isMobileStack ? 0 : Math.min(11.8, aspect * 6.5);
      const dockY = isMobileStack ? 6.6 : 0.25;
      const dockZ = isMobileStack ? 10 : 12.2;
      const dockScale = isMobileStack ? 0.56 : Math.min(1.0, Math.max(0.78, aspect * 0.54));

      // As user scrolls 0.14 -> 0.32, core glides to center and enlarges as camera flies through its gimbals
      const launchTargetX = 0;
      const launchTargetY = 0;
      const launchTargetZ = 19.5;
      const launchScale = 2.45 + Math.max(0, p - 0.25) * 1.4;

      const hoverBoost = 1 + coreHoveredRef.current * 0.06;
      const desiredX = THREE.MathUtils.lerp(dockX, launchTargetX, launchMix) + mx * (1.1 - launchMix * 0.7);
      const desiredY = THREE.MathUtils.lerp(dockY, launchTargetY, launchMix) - my * (0.85 - launchMix * 0.55);
      const desiredZ = THREE.MathUtils.lerp(dockZ, launchTargetZ, launchMix);
      const desiredScale = THREE.MathUtils.lerp(dockScale, launchScale, launchMix) * hoverBoost;

      core.position.x += (desiredX - core.position.x) * ease;
      core.position.y += (desiredY - core.position.y) * ease;
      core.position.z += (desiredZ - core.position.z) * ease;
      core.scale.setScalar(core.scale.x + (desiredScale - core.scale.x) * ease);

      // Subtle tilt tracking pointer in hero
      core.rotation.y += ((mx * 0.55 + t * 0.08) - core.rotation.y) * Math.min(1, ease * 1.4);
      core.rotation.x += ((my * 0.38 + Math.sin(t * 0.5) * 0.08) - core.rotation.x) * Math.min(1, ease * 1.4);

      // Refined opacity so hero copy stays crisp; swells briefly on launch then fades once passed (~0.28 -> 0.44)
      const coreFade = 1 - smoothstep(0.28, 0.44, p);
      const dockCalm = THREE.MathUtils.lerp(0.68, 1.0, launchMix);
      if (outerRingMatRef.current) outerRingMatRef.current.opacity = 0.46 * coreFade * dockCalm;
      if (midRingMatRef.current) midRingMatRef.current.opacity = 0.32 * coreFade * dockCalm;
      if (innerRingMatRef.current) innerRingMatRef.current.opacity = 0.42 * coreFade * dockCalm;
      if (icoSolidMatRef.current) icoSolidMatRef.current.opacity = 0.24 * coreFade * dockCalm;
      if (icoWireMatRef.current) icoWireMatRef.current.opacity = 0.48 * coreFade * dockCalm;
      if (nucleusMatRef.current) nucleusMatRef.current.opacity = 0.62 * coreFade * dockCalm;
      core.visible = coreFade > 0.01;
    }

    // Gimbal ring counter-rotations
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = Math.PI * 0.36 + t * 0.22;
      outerRingRef.current.rotation.y = t * 0.14;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x = -Math.PI * 0.28 - t * 0.28;
      midRingRef.current.rotation.z = t * 0.19;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.42;
      innerRingRef.current.rotation.z = Math.PI * 0.22 + t * 0.18;
    }
    if (icoSolidRef.current && icoWireRef.current) {
      icoSolidRef.current.rotation.x = t * 0.24;
      icoSolidRef.current.rotation.y = t * 0.36;
      icoWireRef.current.rotation.x = -t * 0.18;
      icoWireRef.current.rotation.y = t * 0.28;
    }
    if (nucleusRef.current) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.09;
      nucleusRef.current.scale.setScalar(pulse);
      nucleusRef.current.rotation.y = -t * 0.7;
      nucleusRef.current.rotation.x = t * 0.45;
    }
    if (orbitNodesRef.current) {
      orbitNodesRef.current.children.forEach((child, idx) => {
        const d = orbitNodeData[idx];
        const a = t * d.speed + d.phase;
        const x = Math.cos(a) * d.radius;
        const z = Math.sin(a) * d.radius;
        child.position.set(
          x,
          Math.sin(a) * d.radius * Math.sin(d.tiltX),
          z * Math.cos(d.tiltX)
        );
      });
    }

    // Tunnel particle field opens from subtle backdrop at hero docking to full depth on launch
    if (pointsRef.current) {
      pointsRef.current.rotation.z = t * 0.045;
    }
    if (pointsMatRef.current) {
      pointsMatRef.current.opacity = THREE.MathUtils.lerp(0.46, 0.96, tunnelMix);
    }
    if (linesMatRef.current) {
      linesMatRef.current.opacity = THREE.MathUtils.lerp(0.05, 0.16, tunnelMix);
    }

    // Wireframe landmarks fade in smoothly during launch (0.14 -> 0.32) so hero copy stays clean
    const landmarkBaseOps = [0.55, 0.6, 0.55, 0.45];
    landmarkRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.rotation.x = t * (0.14 + idx * 0.035);
      mesh.rotation.y = t * (0.21 - idx * 0.025);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = landmarkBaseOps[idx] * tunnelMix;
      }
      mesh.visible = tunnelMix > 0.02;
    });
  };

  // Snap to current state immediately when paused/reduced motion changes
  useEffect(() => {
    if (motionOff) {
      applyRigState(progressRef.current, timeRef.current, 1, 0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionOff]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetTint = PROJECT_TINTS[activeProject] || PROJECT_TINTS.default;

    // Smoothly lerp core & rim tint on project hover/focus
    const tintEase = motionOff ? 1 : 1 - Math.exp(-delta * 4.5);
    if (outerRingMatRef.current) outerRingMatRef.current.color.lerp(targetTint.primary, tintEase);
    if (midRingMatRef.current) {
      midRingMatRef.current.color.lerp(targetTint.secondary, tintEase);
      midRingMatRef.current.emissive.lerp(targetTint.secondary, tintEase);
    }
    if (innerRingMatRef.current) innerRingMatRef.current.color.lerp(targetTint.rim, tintEase);
    if (icoSolidMatRef.current) {
      icoSolidMatRef.current.color.lerp(targetTint.primary, tintEase);
      icoSolidMatRef.current.emissive.lerp(targetTint.secondary, tintEase);
    }
    if (icoWireMatRef.current) icoWireMatRef.current.color.lerp(targetTint.primary, tintEase);
    if (nucleusMatRef.current) nucleusMatRef.current.color.lerp(targetTint.rim, tintEase);
    if (linesMatRef.current) linesMatRef.current.color.lerp(targetTint.primary, tintEase);
    if (lightPrimaryRef.current) lightPrimaryRef.current.color.lerp(targetTint.primary, tintEase);
    if (lightSecondaryRef.current) lightSecondaryRef.current.color.lerp(targetTint.secondary, tintEase);

    // Subtle pointer proximity reactivity near the right-side hero orbital core
    const ptr = pointerRef.current;
    const hoverTarget =
      ptr.inside && progressRef.current < 0.18 && ptr.x > 0.05 && Math.abs(ptr.y) < 0.42 ? 1 : 0;
    coreHoveredRef.current += (hoverTarget - coreHoveredRef.current) * Math.min(1, delta * 5);

    if (motionOff) {
      applyRigState(progressRef.current, timeRef.current, 1, 0, 0);
      hasSnappedRef.current = true;
      return;
    }

    if (!hasSnappedRef.current) {
      hasSnappedRef.current = true;
      smoothedProgressRef.current = progressRef.current;
      applyRigState(progressRef.current, timeRef.current, 1, ptr.x, ptr.y);
      return;
    }

    timeRef.current += delta * (0.95 + coreHoveredRef.current * 0.45);
    smoothedProgressRef.current += (progressRef.current - smoothedProgressRef.current) * 0.09;
    applyRigState(
      smoothedProgressRef.current,
      timeRef.current,
      0.085,
      ptr.x,
      ptr.y
    );
  });

  return (
    <>
      <ambientLight intensity={0.42} color="#8fa8ff" />
      <pointLight
        ref={lightPrimaryRef}
        position={[12, 8, 22]}
        intensity={2.4}
        distance={60}
        color="#5ee7ff"
      />
      <pointLight
        ref={lightSecondaryRef}
        position={[-10, -6, 16]}
        intensity={2.0}
        distance={60}
        color="#8f7dff"
      />

      {/* Hero-Anchored 3D Orbital Core */}
      <group ref={coreGroupRef} position={[10.2, 0.25, 12.2]}>
        {/* Outer cyan wireframe gimbal */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[3.25, 0.032, 16, 96]} />
          <meshBasicMaterial
            ref={outerRingMatRef}
            color="#5ee7ff"
            wireframe
            transparent
            opacity={0.62}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Mid violet glass gimbal ring */}
        <mesh ref={midRingRef}>
          <torusGeometry args={[2.52, 0.12, 24, 96]} />
          <meshPhysicalMaterial
            ref={midRingMatRef}
            color="#8f7dff"
            emissive="#8f7dff"
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.4}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>

        {/* Inner tilted precision ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.92, 0.022, 12, 80]} />
          <meshBasicMaterial
            ref={innerRingMatRef}
            color="#5ee7ff"
            transparent
            opacity={0.55}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Inner refractive icosahedron */}
        <mesh ref={icoSolidRef}>
          <icosahedronGeometry args={[1.22, 1]} />
          <meshPhysicalMaterial
            ref={icoSolidMatRef}
            color="#5ee7ff"
            emissive="#8f7dff"
            emissiveIntensity={0.35}
            roughness={0.12}
            metalness={0.25}
            flatShading
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>

        {/* Wireframe lattice envelope */}
        <mesh ref={icoWireRef}>
          <icosahedronGeometry args={[1.42, 1]} />
          <meshBasicMaterial
            ref={icoWireMatRef}
            color="#5ee7ff"
            wireframe
            transparent
            opacity={0.72}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Pulsing luminous nucleus */}
        <mesh ref={nucleusRef}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshBasicMaterial
            ref={nucleusMatRef}
            color="#a9f4ff"
            transparent
            opacity={0.88}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Subtle orbiting nodes */}
        <group ref={orbitNodesRef}>
          {orbitNodeData.map((node, i) => (
            <mesh key={i}>
              <sphereGeometry args={[node.size, 10, 10]} />
              <meshBasicMaterial
                color={node.cyan ? "#5ee7ff" : "#a58bff"}
                transparent
                opacity={0.92}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Additive Particle Network Tunnel */}
      <points ref={pointsRef} geometry={pointsGeo}>
        <pointsMaterial
          ref={pointsMatRef}
          size={1.0}
          map={spriteTex}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.5}
          sizeAttenuation
        />
      </points>

      {/* Connecting Network Lines */}
      <lineSegments ref={linesRef} geometry={linesGeo}>
        <lineBasicMaterial
          ref={linesMatRef}
          color="#5ee7ff"
          transparent
          opacity={0.08}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Wireframe Landmarks along the tunnel flight path */}
      <mesh
        ref={(el) => {
          landmarkRefs.current[0] = el;
        }}
        position={[10 * k, 2, -22]}
      >
        <icosahedronGeometry args={[4, 1]} />
        <meshBasicMaterial
          color="#5ee7ff"
          wireframe
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh
        ref={(el) => {
          landmarkRefs.current[1] = el;
        }}
        position={[-11 * k, -1, -58]}
      >
        <torusGeometry args={[5, 0.35, 10, 64]} />
        <meshBasicMaterial
          color="#8f7dff"
          wireframe
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh
        ref={(el) => {
          landmarkRefs.current[2] = el;
        }}
        position={[10 * k, -2, -92]}
      >
        <octahedronGeometry args={[4.5, 1]} />
        <meshBasicMaterial
          color="#5ee7ff"
          wireframe
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh
        ref={(el) => {
          landmarkRefs.current[3] = el;
        }}
        position={[-4 * k, 0, -124]}
      >
        <icosahedronGeometry args={[6, 2]} />
        <meshBasicMaterial
          color="#8f7dff"
          wireframe
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}
