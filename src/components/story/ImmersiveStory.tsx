"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { motion, useScroll } from "motion/react";
import { useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { MotionValue } from "motion";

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

function Pillow({ position, rotation = 0, material }: { position: [number, number, number]; rotation?: number; material: THREE.Material }) {
  return (
    <mesh position={position} rotation={[0, rotation, 0]} castShadow receiveShadow material={material}>
      <boxGeometry args={[0.9, 0.19, 0.62, 8, 3, 6]} />
    </mesh>
  );
}

function Bed({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  const sheet = useRef<THREE.Mesh>(null);
  const duvet = useRef<THREE.Mesh>(null);
  const pillows = useRef<THREE.Group>(null);
  const sheetMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const duvetMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const pillowMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const pillowFinish = useMemo(() => new THREE.Color(finish), [finish]);

  useFrame(() => {
    const p = progress.get();
    const sheetIn = reveal(p, 0.1, 0.29);
    const duvetIn = reveal(p, 0.31, 0.51);
    const pillowIn = reveal(p, 0.53, 0.69);

    if (sheet.current) {
      sheet.current.scale.set(1, Math.max(0.001, sheetIn), 1);
      sheet.current.position.y = -0.12 + sheetIn * 0.12;
    }
    if (duvet.current) {
      duvet.current.scale.set(1, Math.max(0.001, duvetIn), 1);
      duvet.current.position.y = -0.19 + duvetIn * 0.2;
      duvet.current.position.z = 0.16 + (1 - duvetIn) * 1.15;
      duvet.current.rotation.x = -0.12 * (1 - duvetIn);
    }
    if (pillows.current) {
      pillows.current.scale.setScalar(Math.max(0.001, pillowIn));
      pillows.current.position.y = 0.22 + (1 - pillowIn) * 1.5;
    }
    sheetMaterial.current?.color.set(finish);
    duvetMaterial.current?.color.set(finish);
    pillowMaterial.current?.color.copy(pillowFinish);
    pillowMaterial.current?.color.copy(color);
  });

  return (
    <group position={[0, -0.35, 0]}>
      {/* The bed frame remains visible throughout the story. */}
      <mesh position={[0, -0.02, -1.03]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 1.16, 0.2]} />
        <meshStandardMaterial color="#b7a58f" roughness={0.88} />
      </mesh>
      <mesh position={[0, -0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.62, 0.3, 2.55]} />
        <meshStandardMaterial color="#a99379" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.32, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.58, 0.28, 2.48]} />
        <meshStandardMaterial color="#fffefa" roughness={0.96} />
      </mesh>
      <mesh ref={sheet} position={[0, -0.12, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.62, 0.13, 2.5, 1, 1, 1]} />
        <meshStandardMaterial ref={sheetMaterial} color="#f7f6f1" roughness={0.96} />
      </mesh>
      <mesh ref={duvet} position={[0, -0.19, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.2, 2.02, 12, 2, 12]} />
        <meshStandardMaterial ref={duvetMaterial} color="#f7f6f1" roughness={0.98} />
      </mesh>
      <group ref={pillows} position={[0, 0.22, -0.72]}>
        <mesh position={[-0.82, 0, 0]} rotation={[0, -0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.19, 0.62, 8, 3, 6]} />
          <meshStandardMaterial ref={pillowMaterial} color={finish} roughness={0.98} />
        </mesh>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.19, 0.62, 8, 3, 6]} />
          <meshStandardMaterial color={finish} roughness={0.98} />
        </mesh>
      </group>
      <mesh position={[0, -0.68, 0]} receiveShadow>
        <boxGeometry args={[3.72, 0.12, 2.6]} />
        <meshStandardMaterial color="#b5a18a" roughness={0.92} />
      </mesh>
    </group>
  );
}

