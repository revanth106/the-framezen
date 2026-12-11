// Branded opening ident: remove it from the accessibility tree after its exit animation.
const motionIntro = document.getElementById("motion-intro");
if (motionIntro) {
  motionIntro.addEventListener("animationend", e => {
    if (e.animationName === "intro-fade-out") { motionIntro.remove(); }
  });
}

/* THE.FRAMEZEN site configuration — update these before publishing. */
const SITE_CONFIG = {
  instagramUrl: "https://www.instagram.com/the.framezen?utm_source=ig_web_button_share_sheet&lqvp=ZDNlZDc0MzIxNw==",
  contactEmail: "famezen6@gmail.com",
  web3formsKey: ""   // Optional Web3Forms access key for direct in-page email delivery
};

// Contact destinations
document.getElementById("instagram-link").href = SITE_CONFIG.instagramUrl;
document.getElementById("dm-link").href = SITE_CONFIG.instagramUrl;
document.getElementById("floating-instagram").href = SITE_CONFIG.instagramUrl;
document.getElementById("email-link").href = `mailto:${SITE_CONFIG.contactEmail}`;
document.getElementById("contact-email-text").textContent = SITE_CONFIG.contactEmail;
document.getElementById("year").textContent = new Date().getFullYear();

// One-click copy email
const copyEmailBtn = document.getElementById("copy-email-btn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      copyEmailBtn.textContent = "COPIED ✓";
      setTimeout(() => { copyEmailBtn.textContent = "COPY"; }, 2000);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.contactEmail}`;
    }
  });
}

// Mobile navigation
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open);
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); }));

// Portfolio filters
const filters = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project-card");
filters.forEach(btn => btn.addEventListener("click", () => {
  filters.forEach(f => f.classList.remove("active")); btn.classList.add("active");
  const chosen = btn.dataset.filter;
  projects.forEach(card => card.classList.toggle("is-hidden", chosen !== "all" && !card.dataset.category.split(" ").includes(chosen)));
}));

// Auto-play visible card previews when scrolled into view
const cardVideos = [...document.querySelectorAll(".project-thumb")];
if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.play().catch(() => {});
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.15 });
  cardVideos.forEach(v => {
    v.muted = true;
    videoObserver.observe(v);
  });
} else {
  cardVideos.forEach(v => { v.muted = true; v.play().catch(() => {}); });
}

// Video modal for portfolio cards
const showreelModal = document.getElementById("showreel-modal");
const showreelClose = document.getElementById("modal-close");
const showreelVideo = document.getElementById("showreel-video");
const showreelPlaceholder = document.getElementById("showreel-placeholder");
const showreelIgLink = document.getElementById("showreel-ig-link");
const modalCaptionType = showreelModal ? showreelModal.querySelector(".modal-caption span") : null;
if (showreelIgLink) showreelIgLink.href = SITE_CONFIG.instagramUrl;

function showFallback() {
  if (showreelVideo) showreelVideo.style.display = "none";
  if (showreelPlaceholder) showreelPlaceholder.style.display = "block";
}

function openVideoModal(src, label) {
  if (!showreelModal) return;
  showreelModal.hidden = false;
  if (modalCaptionType && label) modalCaptionType.textContent = label;
  if (src && showreelVideo) {
    showreelVideo.src = encodeURI(src);
    showreelVideo.style.display = "block";
    if (showreelPlaceholder) showreelPlaceholder.style.display = "none";
    showreelVideo.load();
    showreelVideo.play().catch(() => {});
  } else {
    showFallback();
  }
}

function closeShowreel() {
  if (!showreelModal) return;
  showreelModal.hidden = true;
  if (showreelVideo) { showreelVideo.pause(); showreelVideo.removeAttribute("src"); showreelVideo.load(); }
}

if (showreelModal) {
  if (showreelVideo) showreelVideo.addEventListener("error", showFallback);
  document.querySelectorAll(".project-open[data-video]").forEach(btn => {
    btn.addEventListener("click", () => openVideoModal(btn.dataset.video, `${btn.dataset.title || "PROJECT"} · ${btn.dataset.type || ""}`));
  });
  if (showreelClose) showreelClose.addEventListener("click", closeShowreel);
  showreelModal.addEventListener("click", e => { if (e.target === showreelModal) closeShowreel(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !showreelModal.hidden) closeShowreel(); });
}

// Inquiry form: send directly via Web3Forms if configured, otherwise open email app.
document.getElementById("inquiry-form").addEventListener("submit", async e => {
  e.preventDefault();
  const formEl = e.currentTarget;
  const form = new FormData(formEl);
  const name = (form.get("name") || "").toString().trim();
  const format = (form.get("format") || "Video Editing").toString().trim();
  const projectDetails = (form.get("details") || "").toString().trim();
  const status = document.getElementById("form-status");

  if (SITE_CONFIG.web3formsKey) {
    status.textContent = "Sending your project brief…";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: SITE_CONFIG.web3formsKey,
          subject: `New project enquiry (${format}) — THE.FRAMEZEN`,
          name: name || "Website Visitor",
          format,
          message: projectDetails || "I’d like to discuss my idea."
        })
      });
      if (res.ok) {
        status.textContent = "Brief sent! We’ll reply to you shortly.";
        formEl.reset();
        return;
      }
    } catch {
      // Fall through to mailto if network fails
    }
  }

  const details = [
    "Hello THE.FRAMEZEN,",
    "",
    name ? `Name: ${name}` : null,
    `Format: ${format}`,
    `Project details: ${projectDetails || "I’d like to discuss my idea."}`
  ].filter(line => line !== null).join("\n");
  status.textContent = `Opening your email app to message ${SITE_CONFIG.contactEmail}…`;
  window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`New project enquiry (${format}) — THE.FRAMEZEN`)}&body=${encodeURIComponent(details)}`;
});

// Scroll reveal and subtle cursor light
const revealItems = [...document.querySelectorAll(".reveal")];
revealItems.forEach((el, index) => el.style.setProperty("--reveal-delay", `${(index % 4) * 85}ms`));
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
}), {threshold: .12, rootMargin: "0px 0px -35px 0px"});
revealItems.forEach(el => observer.observe(el));
const glow = document.querySelector(".cursor-glow");
if (glow && window.matchMedia("(pointer:fine)").matches) window.addEventListener("pointermove", e => { glow.style.left = `${e.clientX}px`; glow.style.top = `${e.clientY}px`; });

// Three.js adds a subtle real-time particle field around the CSS 3D hero sculpture.
(function initThreeScene() {
  const host = document.querySelector(".hero-art");
  if (!host || !window.THREE || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7)); renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.domElement.setAttribute("aria-hidden", "true"); renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.72";
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(48, host.clientWidth/host.clientHeight, .1, 100); camera.position.z = 8;
  const count = 260; const positions = new Float32Array(count*3);
  for(let i=0;i<count;i++){ const r=2.2+Math.random()*2.8, a=Math.random()*Math.PI*2, y=(Math.random()-.5)*5; positions[i*3]=Math.cos(a)*r; positions[i*3+1]=y; positions[i*3+2]=Math.sin(a)*r*.45; }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const material = new THREE.PointsMaterial({color:0xa997ff,size:.018,transparent:true,opacity:.7,sizeAttenuation:true});
  const particles = new THREE.Points(geometry,material); scene.add(particles);
  let frame; const animate=()=>{frame=requestAnimationFrame(animate);particles.rotation.y+=.0009;particles.rotation.x=Math.sin(Date.now()*.0002)*.035;renderer.render(scene,camera);}; animate();
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}; window.addEventListener("resize",resize);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else animate();});
})();
