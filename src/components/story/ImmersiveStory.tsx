"use client";

import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { motion, useScroll } from "motion/react";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { MotionValue } from "motion/react";

const FINISHES = [
  { name: "Pure white", color: "#f7f6f1" },
  { name: "Warm ivory", color: "#ded5c6" },
  { name: "Sage", color: "#aab19e" },
  { name: "Midnight", color: "#414653" },
  { name: "Dusty rose", color: "#c9a7a2" },
];

const smooth = (value: number, from: number, to: number) =>
  THREE.MathUtils.smoothstep(value, from, to);

function createFabricGeometry(width: number, length: number, columns = 48, rows = 56) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= rows; row += 1) {
    for (let column = 0; column <= columns; column += 1) {
      positions.push(0, 0, 0);
      uvs.push(column / columns, row / rows);
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return { geometry, width, length, columns, rows };
}

type FabricSurface = ReturnType<typeof createFabricGeometry>;

function shapeFabric(surface: FabricSurface, time: number, settled: number, lift: number, phase: number) {
  const attribute = surface.geometry.attributes.position as THREE.BufferAttribute;
  const { width, length, columns, rows } = surface;
  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const z = (v - 0.5) * length;
    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const x = (u - 0.5) * width;
      const sideOverhang = Math.max(0, Math.abs(x) - 1.78);
      const footOverhang = Math.max(0, z - 1.22);
      const headOverhang = Math.max(0, -z - 1.2);
      const edgeDrop = (sideOverhang * 0.82 + footOverhang * 0.76 + headOverhang * 0.32) * settled;
      const broadFold = Math.sin(x * 3.2 + z * 1.4 + phase) * 0.024 +
        Math.sin(z * 5.1 - x * 1.1 + phase * 0.7) * 0.016;
      const fineFold = Math.sin(x * 10.5 + z * 3.2 + phase * 1.4) * 0.008 +
        Math.cos(z * 12.5 - x * 2.1 + phase) * 0.006;
      const ripple = Math.sin((u * 2.4 + v * 1.8) * Math.PI * 2 + time * 5) * (1 - settled) * 0.065;
      const cornerGather = Math.pow(Math.max(0, Math.abs(x) / (width * 0.5)), 2) *
        Math.pow(Math.max(0, z / (length * 0.5)), 2) * 0.035;
      const y = lift - edgeDrop + (broadFold + fineFold + ripple + cornerGather) * (0.18 + settled * 0.82);
      attribute.setXYZ(row * (columns + 1) + column, x, y, z);
    }
  }
  attribute.needsUpdate = true;
  surface.geometry.computeVertexNormals();
  surface.geometry.computeBoundingSphere();
}

