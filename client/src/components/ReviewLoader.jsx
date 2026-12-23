import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck, SearchCheck, CheckCircle2, Sparkles, FileCheck2 } from 'lucide-react';

const STEPS = [
  { icon: ShieldCheck, label: 'Masking sensitive details (emails, phones, PAN, Aadhaar, UPI)...' },
  { icon: Sparkles, label: 'Extracting confirmed facts, vague wording & missing decisions...' },
  { icon: SearchCheck, label: 'Verifying every Confirmed quote character-by-character in server code...' },
  { icon: FileCheck2, label: 'Assembling zero-assumption brief & live readiness score...' }
];

export default function ReviewLoader({ active }) {
  const [stepIdx, setStepIdx] = useState(0);
  const stepRef = useRef(0);
  const hostRef = useRef(null);

  useEffect(() => {
    if (!active) {
      setStepIdx(0);
      stepRef.current = 0;
      return;
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        const next = prev < STEPS.length - 1 ? prev + 1 : prev;
        stepRef.current = next;
        return next;
      });
    }, 1150);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 50);
    camera.position.set(0, 0.75, 4.7);

    // Warm studio + emerald/amber verification lights
    scene.add(new THREE.AmbientLight(0xfff0d8, 0.9));
    const key = new THREE.DirectionalLight(0xffe6b8, 2.0);
    key.position.set(3.5, 4.5, 4);
    scene.add(key);

    const emeraldLight = new THREE.PointLight(0x36c768, 2.2, 10);
    emeraldLight.position.set(-2.6, 1.2, 1.5);
    scene.add(emeraldLight);

    const brassLight = new THREE.PointLight(0xe5a944, 2.4, 10);
    brassLight.position.set(2.6, -0.8, 1.8);
    scene.add(brassLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd8a24a,
      roughness: 0.2,
      metalness: 0.9
    });
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x35b864,
      emissive: 0x165a2e,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.65
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: 0xe69528,
      emissive: 0x704208,
      emissiveIntensity: 0.4,
      roughness: 0.28,
      metalness: 0.65
    });
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xfdfaf4,
      roughness: 0.3,
      metalness: 0.05
    });

    // Central assembling brief folio stack (3 layered translucent/parchment slabs)
    const slabGroup = new THREE.Group();
    const slabs = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.48, 0.055), paperMat);
      m.position.z = (i - 1) * 0.14;
      slabGroup.add(m);
      return m;
    });
    rig.add(slabGroup);

    // Sweeping brass scan laser across the folio
    const laser = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.035, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xffd278, transparent: true, opacity: 0.85 })
    );
    rig.add(laser);

    // 3 Orbiting Gyroscopic Verification Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.032, 16, 64), brassMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.024, 16, 64), emeraldMat);
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.02, 16, 64), amberMat);
    rig.add(ring1, ring2, ring3);

    // Floating 3D Quote Shards that lock inward as steps progress
    const shards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.085, 0);
    for (let i = 0; i < 18; i++) {
      const mat = i % 3 === 0 ? emeraldMat : i % 3 === 1 ? brassMat : amberMat;
      const s = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 18) * Math.PI * 2;
      const radius = 1.85 + (i % 3) * 0.35;
      const yOff = ((i % 5) - 2) * 0.34;
      shards.push({ mesh: s, angle, radius, yOff, speed: 0.45 + (i % 4) * 0.15 });
      rig.add(s);
    }

    // Interactive cursor & drag rotation
    const targetRot = { x: 0.12, y: 0 };
    const onPointerMove = (e) => {
      const r = host.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      targetRot.y = nx * 0.85;
      targetRot.x = ny * 0.45;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const stageFactor = stepRef.current / 3; // 0 -> 1

      if (!reducedMotion) {
        rig.rotation.y += (targetRot.y + Math.sin(t * 0.65) * 0.25 - rig.rotation.y) * 0.08;
        rig.rotation.x += (targetRot.x - rig.rotation.x) * 0.08;

        // Slabs converge tighter together as verification nears completion
        slabs.forEach((slab, idx) => {
          const spread = THREE.MathUtils.lerp(0.28, 0.065, stageFactor);
          slab.position.z = (idx - 1) * spread;
          slab.rotation.y = Math.sin(t * 1.2 + idx * 0.7) * (0.14 - stageFactor * 0.08);
          slab.position.y = Math.sin(t * 1.8 + idx) * 0.04;
        });

        laser.position.y = Math.sin(t * 3.4) * 0.72;

        ring1.rotation.x = t * 0.9;
        ring1.rotation.y = t * 0.55;
        ring2.rotation.y = -t * 0.8;
        ring2.rotation.z = t * 0.45;
        ring3.rotation.x = -t * 0.5;
        ring3.rotation.z = -t * 0.65;

        shards.forEach((sh) => {
          const a = sh.angle + t * sh.speed;
          const r = THREE.MathUtils.lerp(sh.radius, sh.radius * 0.72, stageFactor);
          sh.mesh.position.set(Math.cos(a) * r, sh.yOff + Math.sin(t * 2 + sh.angle) * 0.14, Math.sin(a) * r);
          sh.mesh.rotation.x = t * 1.4;
          sh.mesh.rotation.y = t * 1.1;
        });
      }

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="review-overlay" role="status" aria-live="polite">
      <div className="review-modal review-modal-3d">
        <div className="review-3d-wrap">
          <div ref={hostRef} className="review-3d-canvas" aria-label="Interactive 3D brief assembly animation" />
          <span className="review-3d-hint mono">Move cursor to orbit 3D core</span>
        </div>

        <div className="card-kicker" style={{ textAlign: 'center', marginTop: 10 }}>
          Building &amp; Verifying Your Brief
        </div>
        <h3 style={{ fontSize: 23, textAlign: 'center', marginBottom: 14 }}>
          Checking every word—zero assumptions
        </h3>

        <div className="review-steps">
          {STEPS.map((st, idx) => {
            const Icon = idx < stepIdx ? CheckCircle2 : st.icon;
            const state = idx < stepIdx ? 'done' : idx === stepIdx ? 'current' : 'pending';
            return (
              <div key={st.label} className={`review-step ${state}`}>
                <Icon size={16} />
                <span>{st.label}</span>
              </div>
            );
          })}
        </div>

        <div className="review-scanbar">
          <div />
        </div>
      </div>
    </div>
  );
}
