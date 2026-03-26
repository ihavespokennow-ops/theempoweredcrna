/* ============================================
   THE EMPOWERED CRNA — Main Script
   Handles: scroll reveals, nav behavior, 
   form submissions, video embeds, testimonials
   ============================================ */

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