function FallingFabric({
  progress, finish, start, end, width, length, baseY, baseZ, isDuvet = false,
}: {
  progress: MotionValue<number>; finish: string; start: number; end: number;
  width: number; length: number; baseY: number; baseZ: number; isDuvet?: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const surface = useMemo(() => createFabricGeometry(width, length), [width, length]);
  const color = useMemo(() => new THREE.Color(finish), [finish]);

  useFrame(({ clock }) => {
    const p = progress.get();
    const fall = smooth(p, start, end);
    const settle = smooth(p, start + (end - start) * 0.48, end + 0.12);
    const elapsed = clock.elapsedTime;
    const distance = isDuvet ? 2.9 : 2.5;
    const float = (1 - fall) * Math.sin(elapsed * 1.65 + (isDuvet ? 1.1 : 0)) * 0.09;
    const lift = (1 - fall) * distance + float - (1 - settle) * 0.12;
    shapeFabric(surface, elapsed, settle, lift, isDuvet ? 1.4 : 0.2);
    if (mesh.current) {
      mesh.current.position.set(0, baseY, baseZ);
      mesh.current.rotation.x = isDuvet ? -0.025 * (1 - settle) : 0;
    }
    material.current?.color.copy(color);
  });

  return (
    <mesh ref={mesh} geometry={surface.geometry} castShadow receiveShadow>
      <meshStandardMaterial ref={material} color={finish} roughness={isDuvet ? 0.96 : 0.91} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Pillow({ position, rotation, finish }: {
  position: [number, number, number]; rotation: [number, number, number]; finish: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[1.02, 0.29, 0.72]} radius={0.13} smoothness={5} castShadow receiveShadow>
        <meshStandardMaterial color={finish} roughness={0.97} />
      </RoundedBox>
    </group>
  );
}

function Bed({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  const pillows = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const p = progress.get();
    const fall = smooth(p, 0.56, 0.72);
    const settle = smooth(p, 0.65, 0.78);
    if (pillows.current) {
      pillows.current.position.y = 0.12 + (1 - fall) * 2.1 +
        Math.sin(clock.elapsedTime * 3.2) * (1 - settle) * 0.035;
      pillows.current.rotation.x = (1 - settle) * -0.035;
    }
  });

  return (
    <group position={[0, -0.34, 0]}>
      <RoundedBox position={[0, 0.26, -1.34]} args={[4.08, 1.72, 0.24]} radius={0.13} smoothness={7} castShadow receiveShadow>
        <meshStandardMaterial color="#51483f" roughness={0.94} />
      </RoundedBox>
      {Array.from({ length: 9 }, (_, index) => {
        const x = (index - 4) * 0.43;
        return (
          <group key={index} position={[x, 0.26, -1.205]}>
            <RoundedBox args={[0.36, 1.48, 0.025]} radius={0.12} smoothness={5} castShadow>
              <meshStandardMaterial color={index % 2 ? "#5c5146" : "#62574b"} roughness={0.98} />
            </RoundedBox>
          </group>
        );
      })}
      <RoundedBox position={[0, -0.57, 0.02]} args={[3.96, 0.34, 2.82]} radius={0.055} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#3b2b20" roughness={0.48} />
      </RoundedBox>
      <RoundedBox position={[0, -0.75, 0.04]} args={[3.72, 0.12, 2.62]} radius={0.035} smoothness={4} castShadow>
        <meshStandardMaterial color="#68482f" roughness={0.42} />
      </RoundedBox>
      {[-1.68, 1.68].flatMap((x) =>
        [-1.12, 1.2].map((z) => (
          <mesh key={String(x) + String(z)} position={[x, -0.91, z]} castShadow>
            <cylinderGeometry args={[0.075, 0.055, 0.38, 8]} />
            <meshStandardMaterial color="#4a3424" roughness={0.48} />
          </mesh>
        )),
      )}
      <mesh position={[0, -0.31, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.72, 0.34, 2.62, 1, 2, 1]} />
        <meshStandardMaterial color="#e8e3d9" roughness={0.98} />
      </mesh>
      <mesh position={[0, -0.135, 0.02]}>
        <boxGeometry args={[3.68, 0.045, 2.58]} />
        <meshStandardMaterial color="#f2eee6" roughness={0.94} />
      </mesh>
      <FallingFabric progress={progress} finish={finish} start={0.075} end={0.285}
        width={4.28} length={3.22} baseY={-0.105} baseZ={0.02} />
      <FallingFabric progress={progress} finish={finish} start={0.31} end={0.535}
        width={4.12} length={2.95} baseY={-0.055} baseZ={0.18} isDuvet />
      <group ref={pillows} position={[0, 0.12, -0.83]}>
        <Pillow position={[-0.82, 0, 0]} rotation={[0.02, -0.07, -0.035]} finish={finish} />
        <Pillow position={[0.3, 0, -0.015]} rotation={[-0.015, 0.055, 0.025]} finish={finish} />
      </group>
      <ContactShadows position={[0, -0.96, 0.05]} opacity={0.42} scale={6.5} blur={2.6} far={2.8} />
    </group>
  );
}

function BedsideFurniture({ side }: { side: -1 | 1 }) {
  return (
    <group position={[side * 2.65, -0.48, -0.58]}>
      <RoundedBox args={[0.78, 0.86, 0.78]} radius={0.045} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#38291f" roughness={0.54} />
      </RoundedBox>
      <mesh position={[0, 0.16, 0.397]}>
        <boxGeometry args={[0.54, 0.012, 0.012]} />
        <meshStandardMaterial color="#a9875e" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.49, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.42, 16]} />
        <meshStandardMaterial color="#b18b5f" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.73, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.13, 0.24, 32]} />
        <meshStandardMaterial color="#d6b17d" emissive="#9b6737" emissiveIntensity={0.38} roughness={0.5} />
      </mesh>
      <pointLight position={[0, 0.84, 0.08]} intensity={7} color="#e6b879" distance={3.8} />
    </group>
  );
}

