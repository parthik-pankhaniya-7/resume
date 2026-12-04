import * as THREE from 'three';

const labels = ['ringed-planet','double-helix','wave-grid','torus-knot','spiral-galaxy'] as const;

// Shape coordinates, point colors and scroll sequence ported from the original portfolio.
export function mountPortfolioParticles(canvas: HTMLCanvasElement): (() => void) | undefined {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)return;
  // Stable particle positions make refresh, resume and GPU-context recovery look consistent.
  let seed=1736;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50,1,.1,1000);
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
  const c=document.createElement('canvas');c.width=32;c.height=32;
  const ctx=c.getContext('2d');
  if(!ctx){renderer.dispose();return;}
  const gradient=ctx.createRadialGradient(16,16,0,16,16,16);
  gradient.addColorStop(0,'rgba(255,255,255,1)');
  gradient.addColorStop(.32,'rgba(255,255,255,.95)');
  gradient.addColorStop(.68,'rgba(255,255,255,.40)');
  gradient.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,32,32);
  const dot=new THREE.CanvasTexture(c);
  const isMobile = window.innerWidth < 768;
  // Separate particle budgets for desktop and mobile
  const particleCount = isMobile ? 4200 : 9600;

  // Color Palette directly sampled from Image 2:
  // Cobalt Electric Blue, Neon Cyan, Chartreuse Lime, and White Sparks
  const colBlue = new THREE.Color(0.08, 0.28, 0.96);   // Deep electric blue
  const colCyan = new THREE.Color(0.00, 0.94, 1.00);   // Neon cyan
  const colLime = new THREE.Color(0.65, 1.00, 0.02);   // Brilliant chartreuse lime
  const colWhite = new THREE.Color(0.98, 1.00, 1.00);  // Diamond white star

  // 5 Distinct Geometric Patterns:
  // 0: Saturn Ringed Planet with Tilted Accretion Ring (Image 2)
  // 1: Quantum Double Helix (DNA Strands)
  // 2: Undulating Cyber Grid (Horizon Wave)
  // 3: Torus Knot (Celtic 3D Loop)
  // 4: Galactic 4-Arm Spiral Vortex
  const shapes: Float32Array[] = [];
  for (let s = 0; s < 5; s++) {
    shapes.push(new Float32Array(particleCount * 3));
  }

  const colors = new Float32Array(particleCount * 3);

  // ─── SHAPE 0: RINGED PLANET (Saturn System - Image 2) ───
  const sphereCount = Math.floor(particleCount * 0.48);
  const ringCount = Math.floor(particleCount * 0.44);

  // Accretion ring tilt matching Image 2 (slanted from bottom-left to top-right)
  const tiltX = -24.0 * (Math.PI / 180.0);
  const tiltZ = 22.0 * (Math.PI / 180.0);
  const cosTx = Math.cos(tiltX), sinTx = Math.sin(tiltX);
  const cosTz = Math.cos(tiltZ), sinTz = Math.sin(tiltZ);

  // Fibonacci golden spiral constant for uniform spherical particle distribution
  const goldenRatio = (1.0 + Math.sqrt(5.0)) / 2.0;

  // Position the planet harmoniously in the viewport
  const planetOffsetX = isMobile ? 0 : 4.2;
  const planetOffsetY = isMobile ? 2.5 : 0.8;

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const u = i / particleCount;

    // Color distribution sampled from Image 2
    const cChoice = random();
    let pCol: THREE.Color;
    if (i < sphereCount) {
      // Planet sphere: 60% Electric Blue, 26% Neon Cyan, 10% Chartreuse Lime, 4% Diamond White
      pCol = cChoice < 0.60 ? colBlue : (cChoice < 0.86 ? colCyan : (cChoice < 0.96 ? colLime : colWhite));
    } else if (i < sphereCount + ringCount) {
      // Accretion Ring: 48% Chartreuse Lime, 38% Neon Cyan, 10% Diamond White, 4% Electric Blue
      pCol = cChoice < 0.48 ? colLime : (cChoice < 0.86 ? colCyan : (cChoice < 0.96 ? colWhite : colBlue));
    } else {
      // Cosmic Dust: Subtle starry field
      pCol = cChoice < 0.65 ? colBlue : (cChoice < 0.90 ? colCyan : colWhite);
    }

    colors[i3] = pCol.r;
    colors[i3 + 1] = pCol.g;
    colors[i3 + 2] = pCol.b;

    // ── 0. Ringed Planet (Saturn System - Image 2) ──
    if (i < sphereCount) {
      // Fibonacci uniform distribution on sphere
      const phi0 = Math.acos(1.0 - 2.0 * (i + 0.5) / sphereCount);
      const theta0 = 2.0 * Math.PI * i / goldenRatio;
      // Radius with subtle 3D depth layer
      const r0 = 8.5 + (random() - 0.5) * 0.45;
      shapes[0][i3] = planetOffsetX + r0 * Math.sin(phi0) * Math.cos(theta0);
      shapes[0][i3 + 1] = planetOffsetY + r0 * Math.sin(phi0) * Math.sin(theta0);
      shapes[0][i3 + 2] = r0 * Math.cos(phi0);
    } else if (i < sphereCount + ringCount) {
      // Accretion Ring with Cassini Division
      const ringIdx = i - sphereCount;
      const angle0 = (ringIdx / ringCount) * Math.PI * 2.0 * 17.0;
      const rDist = random();
      // Inner Band (11.0 to 14.8), Cassini Gap (14.8 to 15.6), Outer Band (15.6 to 19.8)
      const rRing = (rDist < 0.58) ? (11.2 + rDist * 6.2) : (15.6 + (rDist - 0.58) * 9.8);
      const rx = rRing * Math.cos(angle0);
      const ry = (random() - 0.5) * 0.32;
      const rz = rRing * Math.sin(angle0);

      // Apply 3D rotation matrix for realistic planetary tilt
      const y1 = ry * cosTx - rz * sinTx;
      const z1 = ry * sinTx + rz * cosTx;
      const x2 = rx * cosTz - y1 * sinTz;
      const y2 = rx * sinTz + y1 * cosTz;

      shapes[0][i3] = planetOffsetX + x2;
      shapes[0][i3 + 1] = planetOffsetY + y2;
      shapes[0][i3 + 2] = z1;
    } else {
      // Distant star field
      shapes[0][i3] = (random() - 0.5) * 80.0;
      shapes[0][i3 + 1] = (random() - 0.5) * 60.0;
      shapes[0][i3 + 2] = (random() - 0.5) * 45.0;
    }

    // ── 1. Double Helix (DNA Strands) ──
    const t1 = (u - 0.5) * 42.0;
    const strand = (i % 2 === 0) ? 0 : Math.PI;
    const isRung = (i % 7 === 0);
    const helixR = 7.2;
    if (isRung) {
      const rungFactor = (random() - 0.5) * 2.0;
      shapes[1][i3] = t1 * 0.95;
      shapes[1][i3 + 1] = Math.sin(t1 * 0.32) * helixR * rungFactor;
      shapes[1][i3 + 2] = Math.cos(t1 * 0.32) * helixR * rungFactor;
    } else {
      shapes[1][i3] = t1 * 0.95 + (random() - 0.5) * 0.35;
      shapes[1][i3 + 1] = Math.sin(t1 * 0.32 + strand) * helixR + (random() - 0.5) * 0.35;
      shapes[1][i3 + 2] = Math.cos(t1 * 0.32 + strand) * helixR + (random() - 0.5) * 0.35;
    }

    // ── 2. Undulating Cyber Wave Grid ──
    const cols = 110;
    const gridX = ((i % cols) / cols - 0.5) * 56.0;
    const gridZ = (Math.floor(i / cols) / (particleCount / cols) - 0.5) * 52.0;
    const waveY = Math.sin(gridX * 0.22) * 3.2 + Math.cos(gridZ * 0.22) * 3.2;
    shapes[2][i3] = gridX + (random() - 0.5) * 0.3;
    shapes[2][i3 + 1] = -7.5 + waveY + (random() - 0.5) * 0.3;
    shapes[2][i3 + 2] = gridZ;

    // ── 3. Torus Knot (p=2, q=3) ──
    const phiKnot = u * Math.PI * 2.0 * 2.0;
    const rKnot = 9.2 + 3.8 * Math.cos(3.0 * phiKnot);
    shapes[3][i3] = rKnot * Math.cos(2.0 * phiKnot) + (random() - 0.5) * 0.5;
    shapes[3][i3 + 1] = (rKnot * Math.sin(2.0 * phiKnot) * 0.8) + (random() - 0.5) * 0.5;
    shapes[3][i3 + 2] = (4.6 * Math.sin(3.0 * phiKnot)) + (random() - 0.5) * 0.5;

    // ── 4. Galactic Spiral Vortex (Milky Way) ──
    const arm = i % 4;
    const rGal = Math.sqrt(u) * 23.5;
    const angleGal = u * Math.PI * 7.2 + arm * (Math.PI / 2.0);
    shapes[4][i3] = rGal * Math.cos(angleGal) + (random() - 0.5) * 0.5;
    shapes[4][i3 + 1] = (random() - 0.5) * 2.0 + Math.sin(rGal * 0.38) * 1.4;
    shapes[4][i3 + 2] = rGal * Math.sin(angleGal) + (random() - 0.5) * 0.5;
  }

  const positions=new Float32Array(shapes[0]);
  const geometry=new THREE.BufferGeometry();
  const attr=new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',attr);
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const material=new THREE.PointsMaterial({
    size:isMobile ? .17 : .18, map:dot, transparent:true,opacity:.95,
    vertexColors:true, blending:THREE.AdditiveBlending,depthWrite:false,
  });
  const particleSystem=new THREE.Points(geometry,material);
  particleSystem.frustumCulled=false;
  scene.add(particleSystem);
  const listeners=new AbortController();
  const passive={passive:true,signal:listeners.signal};
  const pointer=matchMedia('(pointer: fine)');
  const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
  let mouseX=0,mouseY=0,targetX=0,targetY=0,target=0,progress=0;
  let lastFrame=0,frame=0,elapsed=0,lost=false;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;canvas.dataset['render']='idle';}
  function schedule(){
    if(!frame&&!document.hidden&&!lost)frame=requestAnimationFrame(animate);
  }
  function wake(){
    if(document.hidden||lost)return;
    canvas.dataset['render']='active';schedule();
  }
  function updateScroll(){
    const available=document.documentElement.scrollHeight-window.innerHeight;
    target=available>0?Math.min(1,Math.max(0,window.scrollY/available)):0;
    wake();
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;
    camera.position.z=camera.aspect<1?45:30;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,w<768?1.25:1.6));
    renderer.setSize(w,h,false);
    updateScroll();
  }
  function animate(now:number){
    frame=0;
    if(document.hidden||lost){stop();return;}
    const dt=lastFrame?now-lastFrame:16.7;
    if(lastFrame&&dt<(window.innerWidth<768?31:16)){schedule();return;}
    lastFrame=now;
    const step=Math.min(dt/1000,.05);
    elapsed+=step;
    const smooth=1-Math.exp(-7*step);
    progress=mix(progress,target,smooth);
    mouseX=mix(mouseX,targetX,smooth);
    mouseY=mix(mouseY,targetY,smooth);
    const scaled=progress*4,start=Math.min(4,Math.floor(scaled)),end=Math.min(start+1,4);
    const local=scaled-start,blend=local*local*(3-2*local);
    const a=shapes[start],b=shapes[end];
    const amp=.12+Math.sin(elapsed*.8)*.04;
    for(let i=0;i<particleCount;i++){
      const j=i*3;
      const wave=Math.sin(elapsed*1.3+i*.015)*amp;
      positions[j]=mix(a[j],b[j],blend)+wave;
      positions[j+1]=mix(a[j+1],b[j+1],blend)+Math.cos(elapsed*1.1+i*.012)*amp;
      positions[j+2]=mix(a[j+2],b[j+2],blend)+wave*.5;
    }
    attr.needsUpdate=true;
    particleSystem.rotation.y=progress*Math.PI*1.3 + Math.sin(elapsed*.38)*.17;
    particleSystem.rotation.x=Math.sin(progress*Math.PI)*.06+mouseY*.16;
    particleSystem.rotation.z=mouseX*.14;
    camera.position.x=mouseX*1.2;
    camera.position.y=mouseY*.85;
    camera.lookAt(0,0,0);
    try{renderer.render(scene,camera);}catch{
      lost=true;canvas.dataset['motion']='static';stop();return;
    }
    const label=labels[Math.round(scaled)];
    if(canvas.dataset['shape']!==label)canvas.dataset['shape']=label;
    // Keep the particles breathing in a visible tab even when the visitor stops scrolling.
    // Scroll still determines the silhouette; this small rotation is purely ambient.
    schedule();
  }
  window.addEventListener('scroll',updateScroll,passive);
  window.addEventListener('resize',resize,passive);
  window.addEventListener('pageshow',resize,passive);
  window.addEventListener('pointermove',event=>{
    if(!pointer.matches||event.pointerType==='touch')return;
    targetX=event.clientX/window.innerWidth*2-1;
    targetY=1-event.clientY/window.innerHeight*2;
    wake();
  },passive);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else resize();},passive);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();canvas.dataset['motion']='static';},{signal:listeners.signal});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;canvas.dataset['motion']='webgl';resize();},{signal:listeners.signal});
  const observer=new ResizeObserver(updateScroll);observer.observe(document.body);
  canvas.dataset['motion']='webgl';
  resize();progress=target;
  return ()=>{
    stop();listeners.abort();observer.disconnect();
    scene.remove(particleSystem);geometry.dispose();material.dispose();dot.dispose();renderer.dispose();
    delete canvas.dataset['shape'];canvas.dataset['motion']='static';
  };
}
