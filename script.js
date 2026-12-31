// Davi Rian - Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      mobileToggle.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
    });

    // Close menu when clicking link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileToggle.textContent = '☰';
      });
    });
  }

  // 2. Subgroups Filter & Realtime Search
  const filterButtons = document.querySelectorAll('.filter-btn');
  const subgroupCards = document.querySelectorAll('.subgroup-card');
  const searchInput = document.getElementById('subgroupSearch');

  let currentCategory = 'all';
  let searchTerm = '';

  function applyFilters() {
    subgroupCards.forEach(card => {
      const category = card.getAttribute('data-category') || '';
      const platform = card.getAttribute('data-platform') || '';
      const text = card.textContent.toLowerCase();
      
      const matchesCategory = (currentCategory === 'all' || category === currentCategory || platform === currentCategory);
      const matchesSearch = (!searchTerm || text.includes(searchTerm));

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-filter');
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase().trim();
      applyFilters();
    });
  }

  // 2b. Recommendations Search (for recomendacoes.html)
  const recomSearchInput = document.getElementById('recomSearch');
  if (recomSearchInput) {
    const recomCards = document.querySelectorAll('.service-card');
    recomSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      recomCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (!q || text.includes(q)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // 3. PIX Copy functionality
  const copyBtn = document.getElementById('btnCopyPix');
  const pixKey = document.getElementById('pixKeyValue');

  if (copyBtn && pixKey) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = pixKey.textContent.trim();
      navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span>✅</span> Chave Copiada!';
        copyBtn.style.background = '#10b981';
        copyBtn.style.color = '#ffffff';

        showToast('Chave PIX copiada para a área de transferência!');

        setTimeout(() => {
          copyBtn.innerHTML = originalText;
          copyBtn.style.background = '';
          copyBtn.style.color = '';
        }, 2500);
      }).catch(err => {
        showToast('Erro ao copiar chave: ' + err);
      });
    });
  }

  // 4. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all others
        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
        });

        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  // 5. Scroll Reveal Animation
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  // 6. Member Count-up Animation
  const counterElement = document.getElementById('memberCounter');
  if (counterElement && 'IntersectionObserver' in window) {
    let counted = false;
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          animateCounter(counterElement, 0, 200, 1600);
          observer.unobserve(counterElement);
        }
      });
    }, { threshold: 0.5 });

    counterObserver.observe(counterElement);
  }

  // 7. Back to Top Button
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  // 8. Calculadora Interativa de Orçamento (WhatsApp Funnel)
  let selectedService = 'Criação de Site / Landing Page';
  let selectedUrgency = 'Prazo Normal';

  const serviceButtons = document.querySelectorAll('.service-opt-btn');
  const urgencyButtons = document.querySelectorAll('.urgency-opt-btn');
  const projectNotes = document.getElementById('calcProjectNotes');
  const btnSendBudget = document.getElementById('btnSendBudgetWhatsApp');

  function updateBudgetMessage() {
    if (!btnSendBudget) return;
    const notes = projectNotes ? projectNotes.value.trim() : '';
    let message = `Fala Davi! Vim pelo seu site e gostaria de um orçamento para: *${selectedService}*.\n- Prazo desejado: *${selectedUrgency}*`;
    if (notes) {
      message += `\n- Detalhes do projeto: ${notes}`;
    }
    const encoded = encodeURIComponent(message);
    btnSendBudget.href = `https://wa.me/5571996815876?text=${encoded}`;
  }

  serviceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      serviceButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedService = btn.getAttribute('data-service') || btn.textContent.trim();
      updateBudgetMessage();
    });
  });

  urgencyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      urgencyButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedUrgency = btn.getAttribute('data-urgency') || btn.textContent.trim();
      updateBudgetMessage();
    });
  });

  if (projectNotes) {
    projectNotes.addEventListener('input', updateBudgetMessage);
  }

  updateBudgetMessage();
});

// Helper for count-up
function animateCounter(el, start, end, duration) {
  let startTime = null;
  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    const easeOutQuad = progress * (2 - progress);
    el.textContent = Math.floor(easeOutQuad * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = end + '+';
    }
  }
  window.requestAnimationFrame(step);
}

// Toast notification helper
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Padrão Profitize: Shader Orgânico de Aurora em Canvas2D Puro (Zero Libs 3D)
(function initProfitizeAurora() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('profitize-aurora-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;
  const speed = 0.002;
  const color1 = '#10b981'; // Emerald
  const color2 = '#06b6d4'; // Cyan
  const color3 = '#f59e0b'; // Amber

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const render = () => {
    t += speed;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const g1 = ctx.createRadialGradient(
      width * (0.3 + 0.2 * Math.sin(t)),
      height * (0.4 + 0.2 * Math.cos(t * 0.8)),
      20,
      width * 0.4,
      height * 0.5,
      width * 0.65
    );
    g1.addColorStop(0, color1);
    g1.addColorStop(1, 'transparent');

    const g2 = ctx.createRadialGradient(
      width * (0.7 + 0.2 * Math.cos(t * 1.2)),
      height * (0.6 + 0.2 * Math.sin(t)),
      20,
      width * 0.6,
      height * 0.5,
      width * 0.6
    );
    g2.addColorStop(0, color2);
    g2.addColorStop(1, 'transparent');

    const g3 = ctx.createRadialGradient(
      width * (0.5 + 0.25 * Math.sin(t * 0.7)),
      height * (0.8 + 0.15 * Math.cos(t * 1.1)),
      20,
      width * 0.5,
      height * 0.7,
      width * 0.5
    );
    g3.addColorStop(0, color3);
    g3.addColorStop(1, 'transparent');

    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, width, height);

    requestAnimationFrame(render);
  };

  render();
})();

// Profitize Pattern: Spotlight Hover nos Cards de Projetos & Serviços
document.querySelectorAll('.project-card, .service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});