function Bedroom({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  const target = useRef(new THREE.Vector3(0, -0.12, 0));
  useFrame(({ camera }) => {
    const p = progress.get();
    const approach = smooth(p, 0.015, 0.74);
    const finalEase = smooth(p, 0.78, 0.98);
    const wide = new THREE.Vector3(5.7, 3.25, 8.2);
    const close = new THREE.Vector3(3.15, 1.75, 4.45);
    const final = new THREE.Vector3(4.25, 2.25, 5.7);
    camera.position.lerp(wide.clone().lerp(close, approach).lerp(final, finalEase), 0.055);
    target.current.set(0, -0.18 + approach * 0.08, 0);
    camera.lookAt(target.current);
  });

  return (
    <>
      <color attach="background" args={["#171817"]} />
      <fog attach="fog" args={["#171817", 12, 25]} />
      <ambientLight intensity={0.34} />
      <hemisphereLight args={["#c7b49b", "#151310", 0.62]} />
      <directionalLight position={[-4.5, 7, 5]} intensity={1.65} color="#f4dfc0"
        castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7}
        shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} />
      <spotLight position={[4.4, 4.2, -1.3]} intensity={52} color="#d9a96f" angle={0.62} penumbra={1} />
      <pointLight position={[-4.3, 2.1, -1.4]} intensity={13} color="#a97848" distance={9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.13, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#29231e" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.55, -2.82]} receiveShadow>
        <boxGeometry args={[11.5, 5.6, 0.26]} />
        <meshStandardMaterial color="#242725" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.5, -2.65]}>
        <boxGeometry args={[8.2, 4.85, 0.035]} />
        <meshStandardMaterial color="#30312e" roughness={1} />
      </mesh>
      {[-4.55, 4.55].map((x) => (
        <mesh key={x} position={[x, 1.45, -2.59]}>
          <boxGeometry args={[0.035, 4.8, 0.045]} />
          <meshStandardMaterial color="#9a7954" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
      <BedsideFurniture side={-1} />
      <BedsideFurniture side={1} />
      <Bed progress={progress} finish={finish} />
      <mesh position={[-4.1, 1.9, -2.5]} rotation={[0, 0, -0.025]}>
        <boxGeometry args={[0.92, 1.25, 0.055]} />
        <meshStandardMaterial color="#6d6252" roughness={0.92} />
      </mesh>
      <mesh position={[-4.1, 1.9, -2.46]}>
        <boxGeometry args={[0.78, 1.1, 0.018]} />
        <meshStandardMaterial color="#b2a18a" roughness={1} />
      </mesh>
      <ContactShadows position={[0, -1.105, 0]} opacity={0.48} scale={9} blur={3} far={3.5} />
    </>
  );
}

const CHAPTERS = [
  { number: "01", title: "A quieter kind of luxury.", align: "left" },
  { number: "02", title: "The first layer.", align: "left" },
  { number: "03", title: "Warmth, softly gathered.", align: "right" },
  { number: "04", title: "Every detail in place.", align: "left" },
  { number: "05", title: "Feel the difference.", align: "left" },
  { number: "06", title: "Your place to exhale.", align: "right" },
  { number: "07", title: "Make it yours.", align: "center" },
];

export default function ImmersiveStory() {
  const storyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: storyRef, offset: ["start start", "end end"] });
  const [finish, setFinish] = useState(FINISHES[0].color);

  return (
    <div className="immersive-story">
      <div className="story-scroll-track" ref={storyRef}>
        <div className="story-viewport" aria-label="A three-dimensional bedroom story">
          <Canvas camera={{ position: [5.7, 3.25, 8.2], fov: 34 }} dpr={[1, 1.35]}
            shadows gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}>
            <Bedroom progress={scrollYProgress} finish={finish} />
          </Canvas>
          <div className="story-brand">EVERGREEN<span>.</span></div>
          <div className="story-progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
          <div className="story-scroll-cue">SCROLL TO UNFOLD <span>↓</span></div>
        </div>
        <div className="story-chapters">
          {CHAPTERS.map((chapter, index) => (
            <section className={"story-chapter story-chapter-" + chapter.align}
              style={{ top: "calc(" + index + " * 100svh)" }} key={chapter.number}>
              <div className="story-copy">
                <span className="story-kicker">{chapter.number} / 07</span>
                <h1>{chapter.title}</h1>
                {index === 6 && (
                  <>
                    <div className="finish-picker">
                      <span>CHOOSE YOUR FINISH</span>
                      <div className="finish-options">
                        {FINISHES.map((item) => (
                          <button key={item.name} type="button"
                            className={finish === item.color ? "finish-swatch is-selected" : "finish-swatch"}
                            onClick={() => setFinish(item.color)} aria-label={item.name}
                            aria-pressed={finish === item.color}>
                            <i style={{ backgroundColor: item.color }} /><small>{item.name}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    <a className="story-contact"
                      href="https://wa.me/2347036131649?text=Hello%20Evergreen%2C%20I%27d%20like%20to%20enquire%20about%20your%20bedding%20collection."
                      target="_blank" rel="noopener noreferrer">ENQUIRE ↗</a>
                  </>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
      <div className="story-endnote">
        <span>EVERGREEN</span>
        <p>Comfort, considered.</p>
        <Link href="/shop">Explore the collection ↗</Link>
      </div>
    </div>
  );
}
