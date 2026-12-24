"use client";

import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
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

function reveal(progress: number, start: number, end: number) {
  const t = THREE.MathUtils.clamp((progress - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

function Bed({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  const sheet = useRef<THREE.Mesh>(null);
  const duvet = useRef<THREE.Mesh>(null);
  const pillows = useRef<THREE.Group>(null);
  const sheetMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const duvetMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const pillowMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const fabricColor = useMemo(() => new THREE.Color(finish), [finish]);

  useFrame(() => {
    const p = progress.get();
    const sheetIn = reveal(p, 0.08, 0.27);
    const duvetIn = reveal(p, 0.29, 0.49);
    const pillowIn = reveal(p, 0.51, 0.68);

    if (sheet.current) {
      sheet.current.scale.y = Math.max(0.001, sheetIn);
      sheet.current.position.y = -0.12 + sheetIn * 0.12;
    }
    if (duvet.current) {
      duvet.current.scale.y = Math.max(0.001, duvetIn);
      duvet.current.position.y = -0.19 + duvetIn * 0.2;
      duvet.current.position.z = 0.16 + (1 - duvetIn) * 1.05;
      duvet.current.rotation.x = -0.14 * (1 - duvetIn);
    }
    if (pillows.current) {
      pillows.current.scale.setScalar(Math.max(0.001, pillowIn));
      pillows.current.position.y = 0.2 + (1 - pillowIn) * 1.35;
    }
    sheetMaterial.current?.color.copy(fabricColor);
    duvetMaterial.current?.color.copy(fabricColor);
    pillowMaterials.current.forEach((material) => material.color.copy(fabricColor));
  });

  return (
    <group position={[0, -0.35, 0]}>
      {/* Upholstered headboard and a dark walnut bed frame. */}
      <mesh position={[0, 0.02, -1.12]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 1.35, 0.22]} />
        <meshStandardMaterial color="#51483f" roughness={0.94} />
      </mesh>
      <mesh position={[0, -0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.72, 0.3, 2.62]} />
        <meshStandardMaterial color="#392c22" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.32, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.62, 0.28, 2.52]} />
        <meshStandardMaterial color="#eeeae1" roughness={0.98} />
      </mesh>
      <mesh ref={sheet} position={[0, -0.12, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.64, 0.13, 2.54]} />
        <meshStandardMaterial ref={sheetMaterial} color="#f7f6f1" roughness={0.94} />
      </mesh>
      <mesh ref={duvet} position={[0, -0.19, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[3.54, 0.2, 2.08, 12, 3, 14]} />
        <meshStandardMaterial ref={duvetMaterial} color="#f7f6f1" roughness={0.98} />
      </mesh>
      <group ref={pillows} position={[0, 0.2, -0.75]}>
        {[-0.78, 0.22].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, x < 0 ? -0.06 : 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.2, 0.64, 8, 3, 6]} />
            <meshStandardMaterial
              color={finish}
              roughness={0.98}
              ref={(material) => {
                if (material) {
                  const index = x < 0 ? 0 : 1;
                  pillowMaterials.current[index] = material;
                }
              }}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[0, -0.68, 0]} receiveShadow>
        <boxGeometry args={[3.78, 0.12, 2.68]} />
        <meshStandardMaterial color="#46372a" roughness={0.82} />
      </mesh>
      {/* Subtle vertical fabric seams on the headboard. */}
      {[-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].map((x) => (
        <mesh key={x} position={[x, 0.02, -0.995]}>
          <boxGeometry args={[0.012, 1.15, 0.008]} />
          <meshStandardMaterial color="#76685a" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Bedroom({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  useFrame(({ camera }) => {
    const p = progress.get();
    const close = reveal(p, 0.68, 0.8);
    const returnWide = reveal(p, 0.87, 0.98);
    const wide = new THREE.Vector3(4.45, 2.65, 5.9);
    const detail = new THREE.Vector3(3.05, 1.9, 4.05);
    camera.position.lerp(wide.clone().lerp(detail, close).lerp(wide, returnWide), 0.065);
    camera.lookAt(0, -0.12, 0);
  });

  return (
    <>
      <color attach="background" args={["#171817"]} />
      <fog attach="fog" args={["#171817", 10, 22]} />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={["#b7a58d", "#171513", 0.55]} />
      <directionalLight position={[-4, 7, 5]} intensity={1.35} color="#f4dfbd" castShadow shadow-mapSize={[2048, 2048]} />
      <spotLight position={[4, 4, -1]} intensity={48} color="#d9a96f" angle={0.58} penumbra={1} />
      <pointLight position={[-4, 2.2, -1.4]} intensity={12} color="#a97848" distance={8} />
      {/* Dark walnut floor and layered architectural wall. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.06, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#29231e" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.55, -2.65]} receiveShadow>
        <boxGeometry args={[10, 5.5, 0.22]} />
        <meshStandardMaterial color="#252725" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.55, -2.51]}>
        <boxGeometry args={[7.5, 4.7, 0.035]} />
        <meshStandardMaterial color="#30312e" roughness={1} />
      </mesh>
      <mesh position={[-4.25, 1.3, -2.46]}>
        <boxGeometry args={[0.045, 4.7, 0.05]} />
        <meshStandardMaterial color="#8b6d4d" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[4.25, 1.3, -2.46]}>
        <boxGeometry args={[0.045, 4.7, 0.05]} />
        <meshStandardMaterial color="#8b6d4d" metalness={0.55} roughness={0.45} />
      </mesh>
      {/* Architectural bedside tables and warm brass lamps. */}
      {[-2.55, 2.55].map((x) => (
        <group key={x} position={[x, -0.43, -0.68]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.82, 0.72]} />
            <meshStandardMaterial color="#392b21" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.46, 16]} />
            <meshStandardMaterial color="#b18b5f" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.12, 0.22, 24]} />
            <meshStandardMaterial color="#d6b17d" emissive="#9b6737" emissiveIntensity={0.45} roughness={0.55} />
          </mesh>
          <pointLight position={[0, 0.82, 0.08]} intensity={8} color="#e6b879" distance={3.5} />
        </group>
      ))}
      <Bed progress={progress} finish={finish} />
      <ContactShadows position={[0, -1.02, 0]} opacity={0.48} scale={8} blur={2.8} far={3} />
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
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ["start start", "end end"],
  });
  const [finish, setFinish] = useState(FINISHES[0].color);

  return (
    <div className="immersive-story">
      <div className="story-scroll-track" ref={storyRef}>
        <div className="story-viewport" aria-label="A three-dimensional bedroom story">
          <Canvas
            camera={{ position: [4.45, 2.65, 5.9], fov: 35 }}
            dpr={[1, 1.5]}
            shadows
            gl={{ antialias: true, alpha: false }}
          >
            <Bedroom progress={scrollYProgress} finish={finish} />
          </Canvas>
          <div className="story-brand">EVERGREEN<span>.</span></div>
          <div className="story-progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
          <div className="story-scroll-cue">SCROLL TO UNFOLD <span>↓</span></div>
        </div>

        <div className="story-chapters">
          {CHAPTERS.map((chapter, index) => (
            <section
              className={`story-chapter story-chapter-${chapter.align}`}
              style={{ top: `${index * 100}vh` }}
              key={chapter.number}
            >
              <div className="story-copy">
                <span className="story-kicker">{chapter.number} / 07</span>
                <h1>{chapter.title}</h1>
                {index === 6 && (
                  <>
                    <div className="finish-picker">
                      <span>CHOOSE YOUR FINISH</span>
                      <div className="finish-options">
                        {FINISHES.map((item) => (
                          <button
                            key={item.name}
                            type="button"
                            className={finish === item.color ? "finish-swatch is-selected" : "finish-swatch"}
                            onClick={() => setFinish(item.color)}
                            aria-label={item.name}
                            aria-pressed={finish === item.color}
                          >
                            <i style={{ backgroundColor: item.color }} />
                            <small>{item.name}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    <a
                      className="story-contact"
                      href="https://wa.me/2347036131649?text=Hello%20Evergreen%2C%20I%27d%20like%20to%20enquire%20about%20your%20bedding%20collection."
                      target="_blank"
                      rel="noreferrer"
                    >
                      ENQUIRE ↗
                    </a>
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
