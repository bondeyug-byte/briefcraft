import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const CHAPTERS = [
  {
    step: '01',
    tag: 'Intake',
    title: 'One messy message hits the desk',
    body: 'Clients send requirements as fragmented WhatsApp chats and emails—mixing concrete deliverables with vague words like “modern” and “asap”.'
  },
  {
    step: '02',
    tag: 'Code Verification',
    title: 'PII masked & quotes verified verbatim',
    body: 'Before any AI call, personal details are masked. After extraction, server code locates every Confirmed quote character-by-character.'
  },
  {
    step: '03',
    tag: 'Scope Separation',
    title: 'Confirmed scope splits from open questions',
    body: 'Verified deliverables lock into your green scope stack while vague wording, missing decisions, and optional ideas stay strictly separated.'
  },
  {
    step: '04',
    tag: 'Final Brief',
    title: 'An editable brief with zero assumptions',
    body: 'Confirmed points assemble into a client-ready brief and developer Build Prompt. Everything undecided reads TO BE CONFIRMED.'
  }
];

function createSheetTexture({ header, accent, lines, footer, bg = '#fdfaf4', ink = '#1b1713' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);

  // Top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 18);

  // Subtle border
  ctx.strokeStyle = 'rgba(138, 90, 18, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 636);

  // Header kicker
  ctx.fillStyle = accent;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(header.toUpperCase(), 34, 62);

  // Title line
  ctx.fillStyle = ink;
  ctx.font = '500 30px Georgia, serif';
  ctx.fillText(lines[0] || '', 34, 112);

  // Divider
  ctx.fillStyle = 'rgba(90, 80, 68, 0.22)';
  ctx.fillRect(34, 134, 444, 2);

  // Body lines + highlight pills
  let y = 180;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('[OK]')) {
      ctx.fillStyle = '#d9f2de';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#1d6f32';
      ctx.font = '600 20px "IBM Plex Sans", sans-serif';
      ctx.fillText(line.replace('[OK]', '✓'), 46, y + 2);
      y += 56;
    } else if (line.startsWith('[WARN]')) {
      ctx.fillStyle = '#fce6be';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#8f5400';
      ctx.font = '600 20px "IBM Plex Sans", sans-serif';
      ctx.fillText(line.replace('[WARN]', '!'), 46, y + 2);
      y += 56;
    } else if (line.startsWith('[MISS]')) {
      ctx.fillStyle = '#fadcd0';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#a33d15';
      ctx.font = '600 20px "IBM Plex Sans", sans-serif';
      ctx.fillText(line.replace('[MISS]', '?'), 46, y + 2);
      y += 56;
    } else {
      ctx.fillStyle = '#5a5044';
      ctx.font = '400 21px "IBM Plex Sans", sans-serif';
      ctx.fillText(line, 34, y);
      y += 38;
    }
  }

  // Footer
  ctx.fillStyle = 'rgba(90, 80, 68, 0.2)';
  ctx.fillRect(34, 578, 444, 2);
  ctx.fillStyle = '#6b6153';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(footer, 34, 610);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function ScrollScene3D({ theme = 'light' }) {
  const trackRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const progressRef = useRef(0);

  // Track scroll progress smoothly across the 3D section
  useEffect(() => {
    function onScroll() {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = raw;
      setProgress(raw);
      const idx = Math.min(CHAPTERS.length - 1, Math.floor(raw * CHAPTERS.length));
      setActiveIndex(idx);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Build & animate Three.js scene
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.set(0, 2.3, 6.8);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xfff4e2, theme === 'dark' ? 0.65 : 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd8a24a, 2.2, 16);
    rimLight.position.set(-4.2, 3.2, -2.5);
    scene.add(rimLight);

    const emeraldRim = new THREE.PointLight(0x2d8a48, 1.1, 14);
    emeraldRim.position.set(3.5, 1.8, -2.2);
    scene.add(emeraldRim);

    // Architectural Walnut Studio Desk Surface
    const deskGeo = new THREE.BoxGeometry(11, 0.28, 6.4);
    const deskMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x261c14 : 0x3b2a1d,
      roughness: 0.42,
      metalness: 0.08
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, -1.65, 0);
    desk.receiveShadow = true;
    scene.add(desk);

    // Subtle inlaid brass trim on desk front
    const trimGeo = new THREE.BoxGeometry(11.02, 0.05, 0.06);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc8953e,
      roughness: 0.24,
      metalness: 0.85
    });
    const trim = new THREE.Mesh(trimGeo, brassMat);
    trim.position.set(0, -1.5, 3.2);
    scene.add(trim);

    // Card Textures
    const rawTex = createSheetTexture({
      header: 'Incoming Client Chat',
      accent: '#8a5a12',
      lines: [
        'Raw Request',
        '“Need a modern site asap,',
        '3-4 pages + online booking.',
        'Budget around 50k.',
        '[WARN] “modern” — vague',
        '[WARN] “asap” — no date',
        '[MISS] Content owner missing'
      ],
      footer: 'STAGE 0 · UNVERIFIED INPUT'
    });

    const scopeTex = createSheetTexture({
      header: 'Confirmed Scope',
      accent: '#1d6f32',
      lines: [
        'Verified Quotes Only',
        '[OK] 3-4 pages scoped',
        '[OK] Online booking flow',
        '[OK] Budget ~50k quoted',
        'Every item matched',
        'character-by-character',
        'in original text.'
      ],
      footer: 'STAGE 1 & 3 · 0% HALLUCINATED'
    });

    const clarifyTex = createSheetTexture({
      header: 'Clarify & Open Points',
      accent: '#a33d15',
      lines: [
        'Questions to Send',
        '[MISS] Exact launch date?',
        '[MISS] Payment gateway?',
        '[WARN] Define “modern”',
        '[MISS] Who provides copy?',
        'Kept apart from scope',
        'until client confirms.'
      ],
      footer: 'STAGE 2 · READY FOR WHATSAPP'
    });

    const briefTex = createSheetTexture({
      header: 'Final Project Brief',
      accent: '#8a5a12',
      lines: [
        'Client-Ready Folio',
        '[OK] Confirmed deliverables',
        '[OK] Verbatim client quotes',
        '[WARN] Open -> TO BE CONFIRMED',
        '[OK] Export PDF + Build Prompt',
        'Don’t assume.',
        'Understand before you build.'
      ],
      footer: 'STAGE 4 · READY TO SHIP'
    });

    const makeCard = (tex, thickness = 0.045) => {
      const geo = new THREE.BoxGeometry(2.15, 2.7, thickness);
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.6 });
      const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.02 });
      const mats = [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, edgeMat];
      const mesh = new THREE.Mesh(geo, mats);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const rig = new THREE.Group();
    scene.add(rig);

    const cardRaw = makeCard(rawTex);
    const cardScope = makeCard(scopeTex);
    const cardClarify = makeCard(clarifyTex);
    const cardBrief = makeCard(briefTex, 0.065);

    rig.add(cardRaw, cardScope, cardClarify, cardBrief);

    // Brass verification scanner bar & floating seal ring
    const scanBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.045, 0.09),
      new THREE.MeshStandardMaterial({
        color: 0xd8a24a,
        emissive: 0x8a5a12,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.85
      })
    );
    rig.add(scanBar);

    const sealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 18, 48),
      brassMat
    );
    sealRing.position.set(0.85, -0.95, 0.35);
    rig.add(sealRing);

    // Pointer parallax
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      const r = host.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      pointer.y = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const lerp = THREE.MathUtils.lerp;
    let smoothP = progressRef.current;
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const targetP = progressRef.current;
      smoothP = reducedMotion ? targetP : lerp(smoothP, targetP, 0.08);

      // Phase weights (0..1)
      const p1 = THREE.MathUtils.clamp(smoothP / 0.33, 0, 1);
      const p2 = THREE.MathUtils.clamp((smoothP - 0.33) / 0.33, 0, 1);
      const p3 = THREE.MathUtils.clamp((smoothP - 0.66) / 0.34, 0, 1);

      const floatY = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.06;

      // Card 1: Raw request starts center, recedes left-back during verify/split
      cardRaw.position.set(
        lerp(0, -2.15, p1) * (1 - p3 * 0.55),
        0.18 + floatY - p2 * 0.25,
        lerp(0.2, -1.05, p1) - p3 * 0.5
      );
      cardRaw.rotation.set(
        lerp(-0.18, -0.05, p1),
        lerp(-0.18, 0.28, p1),
        lerp(0.04, -0.05, p1)
      );

      // Card 2: Confirmed Scope emerges on left-front in stage 2-3, converges into brief in stage 4
      cardScope.position.set(
        lerp(-0.2, -1.25, p2) * (1 - p3 * 0.78),
        0.12 - floatY * 0.8 + p3 * 0.05,
        lerp(-0.45, 0.35, p2) - p3 * 0.35
      );
      cardScope.rotation.set(-0.04, lerp(0.15, 0.14, p2) * (1 - p3), 0);

      // Card 3: Clarify / Open points splits cleanly right in stage 2-3, tucks behind brief in stage 4
      cardClarify.position.set(
        lerp(0.25, 1.38, p2) * (1 - p3 * 0.62),
        0.05 + floatY * 0.7,
        lerp(-0.65, 0.25, p2) - p3 * 0.55
      );
      cardClarify.rotation.set(-0.04, lerp(-0.15, -0.18, p2) * (1 - p3 * 0.5), 0);

      // Card 4: Final Brief rises cleanly to hero center in stage 4
      cardBrief.position.set(
        0,
        lerp(-0.85, 0.22 + floatY * 0.6, p3),
        lerp(-1.25, 0.72, p3)
      );
      cardBrief.rotation.set(
        lerp(0.45, -0.04, p3),
        reducedMotion ? 0 : Math.sin(t * 0.7) * 0.08 * p3,
        0
      );
      const briefScale = lerp(0.76, 1.06, p3);
      cardBrief.scale.setScalar(briefScale);

      // Brass scanner beam sweeps vertically during Phase 2
      const scanActive = Math.sin(p1 * Math.PI) * (1 - p3);
      scanBar.visible = scanActive > 0.04;
      scanBar.position.set(cardRaw.position.x, Math.sin(t * 2.8) * 1.15 + 0.15, cardRaw.position.z + 0.18);
      scanBar.rotation.y = cardRaw.rotation.y;

      // Brass approval seal spins gently on Stage 4
      sealRing.visible = p3 > 0.15;
      sealRing.position.set(0.95, -0.68 + floatY * 0.5, 1.05);
      sealRing.scale.setScalar(lerp(0.01, 0.85, p3));
      if (!reducedMotion) {
        sealRing.rotation.y = t * 1.1;
        sealRing.rotation.x = Math.sin(t * 0.8) * 0.3;
      }

      // Smooth damped camera orbit + subtle mouse parallax
      const camX = lerp(-0.4, 0.35, p2) * (1 - p3) + (reducedMotion ? 0 : pointer.x * 0.35);
      const camY = lerp(2.15, 1.15, smoothP) + (reducedMotion ? 0 : -pointer.y * 0.2);
      const camZ = lerp(6.7, 5.5, p3);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.05, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      [rawTex, scopeTex, clarifyTex, briefTex].forEach((t) => t.dispose());
    };
  }, [theme]);

  return (
    <section id="walkthrough-3d" className="scroll3d-section" ref={trackRef}>
      <div className="scroll3d-sticky">
        <div className="scroll3d-header">
          <div>
            <div className="card-kicker">Interactive 3D Walkthrough</div>
            <h2>Watch one vague request become a verified brief</h2>
          </div>
          <div className="scroll3d-progress">
            <span className="mono">{CHAPTERS[activeIndex].step} / 04</span>
            <div className="scroll3d-bar">
              <div style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }} />
            </div>
          </div>
        </div>

        <div className="scroll3d-grid">
          <div className="scroll3d-stage">
            {webglFailed ? (
              <div className="scroll3d-fallback">
                <span className="badge b-warn">Interactive Preview</span>
                <h3>{CHAPTERS[activeIndex].title}</h3>
                <p>{CHAPTERS[activeIndex].body}</p>
              </div>
            ) : (
              <div ref={canvasHostRef} className="scroll3d-canvas" aria-label="Interactive 3D walkthrough of BriefCraft stages" />
            )}
            <div className="scroll3d-hint mono">Scroll to scrub stages · Move cursor to orbit</div>
          </div>

          <div className="scroll3d-chapters">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.step}
                type="button"
                className={`scroll3d-card ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => {
                  const el = trackRef.current;
                  if (!el) return;
                  const top = el.offsetTop + (idx / CHAPTERS.length) * (el.offsetHeight - window.innerHeight) + 20;
                  window.scrollTo({ top, behavior: 'smooth' });
                }}
              >
                <div className="scroll3d-card-top">
                  <span className="mono" style={{ color: 'var(--accent)', fontSize: 12 }}>{ch.step}</span>
                  <span className={`badge ${idx === activeIndex ? 'b-ok' : 'b-warn'}`}>{ch.tag}</span>
                </div>
                <h3>{ch.title}</h3>
                <p>{ch.body}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
