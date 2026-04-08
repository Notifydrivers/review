"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// ─── Car background image (served from /public) ─────────────────────────────────
const CAR_IMAGE_SRC = "/car-bg.webp";


export default function PageContent() {
  const router = useRouter();

  // ── 1. Reveal animations ──────────────────────────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );
    document.querySelectorAll<HTMLElement>(".reveal:not(.visible)").forEach((el) => observer.observe(el));
    const timer = setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.visible)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("visible");
      });
    }, 80);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, []);

  // ── 2. Car parallax — vertical crossover (scroll + cursor) ───────────────
  useEffect(() => {
    const car       = document.getElementById("heroCarMain");
    const phones    = document.getElementById("heroPhones");
    const carGlow   = document.getElementById("heroCarGlow");
    const carShadow = document.getElementById("heroCarShadow");
    if (!car) return;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      car.style.transform = "translateY(0) scale(1)";
      car.style.opacity   = "0.92";
      if (phones) { phones.style.transform = "none"; phones.style.opacity = "1"; }
      return;
    }

    let my = 0, raf = false, scrollP = 0;

    function render() {
      raf = false;
      const p       = scrollP;
      const cursorY = isMobile ? 0 : my * 15;
      const carY    = (1 - p) * 60;
      const carOp   = p * 0.95;
      const carSc   = 1.1 - p * 0.1;

      car!.style.transform = `translateY(${carY + cursorY}%) scale(${carSc})`;
      car!.style.opacity   = String(carOp);

      if (phones) {
        phones.style.transform = `translateY(${p * -80 + cursorY * -0.5}%) scale(${1 - p * 0.3})`;
        phones.style.opacity   = String(Math.max(0, 1 - p));
      }
      if (carGlow) {
        carGlow.style.transform = `translateY(${(1 - p) * 40 + cursorY * 0.8}%)`;
        carGlow.style.opacity   = String(p * 0.12);
      }
      if (carShadow) {
        carShadow.style.transform = `translateY(${(1 - p) * 30}%) scaleX(${0.6 + p * 0.4})`;
        carShadow.style.opacity   = String(p * 0.15);
      }
    }

    function onMouseMove(e: MouseEvent) {
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) { requestAnimationFrame(render); raf = true; }
    }

    function onScroll() {
      scrollP = Math.min(window.scrollY / 500, 1);
      if (!raf) { requestAnimationFrame(render); raf = true; }
    }

    if (!isMobile) document.addEventListener("mousemove", onMouseMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    // Initialise to current scroll position
    scrollP = Math.min(window.scrollY / 500, 1);
    requestAnimationFrame(render);
    raf = true;

    return () => {
      if (!isMobile) document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // ── 3. Live UK map canvas animation ──────────────────────────────────────
  useEffect(() => {
    const canvas = document.getElementById("ukMapCanvas") as HTMLCanvasElement | null;
    const wrap   = document.getElementById("ukMapWrap") as HTMLElement | null;
    const tiltEl = document.getElementById("ukMapTilt") as HTMLElement | null;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d")!;
    let dpr      = window.devicePixelRatio || 1;
    let W = 0, H = 0;
    let isMobile = window.matchMedia("(max-width:768px)").matches;
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    // UK & NI coastline outlines (normalised 0–1)
    const ukCoast: [number,number][] = [[.30,.01],[.35,.00],[.40,.01],[.45,.01],[.49,.01],[.52,.03],[.53,.05],[.50,.08],[.48,.10],[.52,.11],[.57,.14],[.59,.18],[.53,.22],[.50,.25],[.52,.27],[.50,.29],[.48,.31],[.52,.31],[.56,.31],[.60,.33],[.63,.38],[.64,.42],[.68,.47],[.72,.48],[.76,.50],[.78,.54],[.77,.57],[.80,.60],[.84,.63],[.83,.66],[.87,.67],[.92,.68],[.97,.70],[.98,.71],[.95,.74],[.93,.77],[.90,.80],[.88,.82],[.93,.83],[.94,.84],[.93,.86],[.88,.88],[.86,.89],[.79,.90],[.72,.90],[.69,.90],[.64,.90],[.61,.91],[.56,.92],[.51,.91],[.48,.91],[.45,.91],[.42,.93],[.39,.95],[.34,.96],[.28,.97],[.23,.98],[.25,.97],[.30,.95],[.35,.92],[.39,.88],[.39,.86],[.44,.85],[.50,.85],[.52,.83],[.50,.82],[.48,.82],[.42,.82],[.36,.81],[.31,.80],[.33,.78],[.33,.75],[.36,.73],[.39,.72],[.36,.68],[.33,.65],[.34,.63],[.37,.61],[.38,.59],[.45,.59],[.50,.60],[.51,.57],[.52,.53],[.48,.50],[.47,.47],[.49,.45],[.51,.43],[.47,.41],[.44,.40],[.40,.38],[.36,.36],[.34,.37],[.33,.34],[.32,.32],[.28,.30],[.25,.26],[.29,.22],[.24,.19],[.17,.16],[.22,.12],[.28,.09],[.30,.05],[.30,.01]];
    const niCoast: [number,number][] = [[.13,.40],[.16,.38],[.19,.37],[.21,.39],[.23,.42],[.21,.47],[.18,.49],[.15,.51],[.10,.51],[.07,.49],[.04,.47],[.06,.44],[.07,.42],[.10,.40],[.13,.40]];
    const cities = [
      {name:"London",x:.79,y:.82,r:2.0,sx:0,sy:0},{name:"Manchester",x:.58,y:.59,r:1.5,sx:0,sy:0},
      {name:"Birmingham",x:.62,y:.70,r:1.5,sx:0,sy:0},{name:"Edinburgh",x:.48,y:.31,r:1.4,sx:0,sy:0},
      {name:"Glasgow",x:.38,y:.32,r:1.3,sx:0,sy:0},{name:"Bristol",x:.52,y:.85,r:1.2,sx:0,sy:0},
      {name:"Leeds",x:.64,y:.57,r:1.2,sx:0,sy:0},{name:"Liverpool",x:.50,y:.60,r:1.2,sx:0,sy:0},
      {name:"Cardiff",x:.48,y:.82,r:1.1,sx:0,sy:0},{name:"Newcastle",x:.64,y:.42,r:1.1,sx:0,sy:0},
      {name:"Sheffield",x:.65,y:.61,r:1.0,sx:0,sy:0},{name:"Nottingham",x:.69,y:.66,r:1.0,sx:0,sy:0},
      {name:"Southampton",x:.66,y:.90,r:.9,sx:0,sy:0},{name:"Aberdeen",x:.59,y:.18,r:.9,sx:0,sy:0},
      {name:"Cambridge",x:.80,y:.76,r:.9,sx:0,sy:0},{name:"Oxford",x:.67,y:.81,r:.9,sx:0,sy:0},
      {name:"Brighton",x:.79,y:.90,r:.8,sx:0,sy:0},{name:"Norwich",x:.93,y:.70,r:.8,sx:0,sy:0},
    ];
    const liveEvents = [
      {from:"London",to:"London",msg:"Driveway blocked",urgent:false},
      {from:"Manchester",to:"Manchester",msg:"Lights left on",urgent:false},
      {from:"Edinburgh",to:"Edinburgh",msg:"Blocking disabled bay",urgent:false},
      {from:"Birmingham",to:"Birmingham",msg:"Blocking fire exit",urgent:true},
      {from:"Bristol",to:"Bristol",msg:"Double-parked",urgent:false},
      {from:"Leeds",to:"Sheffield",msg:"Breakdown on A1",urgent:true},
      {from:"Liverpool",to:"Manchester",msg:"QR scanned",urgent:false},
      {from:"Glasgow",to:"Edinburgh",msg:"Blocked driveway",urgent:false},
      {from:"Cardiff",to:"Cardiff",msg:"Headlights left on",urgent:false},
      {from:"Newcastle",to:"Newcastle",msg:"Resident scan",urgent:false},
    ];

    let eventIdx = 0;
    let DOT_SP   = isMobile ? 10 : 7;
    type Dot   = { x:number; y:number; bA:number; sz:number; tS:number; tP:number };
    type Pulse = { x:number; y:number; radius:number; maxR:number; alpha:number; color:string };
    type Arc   = { x1:number; y1:number; x2:number; y2:number; progress:number; speed:number; hue:number };
    let dots: Dot[] = [], pulses: Pulse[] = [], arcs: Arc[] = [];

    function pip(px: number, py: number, po: [number,number][]) {
      let ins = false;
      for (let i = 0, j = po.length - 1; i < po.length; j = i++) {
        const xi = po[i][0], yi = po[i][1], xj = po[j][0], yj = po[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }

    function resize() {
      const r = wrap!.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas!.width  = W * dpr; canvas!.height = H * dpr;
      canvas!.style.width  = W + "px"; canvas!.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      genDots();
    }

    function genDots() {
      dots = [];
      let mH = H * .90, mW = mH * .655;
      if (mW > W * .85) { mW = W * .85; mH = mW / .655; }
      const mX = (W - mW) / 2, mY = (H - mH) / 2;
      for (let gx = 0; gx < mW; gx += DOT_SP) {
        for (let gy = 0; gy < mH; gy += DOT_SP) {
          const nx = gx / mW, ny = gy / mH;
          if (pip(nx, ny, ukCoast) || pip(nx, ny, niCoast)) {
            dots.push({ x: mX+gx+(Math.random()-.5)*1.5, y: mY+gy+(Math.random()-.5)*1.5,
              bA: .18+Math.random()*.22, sz: .8+Math.random()*.7,
              tS: .4+Math.random()*1.5,  tP: Math.random()*Math.PI*2 });
          }
        }
      }
      cities.forEach((c) => { c.sx = mX + c.x * mW; c.sy = mY + c.y * mH; });
    }

    function findCity(n: string) {
      return cities.find((c) => c.name === n) ?? cities[0];
    }

    function triggerScan() {
      const ev = liveEvents[eventIdx % liveEvents.length]; eventIdx++;
      const fc = findCity(ev.from), tc = findCity(ev.to);
      pulses.push({ x:fc.sx, y:fc.sy, radius:0, maxR:28+Math.random()*18, alpha:.5, color:ev.urgent?"220,38,38":"73,72,209" });
      if (ev.from !== ev.to) {
        const t1 = setTimeout(() => {
          arcs.push({ x1:fc.sx,y1:fc.sy, x2:tc.sx,y2:tc.sy, progress:0, speed:.012+Math.random()*.008, hue:ev.urgent?0:241 });
          const t2 = setTimeout(() => { pulses.push({ x:tc.sx,y:tc.sy,radius:0,maxR:22,alpha:.4,color:"34,197,94" }); }, 1100);
          scanTimeouts.push(t2);
        }, 350);
        scanTimeouts.push(t1);
      } else {
        const t = setTimeout(() => { pulses.push({ x:fc.sx,y:fc.sy,radius:0,maxR:22,alpha:.4,color:"34,197,94" }); }, 800);
        scanTimeouts.push(t);
      }
    }

    function bz(t: number, a: number, cp: number, b: number) {
      const u = 1 - t; return u*u*a + 2*u*t*cp + t*t*b;
    }

    let mouseX = .5, mouseY = .5, curTX = 0, curTY = 0;
    let startTime = performance.now(), playing = true;
    let drawRafId = 0, tiltRafId = 0;

    function draw(ts: number) {
      if (!playing) { drawRafId = requestAnimationFrame(draw); return; }
      const el = (ts - startTime) / 1000;
      ctx.clearRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W*.5, H*.45, 0, W*.5, H*.45, W*.45);
      glow.addColorStop(0, "rgba(73,72,209,.06)");
      glow.addColorStop(.5, "rgba(146,52,146,.03)");
      glow.addColorStop(1, "rgba(73,72,209,0)");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

      // dots
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const tw = .5 + .5 * Math.sin(el * d.tS + d.tP);
        const a  = d.bA * (.5 + tw * .5);
        const mdx = d.x - mouseX * W, mdy = d.y - mouseY * H;
        const md  = Math.sqrt(mdx*mdx + mdy*mdy);
        const mg  = md < 100 ? (1 - md / 100) * .4 : 0;
        ctx.fillStyle = `rgba(73,72,209,${a + mg})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.sz + mg * 1.5, 0, Math.PI * 2); ctx.fill();
      }

      // cities
      for (let ci = 0; ci < cities.length; ci++) {
        const c = cities[ci];
        ctx.strokeStyle = "rgba(73,72,209,.12)"; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.arc(c.sx, c.sy, 3*c.r+2, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = "rgba(73,72,209,.3)";
        ctx.beginPath(); ctx.arc(c.sx, c.sy, 1.5*c.r, 0, Math.PI*2); ctx.fill();
        if (!isMobile && c.r >= .9) {
          ctx.fillStyle = "rgba(6,29,50,.16)";
          ctx.font = `500 ${8 + c.r}px Inter,sans-serif`;
          ctx.textAlign = "left";
          ctx.fillText(c.name, c.sx + 4*c.r + 2, c.sy + 3);
        }
      }

      // pulses
      for (let p = pulses.length - 1; p >= 0; p--) {
        const pu = pulses[p];
        pu.radius += 1; pu.alpha -= .008;
        if (pu.alpha <= 0 || pu.radius > pu.maxR) { pulses.splice(p, 1); continue; }
        ctx.strokeStyle = `rgba(${pu.color},${pu.alpha})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.radius, 0, Math.PI*2); ctx.stroke();
      }

      // arcs
      for (let ai = arcs.length - 1; ai >= 0; ai--) {
        const ar = arcs[ai];
        ar.progress += ar.speed;
        if (ar.progress > 1.4) { arcs.splice(ai, 1); continue; }
        const dx = ar.x2-ar.x1, dy = ar.y2-ar.y1, dist = Math.sqrt(dx*dx+dy*dy);
        const cpx = (ar.x1+ar.x2)/2 - dy*.3, cpy = (ar.y1+ar.y2)/2 - Math.abs(dx)*.2 - dist*.12;
        const tS = Math.max(0, ar.progress-.35), tE = Math.min(ar.progress, 1);
        if (tE > tS) {
          ctx.beginPath();
          for (let s = 0; s <= 28; s++) {
            let t = tS + (tE-tS) * (s/28); if (t > 1) t = 1;
            const bx = bz(t,ar.x1,cpx,ar.x2), by = bz(t,ar.y1,cpy,ar.y2);
            if (s === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
          }
          const arcA = ar.progress > 1 ? Math.max(0, 1-(ar.progress-1)*2.5) : .6;
          ctx.strokeStyle = `hsla(${ar.hue},65%,55%,${arcA})`; ctx.lineWidth = 2; ctx.stroke();
          if (ar.progress <= 1) {
            const hx = bz(Math.min(ar.progress,1),ar.x1,cpx,ar.x2);
            const hy = bz(Math.min(ar.progress,1),ar.y1,cpy,ar.y2);
            ctx.fillStyle = `hsla(${ar.hue},75%,55%,.85)`;
            ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, Math.PI*2); ctx.fill();
          }
        }
      }

      drawRafId = requestAnimationFrame(draw);
    }

    function tickTilt() {
      const tx = (mouseX - .5) * 10, ty = (mouseY - .5) * -6;
      curTX += (tx - curTX) * .05; curTY += (ty - curTY) * .05;
      if (tiltEl) tiltEl.style.transform = `rotateX(${6 + curTY}deg) rotateY(${curTX}deg)`;
      tiltRafId = requestAnimationFrame(tickTilt);
    }

    function onMapMouseMove(e: MouseEvent) {
      const r = wrap!.getBoundingClientRect();
      mouseX = (e.clientX - r.left) / r.width;
      mouseY = (e.clientY - r.top)  / r.height;
    }
    function onMapMouseLeave() { mouseX = .5; mouseY = .5; }

    if (!isMobile) {
      wrap.addEventListener("mousemove",  onMapMouseMove);
      wrap.addEventListener("mouseleave", onMapMouseLeave);
    }

    resize();
    drawRafId = requestAnimationFrame(draw);
    tiltRafId = requestAnimationFrame(tickTilt);

    const scanTimeouts: ReturnType<typeof setTimeout>[] = [];
    const intervalId = setInterval(triggerScan, 2600);
    scanTimeouts.push(setTimeout(triggerScan,  600));
    scanTimeouts.push(setTimeout(triggerScan, 1400));

    function onResize() {
      dpr      = window.devicePixelRatio || 1;
      isMobile = window.matchMedia("(max-width:768px)").matches;
      DOT_SP   = isMobile ? 10 : 7;
      resize();
    }
    window.addEventListener("resize", onResize);

    const mapObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        playing = e.isIntersecting;
        if (e.isIntersecting) startTime = performance.now();
      }),
      { threshold: 0 }
    );
    mapObs.observe(wrap);

    return () => {
      cancelAnimationFrame(drawRafId);
      cancelAnimationFrame(tiltRafId);
      clearInterval(intervalId);
      scanTimeouts.forEach(clearTimeout);
      window.removeEventListener("resize", onResize);
      if (!isMobile) {
        wrap!.removeEventListener("mousemove",  onMapMouseMove);
        wrap!.removeEventListener("mouseleave", onMapMouseLeave);
      }
      mapObs.disconnect();
    };
  }, []);

  // ── 4. Problem card icon entrance ─────────────────────────────────────────
  useEffect(() => {
    const icons = document.querySelectorAll<HTMLElement>(".icon-3d-wrap");
    if (!icons.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("icon-entered"); obs.unobserve(e.target); }
        });
      },
      { threshold: 0.3 }
    );
    icons.forEach((icon) => obs.observe(icon));
    return () => obs.disconnect();
  }, []);
