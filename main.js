/* ============================================
   THE EMPOWERED CRNA — Main Script v2
   Handles: hero particles, mouse glow, scroll 
   reveals, nav, forms, videos, testimonials
   ============================================ */

// ---- Hero Particle System ----
const initParticles = () => {
  const canvas = document.getElementById('heroParticles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;

  const resize = () => {
    const wrapper = canvas.closest('.hero-wrapper');
    if (!wrapper) return;
    canvas.width = wrapper.offsetWidth;
    canvas.height = wrapper.offsetHeight;
  };

  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.1;
      this.fadeDir = Math.random() > 0.5 ? 1 : -1;
      // Brand colors for particles
      const colors = [
        '0, 229, 160',   // teal
        '107, 138, 255',  // periwinkle
        '255, 255, 255',  // white
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Gentle fade pulsing
      this.opacity += this.fadeDir * 0.002;
      if (this.opacity > 0.5) this.fadeDir = -1;
      if (this.opacity < 0.05) this.fadeDir = 1;

      // Wrap around edges
      if (this.x < -10) this.x = canvas.width + 10;
      if (this.x > canvas.width + 10) this.x = -10;
      if (this.y < -10) this.y = canvas.height + 10;
      if (this.y > canvas.height + 10) this.y = -10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles (density relative to area)
  const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 80);
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }

  // Draw connecting lines between nearby particles
  const drawConnections = () => {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
          const opacity = (1 - dist / 150) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  };

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    drawConnections();
    animFrame = requestAnimationFrame(animate);
  };

  animate();

  // Cleanup when hero leaves viewport
  const heroObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (!animFrame) animate();
      } else {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }
    },
    { threshold: 0 }
  );

  heroObserver.observe(canvas.closest('.hero-wrapper'));
};

initParticles();

// ---- Mouse-Following Glow ----
const initMouseGlow = () => {
  const glow = document.getElementById('heroMouseGlow');
  const wrapper = document.getElementById('heroWrapper');
  if (!glow || !wrapper) return;

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;

  wrapper.addEventListener('mousemove', (e) => {
    const rect = wrapper.getBoundingClientRect();
    mouseX = e.clientX - rect.left - 200;
    mouseY = e.clientY - rect.top - 200;
  });

  wrapper.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  wrapper.addEventListener('mouseenter', () => {
    glow.style.opacity = '1';
  });

  const smoothMove = () => {
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;
    glow.style.transform = `translate(${currentX}px, ${currentY}px)`;
    requestAnimationFrame(smoothMove);
  };

  smoothMove();
};

initMouseGlow();

// ---- Scroll Reveal with IntersectionObserver ----
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => {
  revealObserver.observe(el);
});

// ---- Navbar Scroll Effect ----
const nav = document.getElementById('nav');
let lastScroll = 0;

const handleNavScroll = () => {
  const y = window.scrollY;
  if (y > 80) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
  lastScroll = y;
};

window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll();

// ---- Hamburger Menu ----
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('active');
  document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});

// Close mobile menu on link click
mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// ---- Smooth Scroll for Anchor Links ----
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();
    const navHeight = nav.offsetHeight;
    const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
    window.scrollTo({ top: targetPos, behavior: 'smooth' });
  });
});

// ---- Hero Parallax on Scroll ----
const heroContent = document.querySelector('.hero-content');
const heroImage = document.querySelector('.hero-image');
const heroWrapper = document.getElementById('heroWrapper');

if (heroContent && heroImage && heroWrapper) {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const heroHeight = heroWrapper.offsetHeight;

    if (scrollY < heroHeight) {
      const progress = scrollY / heroHeight;
      heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
      heroContent.style.opacity = 1 - progress * 0.8;
      heroImage.style.transform = `translateY(${scrollY * 0.08}px)`;
    }
  }, { passive: true });
}

// ---- Animated Counter for Stats ----
const animateCounters = () => {
  const counters = document.querySelectorAll('.hero-stat-number');

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const text = el.textContent.trim();

        // Only animate numbers
        const match = text.match(/^\$?([\d,]+)(M?\+?)$/);
        if (!match) return;

        const target = parseInt(match[1].replace(/,/g, ''));
        const prefix = text.startsWith('$') ? '$' : '';
        const suffix = match[2] || '';

        let current = 0;
        const increment = Math.ceil(target / 60);
        const duration = 1500;
        const stepTime = duration / (target / increment);

        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = `${prefix}${current}${suffix}`;
        }, stepTime);

        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => counterObserver.observe(c));
};

animateCounters();

// ---- Form Handling ----
const handleFormSubmit = (formId, successId) => {
  const form = document.getElementById(formId);
  const success = document.getElementById(successId);
  if (!form || !success) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite">
        <path d="M21 12a9 9 0 11-6.219-8.56"/>
      </svg>
      Sending...
    `;
    submitBtn.disabled = true;

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        form.style.display = 'none';
        success.classList.add('show');
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      // Fallback: submit normally via redirect
      form.submit();
    }

    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  });
};

handleFormSubmit('ebookForm', 'ebookSuccess');
handleFormSubmit('newsletterForm', 'newsletterSuccess');

// ---- Video Play Overlays → Cloudflare Stream Embed ----
document.querySelectorAll('.video-play-overlay').forEach((overlay) => {
  overlay.addEventListener('click', () => {
    const videoId = overlay.dataset.videoId;
    if (!videoId || videoId.startsWith('YOUR_')) {
      // Placeholder — show a message instead
      overlay.innerHTML = `
        <div style="text-align:center;color:white;padding:2rem;font-family:var(--font-display)">
          <p style="font-size:1.125rem;font-weight:600;margin-bottom:0.5rem">Video Coming Soon</p>
          <p style="font-size:0.875rem;opacity:0.7">Replace the placeholder video ID to embed your Cloudflare Stream video here.</p>
        </div>
      `;
      return;
    }

    // Replace overlay with Cloudflare Stream iframe
    const embed = overlay.closest('.video-card-embed');
    embed.innerHTML = `
      <iframe
        src="https://customer-${videoId}.cloudflarestream.com/iframe"
        style="border:none;width:100%;height:100%"
        allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
  });
});

// ---- Testimonials Horizontal Scroll + Dots ----
const track = document.getElementById('testimonialsTrack');
const dotsContainer = document.getElementById('testimonialsDots');

if (track && dotsContainer) {
  const cards = track.querySelectorAll('.testimonial-card');
  const dotCount = cards.length;

  // Create dots
  for (let i = 0; i < dotCount; i++) {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
      cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    });
    dotsContainer.appendChild(dot);
  }

  // Update active dot on scroll
  const dotObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Array.from(cards).indexOf(entry.target);
          dotsContainer.querySelectorAll('button').forEach((d, i) => {
            d.classList.toggle('active', i === idx);
          });
        }
      });
    },
    { root: track, threshold: 0.6 }
  );

  cards.forEach((card) => dotObserver.observe(card));

  // Drag to scroll
  let isDown = false;
  let startX;
  let scrollLeft;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });

  track.addEventListener('mouseleave', () => { isDown = false; });
  track.addEventListener('mouseup', () => { isDown = false; });

  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.5;
    track.scrollLeft = scrollLeft - walk;
  });
}

// ---- Spin animation (for loading button) ----
const style = document.createElement('style');
style.textContent = `@keyframes spin { to { transform: rotate(360deg) } }`;
document.head.appendChild(style);
