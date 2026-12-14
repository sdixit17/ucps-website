/* UCPS Technologies: shared script for every page */
const $ = id => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* footer year */
document.querySelectorAll(".yr").forEach(e => (e.textContent = new Date().getFullYear()));

/* mobile menu */
const links = $("links"), menuBtn = $("menuBtn");
if (menuBtn) {
  menuBtn.onclick = () => { const o = links.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); };
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
}

/* scroll reveal + active nav link */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.id && links) links.querySelectorAll("a").forEach(a => a.classList.toggle("on", a.getAttribute("href").endsWith("#" + e.target.id)));
  if (e.target.id === "ai" && window.startConsole) window.startConsole();
}), { threshold: .2 });
document.querySelectorAll(".reveal, section[id]").forEach(s => io.observe(s));

/* hero typewriter (lines come from data-lines on #typed) */
const typed = $("typed");
if (typed && !reduced) {
  const lines = JSON.parse(typed.dataset.lines);
  let li = 0, ci = 0, del = false;
  (function type() {
    const line = lines[li];
    typed.textContent = line.slice(0, ci);
    if (!del && ci < line.length) ci++;
    else if (!del) { del = true; return setTimeout(type, 1800); }
    else if (ci > 0) ci--;
    else { del = false; li = (li + 1) % lines.length; }
    setTimeout(type, del ? 25 : 50);
  })();
}

/* Netlify form, sent without leaving the page */
const form = $("contactForm");
if (form) form.addEventListener("submit", async e => {
  e.preventDefault();
  const msg = $("formMsg");
  msg.className = ""; msg.textContent = "> sending...";
  try {
    const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString() });
    if (!r.ok) throw 0;
    form.reset(); msg.textContent = "> message received. we'll reply within one business day. [OK]";
  } catch {
    msg.className = "err"; msg.textContent = "> could not send. please email info@ucpstechnologies.com";
  }
});

/* background code rain: subtle, sharp on retina, pauses when tab hidden */
const cv = $("rain");
if (cv && !reduced) {
  const ctx = cv.getContext("2d"), size = 16, chars = "01SIPRTPINVITE<>/{}";
  let cols, drops, last = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.floor(innerWidth / size);
    drops = Array.from({ length: cols }, () => Math.random() * -60);
  };
  const draw = t => {
    requestAnimationFrame(draw);
    if (t - last < 60 || document.hidden) return; last = t;
    ctx.fillStyle = "rgba(3,8,6,.14)"; ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "#00ff66"; ctx.font = size + "px monospace";
    for (let i = 0; i < cols; i++) {
      ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, drops[i] * size);
      if (drops[i] * size > innerHeight && Math.random() > .975) drops[i] = 0;
      drops[i]++;
    }
  };
  resize(); addEventListener("resize", resize); requestAnimationFrame(draw);
}