// ── 5. Animated stat counters on scroll ───────────────────────────────────
  useEffect(() => {
    const stats = document.querySelectorAll<HTMLElement>("[data-target]");
    if (!stats.length) return;

    const animateCounter = (el: HTMLElement) => {
      const target  = parseInt(el.dataset.target ?? "0", 10);
      const suffix  = el.dataset.suffix ?? "";
      if (target === 0) { el.textContent = "0" + suffix; return; }
      const duration = 1800;
      const start    = performance.now();

      const tick = (now: number) => {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased    = 1 - Math.pow(1 - progress, 3);
        const current  = Math.floor(eased * target);
        el.textContent = current + (progress === 1 ? suffix : "+");
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCounter(e.target as HTMLElement);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    stats.forEach((stat) => obs.observe(stat));
    return () => obs.disconnect();
  }, []);
  return (
    <>

      <div className="page active" id="page-home">

        {/* ════════════════════════════════════════════════════════ HERO */}
        <section className="relative pt-20 pb-32 md:pt-24 md:pb-40 overflow-hidden bg-surface">
          {/* background blobs */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full node-mesh opacity-50" />
            <div className="absolute top-1/4 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[160px] animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-tertiary/10 rounded-full blur-[140px]" />
          </div>

          {/* ── Cinematic car background ── */}
          <div className="hero-car-bg" id="heroCarBg">
            <div className="hero-car-glow"       id="heroCarGlow" />
            <div className="hero-car-ambient" />
            <div className="hero-car-reflection"  id="heroCarReflection" />
            <div className="hero-car-shadow"      id="heroCarShadow" />
            <div className="hero-car-container"   id="heroCarMain">
              <div className="hero-car-light-sweep" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={CAR_IMAGE_SRC}
                alt=""
                aria-hidden={true}
                loading="eager"
                crossOrigin="anonymous"
              />
            </div>
          </div>

          {/* ── Hero content ── */}
          <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
              {/* Left: copy */}
              <div>
                <div className="hero-anim ha1 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary text-[10px] font-extrabold mb-8 tracking-[0.2em] uppercase font-label">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  Launching in the UK
                </div>
                <h1 className="hero-anim ha2 text-5xl md:text-7xl lg:text-8xl font-black tracking-[-0.04em] text-on-background leading-[0.95] mb-8">
                  Every vehicle.<br />
                  <span className="text-gradient">Now reachable.</span>
                </h1>
                <p className="hero-anim ha3 text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-lg mb-12 font-medium opacity-90">
                  AI-powered QR alerts that de-escalate conflict, handle emergencies, and keep UK roads safer — no app needed.
                </p>
                <div className="hero-anim ha4 flex flex-wrap items-center gap-4 md:gap-6 mb-10">
                  <button
                    onClick={() => router.push("/signup")}
                    className="luminous-gradient text-white px-8 md:px-10 py-4 md:py-5 rounded-full text-base md:text-lg font-bold shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 active:scale-95 transition-all duration-300"
                  >
                    Join the Waitlist
                  </button>
                  <a
                    onClick={() => router.push("/product#how-it-works")}
                    className="cursor-pointer px-8 md:px-10 py-4 md:py-5 rounded-full text-base md:text-lg font-bold border border-outline-variant/30 glass-panel hover:bg-white hover:border-primary/20 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex items-center gap-3"
                  >
                    <span className="material-symbols-outlined text-primary">play_circle</span>
                    See How It Works
                  </a>
                </div>
                <div className="hero-anim ha5 flex flex-wrap items-center gap-5 text-sm text-on-surface-variant font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-safe text-lg">check_circle</span>Free to register
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-safe text-lg">check_circle</span>No scanner app
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-safe text-lg">check_circle</span>GDPR compliant
                  </span>
                </div>
              </div>

              {/* Right: phone mockups */}
              <div
                className="relative hidden lg:flex items-end justify-center gap-5"
                id="heroPhones"
                style={{
                  willChange: "transform,opacity",
                  transition: "transform .6s cubic-bezier(.22,1,.36,1),opacity .6s",
                  transform: "translateY(0) scale(1)",
                  opacity: 1,
                }}
              >
                {/* Scanner phone */}
                <div className="w-[240px] h-[480px] rounded-[2.5rem] bg-on-background p-2 shadow-[0_25px_80px_rgba(0,0,0,0.3)] -rotate-3 mb-8 relative">
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-on-background rounded-b-2xl z-10" />
                  <div className="w-full h-full rounded-[2rem] bg-[#1e293b] overflow-hidden">
                    <div className="pt-10 px-4">
                      <p className="text-[10px] text-slate-500 text-center mb-3">notifydriver.co.uk/alert</p>
                      <p className="text-sm font-bold text-white text-center mb-4">What's happening?</p>
                      <div className="space-y-2">
                        <div className="px-3 py-2.5 rounded-lg bg-primary/15 border border-primary/30 text-xs font-semibold text-[#c1c1ff]">Blocking driveway</div>
                        <div className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-400">Lights left on</div>
                        <div className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-400">Emergency</div>
                      </div>
                      <div className="mt-4 px-3 py-2.5 rounded-lg bg-white/5 border border-dashed border-white/10 text-center text-[11px] text-slate-500">
                        <span className="material-symbols-outlined text-sm align-middle mr-1">photo_camera</span>Take a photo instead
                      </div>
                    </div>
                  </div>
                </div>

                {/* Driver phone */}
                <div className="w-[200px] h-[400px] rounded-[2.5rem] bg-on-background p-2 shadow-[0_25px_80px_rgba(0,0,0,0.3)] rotate-3 relative">
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-on-background rounded-b-2xl z-10" />
                  <div className="w-full h-full rounded-[2rem] bg-[#1e293b] overflow-hidden">
                    <div className="pt-10 px-4">
                      <p className="text-[10px] text-slate-500 text-center mb-3">WhatsApp</p>
                      <div className="p-3 rounded-xl rounded-bl-sm bg-primary/10 border border-primary/20 mb-3">
                        <p className="text-[9px] text-[#c1c1ff] font-bold mb-1.5">🚗 NotifyDrivers Alert</p>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Hi, your vehicle is blocking access to a driveway. Could you move it when possible? Thanks.</p>
                      </div>
                      <p className="text-[10px] text-slate-500 mb-2">Quick replies:</p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-300">On my way, 2 mins</span>
                        <span className="px-2.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-300">Moving it now</span>
                        <span className="px-2.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-300">Be there in 10</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════ TRUST BAR */}
        <section className="bg-surface-container-low py-16 border-y border-outline-variant/5">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-4">
              <div className="text-center reveal">
                <span className="material-symbols-outlined text-3xl text-primary mb-2">flag</span>
                <p className="text-sm font-bold">Built for the UK</p>
                <p className="text-[11px] text-on-surface-variant mt-1">UK roads, laws &amp; communities</p>
              </div>
              <div className="text-center reveal rd1">
                <span className="material-symbols-outlined text-3xl text-primary mb-2">auto_awesome</span>
                <p className="text-sm font-bold">AI-Powered</p>
                <p className="text-[11px] text-on-surface-variant mt-1">Every message moderated by AI</p>
              </div>
              <div className="text-center reveal rd2">
                <span className="material-symbols-outlined text-3xl text-primary mb-2">phone_iphone</span>
                <p className="text-sm font-bold">No App Required</p>
                <p className="text-[11px] text-on-surface-variant mt-1">Scanner just points their camera</p>
              </div>
              <div className="text-center reveal rd3">
                <span className="material-symbols-outlined text-3xl text-primary mb-2">lock</span>
                <p className="text-sm font-bold">Privacy First</p>
                <p className="text-[11px] text-on-surface-variant mt-1">GDPR-by-design, anonymous</p>
              </div>
              <div className="text-center col-span-2 md:col-span-1 reveal rd4">
                <span className="material-symbols-outlined text-3xl text-emergency mb-2">emergency</span>
                <p className="text-sm font-bold">Emergency Ready</p>
                <p className="text-[11px] text-on-surface-variant mt-1">AI triage with urgent routing</p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════ PROBLEM */}
        <section className="py-14 md:py-18">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <div className="reveal font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">The Problem</div>
                <h2 className="reveal text-4xl md:text-5xl font-extrabold tracking-tight mb-4">The Invisible Communication Gap</h2>
                <p className="reveal text-on-surface-variant text-lg leading-relaxed">
                  40 million UK vehicles with no anonymous contact method. Inconsiderate parking causes daily disruption to millions. There's no fast, safe, non-confrontational way to reach a driver in urgent situations.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                <div className="reveal p-6 md:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/10 shadow-sm">
                  <div className="text-4xl md:text-5xl font-extrabold text-primary mb-2" id="stat40m" data-target="40" data-suffix="M+">0</div>
                  <p className="text-[10px] font-label font-black text-on-surface-variant uppercase tracking-[0.1em]">UK Vehicles Unreachable</p>
                </div>
                <div className="reveal rd1 p-6 md:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/10 shadow-sm">
                  <div className="text-4xl md:text-5xl font-extrabold text-tertiary mb-2" id="stat0" data-target="0" data-suffix="">0</div>
                  <p className="text-[10px] font-label font-black text-on-surface-variant uppercase tracking-[0.1em]">Anonymous Contact Methods</p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" id="problemCards">
              <div className="reveal p-8 bg-surface-container-lowest rounded-[2rem] border border-outline-variant/10 shadow-sm hover:shadow-xl transition-all problem-card" data-tilt="">
                <div className="icon-3d-wrap icon-3d-wrap-base bg-primary/10">
                  <span className="material-symbols-outlined text-3xl text-primary relative z-10">directions_car</span>
                </div>
                <h3 className="text-lg font-bold mb-3">Blocked Driveways</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">You're late for work. Someone's parked across your drive. No way to reach them.</p>
              </div>
              <div className="reveal rd1 p-8 bg-surface-container-lowest rounded-[2rem] border border-outline-variant/10 shadow-sm hover:shadow-xl transition-all problem-card" data-tilt="">
                <div className="icon-3d-wrap icon-3d-wrap-base bg-emergency/10 ie2">
                  <span className="material-symbols-outlined text-3xl text-emergency relative z-10">local_fire_department</span>
                </div>
                <h3 className="text-lg font-bold mb-3">Fire Exit Access</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">A vehicle blocks a fire exit or ambulance bay. Minutes matter.</p>
              </div>
              <div className="reveal rd2 p-8 bg-surface-container-lowest rounded-[2rem] border border-outline-variant/10 shadow-sm hover:shadow-xl transition-all problem-card" data-tilt="">
                <div className="icon-3d-wrap icon-3d-wrap-base bg-urgent/10 ie3">
                  <span className="material-symbols-outlined text-3xl text-urgent relative z-10">warning</span>
                </div>
                <h3 className="text-lg font-bold mb-3">Dangerous Breakdowns</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">A car on a blind bend. Drivers can see the danger but can't warn the owner safely.</p>
              </div>
              <div className="reveal rd3 p-8 bg-surface-container-lowest rounded-[2rem] border border-outline-variant/10 shadow-sm hover:shadow-xl transition-all problem-card" data-tilt="">
                <div className="icon-3d-wrap icon-3d-wrap-base bg-tertiary/10 ie4">
                  <span className="material-symbols-outlined text-3xl text-tertiary relative z-10">sentiment_dissatisfied</span>
                </div>
                <h3 className="text-lg font-bold mb-3">Conflict &amp; Confrontation</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">Notes lead to arguments. Knocking escalates. No calm, anonymous middle ground.</p>
              </div>
            </div>

            <div className="text-center mt-8 reveal">
              <a
                onClick={() => router.push("/product")}
                className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all cursor-pointer"
              >
                See how we solve this <span className="material-symbols-outlined">arrow_forward</span>
              </a>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════ LIVE UK MAP SIMULATION */}
        <section className="py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="uk-map-shell rounded-[2.5rem] md:rounded-[3rem] px-6 py-10 md:px-10 md:py-14">
              <div className="relative z-10 grid lg:grid-cols-[0.96fr_1.04fr] gap-10 lg:gap-14 items-center">

                {/* Left: copy */}
                <div style={{ maxWidth: "34rem" }}>
                  <div className="reveal font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">Live across the UK</div>
                  <h2 className="reveal text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.02] mb-5">
                    Scan events happening{" "}
                    <span className="text-gradient">right now, nationwide.</span>
                  </h2>
                  <p className="reveal text-on-surface-variant text-lg leading-relaxed mb-8 max-w-xl">
                    Every pulse is a blocked driveway resolved. Every arc is an AI-moderated message reaching a driver.
                  </p>
                  <div className="grid gap-4 mb-8">
                    <div className="reveal live-stat-line">
                      <div className="icon-3d-wrap-base bg-primary/10">
                        <span className="material-symbols-outlined text-primary relative z-10">qr_code_scanner</span>
                      </div>
                      <div>
                        <h3>Instant QR scan — no app needed</h3>
                        <p>Someone spots the sticker, points their camera, and the system fires within a second.</p>
                      </div>
                    </div>
                    <div className="reveal rd1 live-stat-line">
                      <div className="icon-3d-wrap-base bg-tertiary/10">
                        <span className="material-symbols-outlined text-tertiary relative z-10">auto_awesome</span>
                      </div>
                      <div>
                        <h3>AI softens every message</h3>
                        <p>Aggressive tone gets rewritten. Emergencies get fast-tracked.</p>
                      </div>
                    </div>
                    <div className="reveal rd2 live-stat-line">
                      <div className="icon-3d-wrap-base bg-safe/10">
                        <span className="material-symbols-outlined text-safe relative z-10">mark_chat_read</span>
                      </div>
                      <div>
                        <h3>Driver notified via SMS or WhatsApp</h3>
                        <p>Quick-reply options included. Resolved in under a minute.</p>
                      </div>
                    </div>
                  </div>
                  <div className="reveal rd3 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => router.push("/product#how-it-works")}
                      className="luminous-gradient text-white px-7 py-4 rounded-full text-sm font-bold shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all btn-premium"
                    >
                      Explore the product flow
                    </button>
                    <div className="inline-flex items-center gap-2 text-on-surface-variant text-sm font-semibold">
                      <span className="material-symbols-outlined text-base text-primary">touch_app</span>
                      Move cursor over the map
                    </div>
                  </div>
                </div>

                {/* Right: canvas map */}
                <div className="reveal rd2 relative">
                  <div className="uk-map-inner" id="ukMapWrap">
                    <div className="uk-map-tilt" id="ukMapTilt">
                      <canvas id="ukMapCanvas" />
                    </div>
                    <div className="uk-map-badge">
                      <span className="uk-map-badge-dot" /> Live simulation
                    </div>
                    <div className="uk-map-stats">
                      <div className="uk-map-stat"><strong>Real-time</strong></div>
                      <div className="uk-map-stat"><strong>40M+</strong> vehicles</div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
