// hellBoost — página de vendas. Tudo funciona sem as bibliotecas (Lenis/GSAP): elas só deixam mais suave.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------------------------------------------------------- botões de compra -> direct do Instagram
  // O Instagram não aceita mensagem pronta no link, então o clique copia a mensagem e o cliente só cola no direct.
  const insta = window.HB_INSTA || "hellboostpc";
  const toast = $("#toast");
  let toastT;
  const aviso = (msg) => {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 5000);
  };
  const copiar = (txt) => {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt).catch(() => {});
    const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove();
  };
  $$("[data-plano]").forEach((a) => {
    const p = a.dataset.plano;
    const txt = p ? `Oi! Vim pelo site e quero comprar o hellBoost ${p}.` : "Oi! Vim pelo site e quero comprar o hellBoost.";
    a.href = `https://ig.me/m/${insta}`;
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", () => { copiar(txt); aviso(`📋 Mensagem copiada! Cole no direct do @${insta} e envie.`); });
  });

  // ---------------------------------------------------------- números que contam
  const conta = (el, ms = 1600) => {
    const a = parseFloat(el.dataset.from || "0"), b = parseFloat(el.dataset.to || el.textContent), dec = +(el.dataset.dec || 0);
    const t0 = performance.now();
    const tick = (n) => {
      const p = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (a + (b - a) * e).toFixed(dec).replace(".", ",");
      if (p < 1) requestAnimationFrame(tick);
    };
    if (reduce) { el.textContent = b.toFixed(dec).replace(".", ","); return; }
    requestAnimationFrame(tick);
  };
  $$("[data-hero]").forEach((el) => setTimeout(() => conta(el, 1800), 500));

  // ---------------------------------------------------------- demo "veja o hellBoost turbinando"
  const demo = $("#demo");
  if (demo) {
    const steps = $$(".demo-steps li", demo), scrs = $$(".scr", demo), timer = $(".win-timer i", demo), pauseBtn = $(".demo-pause", demo);
    const DUR = 3600;
    let cur = -1, t0 = 0, paused = reduce, visible = false, elapsed = 0;
    const go = (k) => {
      cur = (k + scrs.length) % scrs.length;
      steps.forEach((s, i) => { s.classList.toggle("on", i === cur); s.classList.toggle("done", i < cur); });
      scrs.forEach((s, i) => s.classList.toggle("on", i === cur));
      const s = scrs[cur]; s.classList.remove("on"); void s.offsetWidth; s.classList.add("on");
      $$("[data-count]", s).forEach((el) => conta(el, 2200));
      elapsed = 0; t0 = performance.now();
    };
    const loop = (n) => {
      requestAnimationFrame(loop);
      if (paused || !visible) { t0 = n - elapsed; return; }
      elapsed = n - t0;
      timer.style.transform = `scaleX(${Math.min(1, elapsed / DUR)})`;
      if (elapsed >= DUR) go(cur + 1);
    };
    steps.forEach((s, i) => { s.tabIndex = 0; s.addEventListener("click", () => go(i)); s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); } }); });
    const setPause = (p) => { paused = p; pauseBtn.textContent = p ? "▶" : "❚❚"; pauseBtn.setAttribute("aria-label", p ? "Continuar a demonstração" : "Pausar a demonstração"); };
    pauseBtn.addEventListener("click", () => setPause(!paused));
    setPause(paused);
    go(0);
    new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visible) go(cur); visible = v; }, { threshold: 0.3 }).observe(demo);
    requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------- mascote comentando cada seção
  const masc = $("#mascote"), balao = $("#balao"), robo = $("#roboBtn");
  let lastMsg = "", hidden = false;
  const say = (msg) => {
    if (!msg || msg === lastMsg) return;
    lastMsg = msg;
    balao.textContent = msg;
    if (hidden) return;
    balao.classList.remove("pop"); void balao.offsetWidth; balao.classList.add("pop");
    if (!reduce) { masc.classList.remove("jump"); void masc.offsetWidth; masc.classList.add("jump"); }
  };
  robo.addEventListener("click", () => {
    hidden = !hidden;
    balao.classList.toggle("hide", hidden);
    if (!hidden && !reduce) { masc.classList.remove("jump"); void masc.offsetWidth; masc.classList.add("jump"); }
  });
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) say(e.target.dataset.mascote); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  $$("[data-mascote]").forEach((s) => io.observe(s));
  let hideT;
  const autoHide = () => { clearTimeout(hideT); hideT = setTimeout(() => { if (!hidden) balao.classList.add("hide"); }, innerWidth < 700 ? 6000 : 8000); };
  new MutationObserver(() => { if (!hidden) { balao.classList.remove("hide"); autoHide(); } }).observe(balao, { childList: true });
  autoHide();

  // olhos do Hellbô seguem o mouse
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => {
      const dx = (e.clientX / innerWidth - 0.5) * 40, dy = (e.clientY / innerHeight - 0.5) * 34;
      $$(".h-pupilas").forEach((p) => p.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`));
    }, { passive: true });
  }

  // ---------------------------------------------------------- inclinação 3D (monitor do topo e cartões dos planos)
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    $$("[data-tilt]").forEach((el) => {
      const hero = el.classList.contains("pc3d");
      const base = hero ? { x: 8, y: -16 } : { x: 0, y: 0 };
      const max = hero ? 14 : 7;
      const host = hero ? el.closest(".hero") : el;
      host.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        const lift = el.classList.contains("hot") && innerWidth >= 980 ? " translateY(-14px)" : "";
        el.style.transform = `rotateX(${base.x - py * max}deg) rotateY(${base.y + px * max}deg)${lift}`;
      });
      host.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  // ---------------------------------------------------------- linhas que deslizam: arrastar com o mouse e sombra na borda
  $$(".demo-steps, .hscroll").forEach((el) => {
    el.classList.add("drag");
    const slides = () => getComputedStyle(el).overflowX !== "visible" && el.scrollWidth > el.clientWidth + 4;
    const edges = () => {
      const on = slides(), max = el.scrollWidth - el.clientWidth;
      el.classList.toggle("more-l", on && el.scrollLeft > 4);
      el.classList.toggle("more-r", on && el.scrollLeft < max - 4);
    };
    el.addEventListener("scroll", edges, { passive: true });
    new ResizeObserver(edges).observe(el);
    edges();
    let down = false, moved = false, x0 = 0, s0 = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !slides()) return;
      down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add("dragging"); }
      if (moved) el.scrollLeft = s0 - dx;
    });
    addEventListener("pointerup", () => { if (!down) return; down = false; setTimeout(() => { el.classList.remove("dragging"); moved = false; }, 0); });
    el.addEventListener("click", (e) => { if (el.classList.contains("dragging")) { e.stopPropagation(); e.preventDefault(); } }, true);
  });

  // ---------------------------------------------------------- aparecer ao rolar (sem GSAP também funciona)
  const rv = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); rv.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => rv.observe(el));

  // ---------------------------------------------------------- Lenis + GSAP (quando carregarem)
  if (reduce) return;
  addEventListener("load", () => {
    let lenis = null;
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
        const id = a.getAttribute("href"); if (id.length < 2 || a.target === "_blank") return;
        const t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -70 });
      }));
    }
    const G = window.gsap, ST = window.ScrollTrigger;
    if (!G) { if (lenis) { const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); } return; }
    if (ST) G.registerPlugin(ST);
    if (lenis) { if (ST) lenis.on("scroll", ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

    G.from(".mega .ln > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.12 });
    G.from(".hero .eyebrow, .hero .lead, .hero .cta-row, .hero .chips", { y: 24, opacity: 0, duration: .9, ease: "power3.out", stagger: .08, delay: .35 });
    G.from(".pc3d", { y: 80, rotateY: -50, opacity: 0, duration: 1.4, ease: "expo.out", delay: .2 });
    if (!ST) return;

    G.to(".hero-stage", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".marquee .track", { xPercent: -8, ease: "none", scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: true } });

    // galeria: no PC rola de lado enquanto a página desce (seção presa)
    const mm = G.matchMedia();
    mm.add("(min-width: 980px)", () => {
      const sc = $("#hscroll"), tr = $(".htrack", sc);
      sc.style.overflow = "visible";
      const dist = () => Math.max(0, tr.scrollWidth - sc.clientWidth + 40);
      const tw = G.to(tr, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#por-dentro", start: "top top+=60", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      $$(".shot", tr).forEach((s) => G.from(s, { rotateY: -18, opacity: .4, scale: .92, ease: "none",
        scrollTrigger: { trigger: s, containerAnimation: tw, start: "left right", end: "left 60%", scrub: true } }));
      return () => { sc.style.overflow = ""; };
    });

    G.from(".plan", { rotateX: 28, y: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: .12, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".plans", start: "top 80%" } });
    G.from(".chat", { rotateY: 25, x: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".grupo", start: "top 75%" } });
    G.from(".foot-big", { yPercent: 40, opacity: 0, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
    ST.refresh();
  });
})();