function Bedroom({ progress, finish }: { progress: MotionValue<number>; finish: string }) {
  useFrame(({ camera }) => {
    const p = progress.get();
    const close = reveal(p, 0.68, 0.79);
    const pullBack = reveal(p, 0.86, 0.98);
    const closePosition = new THREE.Vector3(3.15, 2.05, 4.25);
    const widePosition = new THREE.Vector3(4.3, 2.7, 5.7);
    const position = widePosition.clone().lerp(closePosition, close).lerp(widePosition, pullBack);
    camera.position.lerp(position, 0.075);
    camera.lookAt(0, -0.1, 0);
  });
  return (
    <>
      <color attach="background" args={["#e9e3d9"]} />
      <fog attach="fog" args={["#e9e3d9", 8, 18]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[-4, 7, 5]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <spotLight position={[4, 5, -2]} intensity={65} angle={0.45} penumbra={1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.06, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#cfc5b8" roughness={1} />
      </mesh>
      <mesh position={[0, 1.5, -2.5]}>
        <boxGeometry args={[9, 5.2, 0.18]} />
        <meshStandardMaterial color="#e8e0d5" roughness={1} />
      </mesh>
      <Bed progress={progress} finish={finish} />
      <ContactShadows position={[0, -1.02, 0]} opacity={0.35} scale={8} blur={2.8} far={3} />
    </>
  );
}

const CHAPTERS = [
  { number: "01", title: "A bed. A beginning.", body: "Before the softness, there is a quiet space waiting to be made your own.", align: "left" },
  { number: "02", title: "The first layer.", body: "A bedsheet settles into place. Smooth, considered, and made for the feeling of slipping into fresh linen.", align: "left" },
  { number: "03", title: "A softer kind of comfort.", body: "The duvet falls into place, bringing depth, warmth and a little more reason to stay.", align: "right" },
  { number: "04", title: "The finishing touch.", body: "Pillows find their place. The room begins to feel like yours.", align: "left" },
  { number: "05", title: "Made to be felt.", body: "The details live in the folds, the finish and the way every layer comes together.", align: "left" },
  { number: "06", title: "A place to rest.", body: "One bed. Thoughtfully layered. An invitation to slow down.", align: "right" },
  { number: "07", title: "Make it yours.", body: "Begin with pure white, or explore another finish. Your room, your expression of comfort.", align: "center" },
];

export default function ImmersiveStory() {
  const storyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: storyRef as RefObject<HTMLElement>, offset: ["start start", "end end"] });
  const [finish, setFinish] = useState(FINISHES[0].color);
  const [finishName, setFinishName] = useState(FINISHES[0].name);

  return (
    <div className="immersive-story" ref={storyRef}>
      <div className="story-viewport" aria-label="Interactive three-dimensional bedroom">
        <Canvas camera={{ position: [4.3, 2.7, 5.7], fov: 36 }} dpr={[1, 1.5]} shadows gl={{ antialias: true, alpha: false }}>
          <Bedroom progress={scrollYProgress} finish={finish} />
        </Canvas>
        <div className="story-brand">EVERGREEN <span>·</span> THE ART OF REST</div>
        <div className="story-progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
        <div className="story-scroll-cue">SCROLL TO UNFOLD <span>↓</span></div>
      </div>
      <div className="story-chapters">
        {CHAPTERS.map((chapter, index) => (
          <section className={`story-chapter story-chapter-${chapter.align}`} style={{ top: `${index * 100}vh` }} key={chapter.number}>
            <div className="story-copy">
              <span className="story-kicker">EVERGREEN / CHAPTER {chapter.number}</span>
              <h1>{chapter.title}</h1>
              <p>{chapter.body}</p>
              {index === 6 && (
                <div className="finish-picker">
                  <span>EXPLORE THE FINISH</span>
                  <div className="finish-options">
                    {FINISHES.map((item) => (
                      <button key={item.name} type="button" className={finish === item.color ? "finish-swatch is-selected" : "finish-swatch"} onClick={() => { setFinish(item.color); setFinishName(item.name); }} aria-label={item.name} aria-pressed={finish === item.color}>
                        <i style={{ backgroundColor: item.color }} />
                        <small>{item.name}</small>
                      </button>
                    ))}
                  </div>
                  <p className="finish-current">Selected: {finishName}. Sample colour preview; final designs will use Evergreen&apos;s approved product photographs.</p>
                </div>
              )}
              {index === 6 && <a className="story-contact" href="https://wa.me/2347036131649?text=Hello%20Evergreen%2C%20I%27d%20like%20to%20enquire%20about%20your%20bedding%20collection.">ENQUIRE WITH EVERGREEN ↗</a>}
            </div>
          </section>
        ))}
      </div>
      <div className="story-endnote"><span>EVERGREEN</span><p>Comfort, considered.</p><a href="/shop">Explore the collection ↗</a></div>
    </div>
  );
}
