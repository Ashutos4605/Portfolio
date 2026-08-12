gsap.registerPlugin(ScrollTrigger);
const initSmoothScroll = () => {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: "vertical",
    gestureDirection: "vertical",
    smooth: true,
    mouseMultiplier: 1.0,
    smoothTouch: false,
    touchMultiplier: 2.0,
    infinite: false,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
};
const initWarpCanvas = () => {
  const canvas = document.getElementById("warp-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  let cx = width / 2;
  let cy = height / 2;
  let isWarping = false;
  let currentSpeed = 3.5;
  let targetSpeed = 3.5;
  let steerX = 0;
  let steerY = 0;
  let targetSteerX = 0;
  let targetSteerY = 0;
  const numParticles = 220;
  const particles = [];
  class Particle {
    constructor() {
      this.reset(true);
    }
    reset(initial = false) {
      this.x = (Math.random() - 0.5) * width * 2;
      this.y = (Math.random() - 0.5) * height * 2;
      this.z = initial ? Math.random() * 1000 + 1 : 1000;
      this.px = 0;
      this.py = 0;
      this.hue = Math.random() > 0.5 ? 270 : 190;
      this.size = Math.random() * 1.5 + 0.8;
    }
    update(speed, offsetX, offsetY) {
      this.z -= speed;
      if (this.z <= 1) {
        this.reset(false);
      }
      const fov = 350;
      const k = fov / this.z;
      this.px = (this.x / (this.z + speed * 1.5)) * fov + cx + offsetX * 0.15;
      this.py = (this.y / (this.z + speed * 1.5)) * fov + cy + offsetY * 0.15;
      this.screenX = (this.x / this.z) * fov + cx + offsetX;
      this.screenY = (this.y / this.z) * fov + cy + offsetY;
    }
    draw(ctx, speed) {
      if (
        this.screenX < 0 ||
        this.screenX > width ||
        this.screenY < 0 ||
        this.screenY > height
      ) {
        return;
      }
      const alpha = Math.min(1, (1000 - this.z) / 400);
      ctx.beginPath();
      if (speed > 10) {
        ctx.strokeStyle = `hsla(${this.hue}, 100%, 75%, ${alpha})`;
        ctx.lineWidth = this.size * 1.8;
        ctx.moveTo(this.px, this.py);
        ctx.lineTo(this.screenX, this.screenY);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(240, 245, 255, ${alpha * 0.8})`;
        ctx.arc(this.screenX, this.screenY, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  for (let i = 0; i < numParticles; i++) {
    particles.push(new Particle());
  }
  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    cx = width / 2;
    cy = height / 2;
  });
  const startWarp = (e) => {
    if (e && e.target && e.target.closest("a, button, input, textarea")) return;
    isWarping = true;
    targetSpeed = 38;
  };
  const stopWarp = () => {
    isWarping = false;
    targetSpeed = 3.5;
  };
  window.addEventListener("mousedown", startWarp);
  window.addEventListener("mouseup", stopWarp);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.repeat) {
      if (e.target.closest("input, textarea, select, [contenteditable]"))
        return;
      e.preventDefault();
      startWarp();
    }
    if (e.key === "ArrowLeft") targetSteerX = 140;
    if (e.key === "ArrowRight") targetSteerX = -140;
    if (e.key === "ArrowUp") targetSteerY = 140;
    if (e.key === "ArrowDown") targetSteerY = -140;
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
      stopWarp();
    }
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown"
    ) {
      targetSteerX = 0;
      targetSteerY = 0;
    }
  });
  const render = () => {
    currentSpeed += (targetSpeed - currentSpeed) * 0.08;
    steerX += (targetSteerX - steerX) * 0.1;
    steerY += (targetSteerY - steerY) * 0.1;
    ctx.fillStyle = isWarping ? "rgba(8, 9, 11, 0.22)" : "rgba(8, 9, 11, 0.35)";
    ctx.fillRect(0, 0, width, height);
    particles.forEach((particle) => {
      particle.update(currentSpeed, steerX, steerY);
      particle.draw(ctx, currentSpeed);
    });
    requestAnimationFrame(render);
  };
  render();
};
const initCustomCursor = () => {
  const cursorDot = document.getElementById("cursor-dot");
  const cursorGlow = document.getElementById("cursor-glow");
  if (!cursorDot || !cursorGlow) return;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let dotX = mouseX;
  let dotY = mouseY;
  let glowX = mouseX;
  let glowY = mouseY;
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  gsap.ticker.add(() => {
    dotX += (mouseX - dotX) * 0.25;
    dotY += (mouseY - dotY) * 0.25;
    glowX += (mouseX - glowX) * 0.065;
    glowY += (mouseY - glowY) * 0.065;
    gsap.set(cursorDot, { x: dotX, y: dotY });
    gsap.set(cursorGlow, { x: glowX, y: glowY });
  });
  const scaleTargets = document.querySelectorAll(
    "a, button, .magnetic-card, .tilt-card",
  );
  scaleTargets.forEach((target) => {
    target.addEventListener("mouseenter", () => {
      if (
        target.classList.contains("magnetic-item") ||
        target.tagName === "A" ||
        target.tagName === "BUTTON"
      ) {
        document.body.classList.add("cursor-link-hover");
      } else {
        document.body.classList.add("cursor-hover");
      }
    });
    target.addEventListener("mouseleave", () => {
      document.body.classList.remove("cursor-hover", "cursor-link-hover");
    });
  });
};
const initCard3DTilt = () => {
  const tiltCards = document.querySelectorAll(".tilt-card");
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = -((y - centerY) / centerY) * 12;
      const rotateY = ((x - centerX) / centerX) * 12;
      card.style.setProperty("--glare-x", `${x}px`);
      card.style.setProperty("--glare-y", `${y}px`);
      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        transformPerspective: 1000,
        ease: "power2.out",
        duration: 0.25,
      });
    });
    card.addEventListener("mouseleave", () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        ease: "power3.out",
        duration: 0.6,
      });
    });
  });
};
const initHeroAnimation = () => {
  const heroTitle = document.getElementById("hero-title");
  if (!heroTitle) return;
  const wordWrappers = heroTitle.querySelectorAll(".word-split");
  wordWrappers.forEach((word) => {
    const letters = word.textContent.trim().split("");
    word.innerHTML = "";
    letters.forEach((char) => {
      const charSpan = document.createElement("span");
      charSpan.classList.add("char-split");
      charSpan.textContent = char;
      word.appendChild(charSpan);
    });
  });
  const entryTimeline = gsap.timeline({ defaults: { ease: "power4.out" } });
  entryTimeline
    .to(".hero-eyebrow", {
      y: 0,
      opacity: 1,
      duration: 1,
      delay: 0.6,
    })
    .to(
      ".char-split",
      {
        y: 0,
        opacity: 1,
        rotationX: 0,
        stagger: 0.04,
        duration: 0.8,
      },
      "-=0.7",
    )
    .to(
      ".hero-tagline",
      {
        y: 0,
        opacity: 1,
        duration: 1,
      },
      "-=0.5",
    )
    .to(
      ".hero-cta",
      {
        y: 0,
        opacity: 1,
        duration: 1,
      },
      "-=0.7",
    )
    .fromTo(
      ".scroll-indicator",
      { opacity: 0 },
      { opacity: 0.6, duration: 0.8 },
      "-=0.5",
    );
};
const initHeroBackgroundAnimation = () => {
  const glow = document.querySelector(".hero-bg-glow");
  const shapes = gsap.utils.toArray(".hero-bg-shape");
  if (glow) {
    gsap.to(glow, {
      scale: 1.08,
      opacity: 0.95,
      duration: 10,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }
  shapes.forEach((shape, index) => {
    const travel = 32 + index * 8;
    const duration = 8 + index * 1.2;
    gsap.to(shape, {
      x: index % 2 === 0 ? travel : -travel,
      y: index % 2 === 0 ? -travel : travel,
      duration,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  });
};
const initSectionRevealEffects = () => {
  const sections = gsap.utils.toArray("section");
  sections.forEach((section) => {
    const header = section.querySelector(".section-header");
    if (header) {
      gsap.from(header, {
        opacity: 0,
        y: 60,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }
    const cards = section.querySelectorAll(
      ".project-card, .stack-card, .stat-card",
    );
    if (cards.length) {
      gsap.from(cards, {
        opacity: 0,
        y: 45,
        stagger: 0.16,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    }
  });
};
const initScrollAnimations = () => {
  const revealTexts = document.querySelectorAll(".reveal-text");
  revealTexts.forEach((para) => {
    const words = para.textContent.trim().split(/\s+/);
    para.innerHTML = "";
    words.forEach((word) => {
      const span = document.createElement("span");
      span.classList.add("reveal-word");
      span.textContent = word + " ";
      span.style.opacity = "0.2";
      span.style.color = "var(--text-muted)";
      span.style.transition = "color 0.3s ease";
      para.appendChild(span);
    });
    const wordSpans = para.querySelectorAll(".reveal-word");
    gsap.to(wordSpans, {
      opacity: 1,
      color: "var(--text-main)",
      stagger: 0.02,
      scrollTrigger: {
        trigger: para,
        start: "top 80%",
        end: "top 50%",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
};
const initTimelineFill = () => {
  const fillLine = document.querySelector(".timeline-line-fill");
  const timelineContainer = document.querySelector(".timeline-container");
  if (!fillLine || !timelineContainer) return;
  gsap.to(fillLine, {
    height: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: timelineContainer,
      start: "top 70%",
      end: "bottom 40%",
      scrub: true,
    },
  });
  const items = document.querySelectorAll(".timeline-item");
  items.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 65%",
      onEnter: () => item.classList.add("active"),
      onLeaveBack: () => item.classList.remove("active"),
    });
  });
};
const initMagneticEffects = () => {
  const magneticItems = document.querySelectorAll(".magnetic-item");
  magneticItems.forEach((item) => {
    item.addEventListener("mousemove", (e) => {
      const bound = item.getBoundingClientRect();
      const x = e.clientX - bound.left - bound.width / 2;
      const y = e.clientY - bound.top - bound.height / 2;
      gsap.to(item, {
        x: x * 0.35,
        y: y * 0.35,
        duration: 0.3,
        ease: "power2.out",
      });
    });
    item.addEventListener("mouseleave", () => {
      gsap.to(item, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: "elastic.out(1, 0.3)",
      });
    });
  });
  const emailBtn = document.getElementById("magnetic-email-btn");
  if (emailBtn) {
    const btnText = emailBtn.querySelector(".magnetic-btn-text");
    emailBtn.addEventListener("mousemove", (e) => {
      const bound = emailBtn.getBoundingClientRect();
      const x = e.clientX - bound.left - bound.width / 2;
      const y = e.clientY - bound.top - bound.height / 2;
      gsap.to(emailBtn, {
        x: x * 0.4,
        y: y * 0.4,
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.to(btnText, {
        x: x * 0.2,
        y: y * 0.2,
        duration: 0.3,
        ease: "power2.out",
      });
    });
    emailBtn.addEventListener("mouseleave", () => {
      gsap.to(emailBtn, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "elastic.out(1, 0.35)",
      });
      gsap.to(btnText, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "elastic.out(1, 0.35)",
      });
    });
  }
};
const initMicroAudio = () => {
  let audioCtx = null;
  let audioEnabled = true;
  const toggleBtn = document.getElementById("sound-toggle-btn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      audioEnabled = !audioEnabled;
      toggleBtn.innerHTML = audioEnabled
        ? '<span class="sound-icon">\u{1F50A}</span>'
        : '<span class="sound-icon">\u{1F507}</span>';
      toggleBtn.style.opacity = audioEnabled ? "1" : "0.5";
    });
  }
  const getAudioContext = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  };
  const playHoverSound = () => {
    if (!audioEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  };
  const interactiveElements = document.querySelectorAll(
    "a, button, .magnetic-item, .tilt-card",
  );
  interactiveElements.forEach((el) => {
    el.addEventListener("mouseenter", playHoverSound);
  });
};
const initTechFloats = () => {
  const stackCards = document.querySelectorAll(".stack-card");
  stackCards.forEach((card, i) => {
    const icon = card.querySelector(".stack-icon-wrapper");
    if (!icon) return;
    gsap.to(icon, {
      y: -8,
      rotation: i % 2 === 0 ? 4 : -4,
      duration: 2 + i * 0.35,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  });
};
const initMobileNav = () => {
  const toggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
};
window.addEventListener("DOMContentLoaded", () => {
  initSmoothScroll();
  initWarpCanvas();
  initCustomCursor();
  initCard3DTilt();
  initHeroAnimation();
  initHeroBackgroundAnimation();
  initSectionRevealEffects();
  initScrollAnimations();
  initTimelineFill();
  initMagneticEffects();
  initTechFloats();
  initMicroAudio();
  initMobileNav();
});
