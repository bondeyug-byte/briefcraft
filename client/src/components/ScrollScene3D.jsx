import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const CHAPTERS = [
  {
    step: '01',
    tag: 'The Desk',
    title: 'A vague message arrives on the desk',
    body: 'Client chats arrive packed with unconfirmed adjectives (“modern”, “asap”) mixed with real deliverables and missing decisions.'
  },
  {
    step: '02',
    tag: 'PII & Quote Check',
    title: 'Sensitive details masked, quotes verified',
    body: 'Personal details are masked before AI extraction. Server code then locates every Confirmed quote character-by-character.'
  },
  {
    step: '03',
    tag: 'Scope Split',
    title: 'Confirmed scope separated from open questions',
    body: 'Verified deliverables move to your green checklist while vague wording, missing decisions, and optional ideas stay strictly apart.'
  },
  {
    step: '04',
    tag: 'Final Brief',
    title: 'Client-ready brief with zero assumptions',
    body: 'Only verified client words build the final brief and developer Build Prompt. Everything undecided reads TO BE CONFIRMED.'
  }
];

function createWoodTexture(dark) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = dark ? '#241911' : '#3a271a';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(18, 10, 5, 0.22)' : 'rgba(115, 78, 42, 0.12)';
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    const y = (i / 140) * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 8, 340, y - Math.cos(i) * 8, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  return tex;
}

function createLaptopScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#18130f';
  ctx.fillRect(0, 0, 512, 320);

  // Top bar
  ctx.fillStyle = '#241c16';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#f3e6cf';
  ctx.font = '500 15px Georgia, serif';
  ctx.fillText('BriefCraft', 18, 22);
  ctx.fillStyle = '#68d388';
  ctx.beginPath();
  ctx.arc(108, 17, 4, 0, Math.PI * 2);
  ctx.fill();

  // Left card
  ctx.fillStyle = '#221b15';
  ctx.fillRect(20, 52, 275, 240);
  ctx.strokeStyle = '#3f3326';
  ctx.strokeRect(20, 52, 275, 240);
  ctx.fillStyle = '#d8a24a';
  ctx.font = '600 11px monospace';
  ctx.fillText('CLIENT REQUEST · VERIFIED', 34, 76);

  const pills = [
    { y: 98, bg: 'rgba(45,138,72,0.28)', fg: '#68d388', text: '✓ 4-page site: home, menu, about, contact' },
    { y: 138, bg: 'rgba(45,138,72,0.28)', fg: '#68d388', text: '✓ Online ordering workflow' },
    { y: 178, bg: 'rgba(191,125,24,0.28)', fg: '#f0b85c', text: '! “modern” — unclear adjective' },
    { y: 218, bg: 'rgba(186,74,42,0.28)', fg: '#f28b6b', text: '? Payment gateway — TO BE CONFIRMED' }
  ];
  for (const p of pills) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(34, p.y, 246, 28);
    ctx.fillStyle = p.fg;
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(p.text, 42, p.y + 18);
  }

  // Right readiness gauge
  ctx.fillStyle = '#221b15';
  ctx.fillRect(310, 52, 182, 240);
  ctx.strokeStyle = '#3f3326';
  ctx.strokeRect(310, 52, 182, 240);
  ctx.fillStyle = '#d8a24a';
  ctx.font = '600 11px monospace';
  ctx.fillText('READINESS', 326, 76);
  ctx.fillStyle = '#f3ece0';
  ctx.font = '500 44px Georgia, serif';
  ctx.fillText('78', 326, 134);
  ctx.fillStyle = '#b5a795';
  ctx.font = '400 14px sans-serif';
  ctx.fillText('/ 100', 382, 134);
  ctx.fillStyle = '#33281e';
  ctx.fillRect(326, 152, 148, 8);
  ctx.fillStyle = '#d8a24a';
  ctx.fillRect(326, 152, 114, 8);
  ctx.fillStyle = '#b5a795';
  ctx.font = '400 11px sans-serif';
  ctx.fillText('0% unsupported claims', 326, 190);
  ctx.fillText('PII masked before AI', 326, 212);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSheetTexture({ header, accent, lines, footer }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fdfaf4';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 18);
  ctx.strokeStyle = 'rgba(138, 90, 18, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 636);

  ctx.fillStyle = accent;
  ctx.font = '600 18px monospace';
  ctx.fillText(header.toUpperCase(), 34, 62);
  ctx.fillStyle = '#1b1713';
  ctx.font = '500 30px Georgia, serif';
  ctx.fillText(lines[0] || '', 34, 112);

  ctx.fillStyle = 'rgba(90, 80, 68, 0.22)';
  ctx.fillRect(34, 134, 444, 2);

  let y = 180;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('[OK]')) {
      ctx.fillStyle = '#d9f2de';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#1d6f32';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(line.replace('[OK]', '✓'), 46, y + 2);
      y += 56;
    } else if (line.startsWith('[WARN]')) {
      ctx.fillStyle = '#fce6be';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#8f5400';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(line.replace('[WARN]', '!'), 46, y + 2);
      y += 56;
    } else if (line.startsWith('[MISS]')) {
      ctx.fillStyle = '#fadcd0';
      ctx.fillRect(34, y - 24, 444, 38);
      ctx.fillStyle = '#a33d15';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(line.replace('[MISS]', '?'), 46, y + 2);
      y += 56;
    } else {
      ctx.fillStyle = '#5a5044';
      ctx.font = '400 21px sans-serif';
      ctx.fillText(line, 34, y);
      y += 38;
    }
  }

  ctx.fillStyle = 'rgba(90, 80, 68, 0.2)';
  ctx.fillRect(34, 578, 444, 2);
  ctx.fillStyle = '#6b6153';
  ctx.font = '500 16px monospace';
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

  useEffect(() => {
    function onScroll() {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = raw;
      setProgress(raw);
      setActiveIndex(Math.min(CHAPTERS.length - 1, Math.floor(raw * CHAPTERS.length)));
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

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
    renderer.toneMappingExposure = 1.12;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);

    // Warm Architectural Lighting
    scene.add(new THREE.AmbientLight(0xfff1dc, theme === 'dark' ? 0.55 : 0.85));

    const keyLight = new THREE.DirectionalLight(0xffeed2, 1.55);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    // Desk lamp warm spotlight cone
    const lampSpot = new THREE.SpotLight(0xffcb78, 7.5, 16, Math.PI / 4, 0.55, 1.3);
    lampSpot.position.set(-2.6, 2.05, -0.75);
    lampSpot.target.position.set(-0.3, -1.2, 0.1);
    lampSpot.castShadow = true;
    scene.add(lampSpot, lampSpot.target);

    const rimEmerald = new THREE.PointLight(0x2d8a48, 1.1, 14);
    rimEmerald.position.set(3.8, 1.8, -2.0);
    scene.add(rimEmerald);

    // Shared PBR Materials
    const woodTex = createWoodTexture(theme === 'dark');
    const deskMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.34, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a048, roughness: 0.22, metalness: 0.88 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.32, metalness: 0.78 });
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.25, metalness: 0.04 });

    // Walnut Studio Desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.32, 6.2), deskMat);
    desk.position.set(0, -1.42, 0);
    desk.receiveShadow = true;
    scene.add(desk);

    // Desk mat (leather blotter)
    const blotter = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.03, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x1d1611, roughness: 0.78, metalness: 0.04 })
    );
    blotter.position.set(0.2, -1.25, 0.2);
    blotter.receiveShadow = true;
    scene.add(blotter);

    // Inlaid brass front trim
    const trim = new THREE.Mesh(new THREE.BoxGeometry(11.52, 0.045, 0.06), brassMat);
    trim.position.set(0, -1.26, 3.1);
    scene.add(trim);

    // Procedural Brass Architect Lamp (left side of desk)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-3.45, -1.26, -0.95);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.14, 32), brassMat);
    lampBase.position.y = 0.07;
    lampBase.castShadow = true;
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.0, 16), brassMat);
    arm1.position.set(0.18, 1.0, 0);
    arm1.rotation.z = -0.2;
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.65, 16), brassMat);
    arm2.position.set(0.75, 2.45, 0.12);
    arm2.rotation.z = -0.95;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.56, 28, 1, true), darkMetalMat);
    shade.position.set(1.38, 2.72, 0.22);
    shade.rotation.z = 0.65;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe4a8 })
    );
    bulb.position.set(1.32, 2.6, 0.22);
    lampGroup.add(lampBase, arm1, arm2, shade, bulb);
    scene.add(lampGroup);

    // Procedural Open Laptop (center-back of desk)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-1.15, -1.23, -0.55);
    laptopGroup.rotation.y = 0.26;
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 1.55), darkMetalMat);
    laptopBase.castShadow = true;
    const screenTex = createLaptopScreenTexture();
    const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.48, 0.06), darkMetalMat);
    laptopLid.position.set(0, 0.74, -0.78);
    laptopLid.rotation.x = -0.18;
    const laptopDisplay = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.35),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    laptopDisplay.position.set(0, 0.74, -0.745);
    laptopDisplay.rotation.x = -0.18;
    laptopGroup.add(laptopBase, laptopLid, laptopDisplay);
    scene.add(laptopGroup);

    // Procedural Coffee Mug (right side of desk)
    const mugGroup = new THREE.Group();
    mugGroup.position.set(3.25, -1.26, 0.65);
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.56, 24), ceramicMat);
    mugBody.position.y = 0.28;
    mugBody.castShadow = true;
    const coffeeTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.15 })
    );
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.y = 0.54;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 12, 24, Math.PI), ceramicMat);
    handle.position.set(0.27, 0.3, 0);
    handle.rotation.z = -Math.PI / 2;
    mugGroup.add(mugBody, coffeeTop, handle);
    scene.add(mugGroup);

    // Procedural Brass Pen resting on blotter
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 1.35, 14), brassMat);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = 0.35;
    pen.position.set(2.1, -1.21, 1.15);
    scene.add(pen);

    // Floating Editorial Cards
    const rawTex = createSheetTexture({
      header: 'Incoming Client Chat',
      accent: '#8a5a12',
      lines: ['Raw Request', '“Need a modern site asap,', '4 pages + online booking.', 'Budget around 50k.', '[WARN] “modern” — vague', '[WARN] “asap” — no date', '[MISS] Content owner missing'],
      footer: 'STAGE 0 · UNVERIFIED INPUT'
    });
    const scopeTex = createSheetTexture({
      header: 'Confirmed Scope',
      accent: '#1d6f32',
      lines: ['Verified Quotes Only', '[OK] 4 pages scoped', '[OK] Online booking flow', '[OK] Budget ~50k quoted', 'Every item matched', 'character-by-character', 'in original text.'],
      footer: 'STAGE 1 & 3 · 0% HALLUCINATED'
    });
    const clarifyTex = createSheetTexture({
      header: 'Clarify & Open Points',
      accent: '#a33d15',
      lines: ['Questions to Send', '[MISS] Exact launch date?', '[MISS] Payment gateway?', '[WARN] Define “modern”', '[MISS] Who provides copy?', 'Kept apart from scope', 'until client confirms.'],
      footer: 'STAGE 2 · READY FOR WHATSAPP'
    });
    const briefTex = createSheetTexture({
      header: 'Final Project Brief',
      accent: '#8a5a12',
      lines: ['Client-Ready Folio', '[OK] Confirmed deliverables', '[OK] Verbatim client quotes', '[WARN] Open -> TO BE CONFIRMED', '[OK] Export PDF + Build Prompt', 'Don’t assume.', 'Understand before you build.'],
      footer: 'STAGE 4 · READY TO SHIP'
    });

    const makeCard = (tex, thickness = 0.04) => {
      const geo = new THREE.BoxGeometry(1.75, 2.2, thickness);
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.6 });
      const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.02 });
      const mesh = new THREE.Mesh(geo, [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, edgeMat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const cardRaw = makeCard(rawTex);
    const cardScope = makeCard(scopeTex);
    const cardClarify = makeCard(clarifyTex);
    const cardBrief = makeCard(briefTex, 0.06);
    scene.add(cardRaw, cardScope, cardClarify, cardBrief);

    // Glowing brass verification scanner bar & approval seal
    const scanBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.045, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xe8b55a, emissive: 0xb87a1c, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.85 })
    );
    scene.add(scanBar);

    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 18, 48), brassMat);
    scene.add(sealRing);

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
      smoothP = reducedMotion ? progressRef.current : lerp(smoothP, progressRef.current, 0.075);

      const p1 = THREE.MathUtils.clamp(smoothP / 0.33, 0, 1);
      const p2 = THREE.MathUtils.clamp((smoothP - 0.33) / 0.33, 0, 1);
      const p3 = THREE.MathUtils.clamp((smoothP - 0.66) / 0.34, 0, 1);
      const bob = reducedMotion ? 0 : Math.sin(t * 1.45) * 0.055;

      // Raw sheet starts resting angled above right-center of blotter, rises for scanning
      cardRaw.position.set(
        lerp(1.15, 0.55, p1) - p2 * 2.1,
        lerp(-0.15, 0.22, p1) + bob - p3 * 0.4,
        lerp(0.65, 0.55, p1) - p2 * 1.15
      );
      cardRaw.rotation.set(lerp(-0.32, -0.08, p1), lerp(-0.28, 0.12, p1), 0);

      // Confirmed Scope emerges emerald-lit on left
      cardScope.position.set(
        lerp(0.2, -1.25, p2) * (1 - p3 * 0.72),
        lerp(-0.9, 0.2, p2) - bob * 0.7,
        lerp(-0.85, 0.72, p2) - p3 * 0.4
      );
      cardScope.rotation.set(-0.06, lerp(0.18, 0.14, p2) * (1 - p3), 0);

      // Open Questions splits cleanly right
      cardClarify.position.set(
        lerp(0.6, 1.45, p2) * (1 - p3 * 0.55),
        lerp(-0.9, 0.14, p2) + bob * 0.6,
        lerp(-0.95, 0.65, p2) - p3 * 0.55
      );
      cardClarify.rotation.set(-0.06, lerp(-0.2, -0.22, p2) * (1 - p3 * 0.5), 0);

      // Final Brief rises cleanly to hero foreground
      cardBrief.position.set(0.15, lerp(-1.15, 0.25 + bob * 0.5, p3), lerp(-1.2, 1.15, p3));
      cardBrief.rotation.set(lerp(0.65, -0.04, p3), reducedMotion ? 0 : Math.sin(t * 0.75) * 0.08 * p3, 0);
      cardBrief.scale.setScalar(lerp(0.65, 1.08, p3));

      // Brass scanner sweeps cardRaw during Phase 1->2
      const scanVis = Math.sin(p1 * Math.PI) * (1 - p2 * 0.9);
      scanBar.visible = scanVis > 0.04;
      scanBar.position.set(cardRaw.position.x, cardRaw.position.y + Math.sin(t * 3.0) * 0.95, cardRaw.position.z + 0.15);
      scanBar.rotation.y = cardRaw.rotation.y;

      // Rotating brass seal on Stage 4
      sealRing.visible = p3 > 0.12;
      sealRing.position.set(0.95, -0.5 + bob * 0.5, 1.45);
      sealRing.scale.setScalar(lerp(0.01, 0.85, p3));
      if (!reducedMotion) {
        sealRing.rotation.y = t * 1.15;
        sealRing.rotation.x = Math.sin(t * 0.85) * 0.28;
      }

      // Cinematic camera swoop across the studio desk
      const camX = lerp(-1.2, 0.4, p1) + lerp(0, -0.2, p3) + (reducedMotion ? 0 : pointer.x * 0.4);
      const camY = lerp(2.45, 1.25, smoothP) + (reducedMotion ? 0 : -pointer.y * 0.22);
      const camZ = lerp(6.9, 5.2, p3);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lerp(-0.25, 0.1, smoothP), lerp(-0.35, 0.1, p3), 0.15);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      [woodTex, screenTex, rawTex, scopeTex, clarifyTex, briefTex].forEach((t) => t.dispose());
    };
  }, [theme]);

  return (
    <section id="walkthrough-3d" className="scroll3d-section" ref={trackRef}>
      <div className="scroll3d-sticky">
        <div className="scroll3d-header">
          <div>
            <div className="card-kicker">Interactive 3D Studio Walkthrough</div>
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
              <div ref={canvasHostRef} className="scroll3d-canvas" aria-label="Interactive 3D studio desk walkthrough" />
            )}
            <div className="scroll3d-hint mono">Scroll to tour the desk · Move cursor to orbit</div>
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
