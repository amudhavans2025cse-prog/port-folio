// AMUDHAVAN S — interactions, particles and Three.js hero scene
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

window.addEventListener("load", () => {
  setTimeout(() => $("#loader")?.classList.add("done"), 450);
});
$("#year").textContent = new Date().getFullYear();

// Mobile navigation
const menuToggle = $("#menuToggle");
const nav = $("#nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
$$(".nav-link").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Scroll progress and active navigation
const progress = $("#scrollProgress");
const sections = $$("main section[id]");
function updateScrollUI() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  let current = "home";
  sections.forEach(section => {
    if (scrollY >= section.offsetTop - 180) current = section.id;
  });
  $$(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${current}`));
}
addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

// Typing headline
const roles = ["Developer", "Problem Solver", "Tech Enthusiast", "CS Student"];
const roleEl = $("#typedRole");
let roleIndex = 0, charIndex = 0, deleting = false;
function typeRole() {
  const word = roles[roleIndex];
  roleEl.textContent = word.slice(0, charIndex);
  if (!deleting && charIndex < word.length) charIndex++;
  else if (deleting && charIndex > 0) charIndex--;
  else if (!deleting) { deleting = true; setTimeout(typeRole, 1150); return; }
  else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
  setTimeout(typeRole, deleting ? 48 : 90);
}
typeRole();

// Reveal-on-scroll and achievement counters
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    const counter = $(".counter", entry.target);
    if (counter && !counter.dataset.done) {
      counter.dataset.done = "true";
      const target = Number(counter.dataset.count);
      const start = performance.now();
      const duration = 1300;
      function count(now) {
        const p = Math.min((now - start) / duration, 1);
        counter.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN") + (target === 1000 ? "+" : "+");
        if (p < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.13 });
$$(".reveal, .stat-card").forEach(el => revealObserver.observe(el));

// Subtle mouse glow
const glow = $("#cursorGlow");
if (matchMedia("(pointer:fine)").matches) {
  addEventListener("pointermove", event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// 3D tilt on project cards
$$("[data-tilt]").forEach(card => {
  card.addEventListener("pointermove", event => {
    if (matchMedia("(pointer:coarse)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-3px)`;
  });
  card.addEventListener("pointerleave", () => card.style.transform = "");
});

// Contact form: open the visitor's mail app, no fake backend submission.
$("#contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = form.get("name"), email = form.get("email");
  const subject = form.get("subject"), message = form.get("message");
  const body = `Hi Amudhavan,\n\n${message}\n\nRegards,\n${name}\n${email}`;
  $("#formNote").textContent = "Opening your email application…";
  window.location.href = `mailto:Amudhavan.s2025cse@sece.ac.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Lightweight canvas particle background
const canvas = $("#particles");
const ctx = canvas.getContext("2d");
let particles = [], width = 0, height = 0, dpr = Math.min(devicePixelRatio || 1, 2);
function resizeCanvas() {
  width = innerWidth; height = innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(65, Math.floor(width / 18));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
    r: Math.random() * 1.5 + .4
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(167,139,250,.6)"; ctx.fill();
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, dist = Math.hypot(dx, dy);
      if (dist < 105) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(139,92,246,${(1 - dist / 105) * .10})`; ctx.stroke();
      }
    }
  });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(drawParticles);
}
addEventListener("resize", resizeCanvas);
resizeCanvas(); drawParticles();

// Holographic 3D shapes: iridescent cubes, ring and squiggle floating behind the hero
function initThreeScene() {
  const host = $("#three-scene");
  if (!host || !window.THREE) return;
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, host.clientWidth / host.clientHeight, .1, 100);
    camera.position.z = 12;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);
    const holo = new THREE.ShaderMaterial({
      vertexShader: "varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
      fragmentShader: "varying vec3 n;varying vec3 v;void main(){float f=dot(normalize(n),normalize(v));float t=f*1.6+n.y*.5;vec3 c=.5+.5*cos(6.2832*(t+vec3(.0,.33,.67)));c=mix(c,vec3(.55,.3,1.),.25);gl_FragColor=vec4(c*(.45+.7*pow(1.-abs(f),.6)),1.);}"
    });
    const seed = Math.random();
    class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 6; return o.set(Math.cos(a) * .25, t * 2.2 - 1.1, Math.sin(a) * .25); } }
    const items = [
      [new THREE.BoxGeometry(1.5, 1.5, 1.5), [4.6, 1.2, -1], .6],
      [new THREE.BoxGeometry(.9, .9, .9), [-1.2, 3.4, -2], .5],
      [new THREE.TorusGeometry(.8, .28, 24, 56), [6.2, 3.3, -2], .7],
      [new THREE.TubeGeometry(new Helix(), 120, .07, 10), [-6.4, -2.4, -1], .5],
      [new THREE.TorusGeometry(.4, .12, 16, 40, Math.PI), [-5.2, 2.6, -2], .6]
    ].map(([g, p, s]) => { const m = new THREE.Mesh(g, holo); m.position.set(...p); m.userData = { s, base: p }; scene.add(m); return m; });
    let px = 0, py = 0;
    addEventListener("pointermove", e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
    function onResize() { const w = host.clientWidth, h = host.clientHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); }
    addEventListener("resize", onResize);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = seed * 10;
    (function animate() {
      requestAnimationFrame(animate);
      if (!reduced) t += .01;
      items.forEach((m, i) => {
        m.rotation.x = t * m.userData.s + i; m.rotation.y = t * m.userData.s * 1.3;
        m.position.y = m.userData.base[1] + Math.sin(t * 1.2 + i) * .25 - py * (i + 1) * .25;
        m.position.x = m.userData.base[0] + px * (i + 1) * .3;
      });
      renderer.render(scene, camera);
    })();
  } catch (error) { console.warn("3D scene could not be initialized:", error); }
}
if (document.readyState === "complete") initThreeScene();
else addEventListener("load", initThreeScene, { once: true });
