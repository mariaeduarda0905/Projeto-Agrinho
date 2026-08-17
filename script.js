/* ==========================================================================
   AGRO SUSTENTÁVEL — script.js
   Menu responsivo, header ao rolar, revelação por scroll, contadores,
   barras de progresso e validação do formulário de contato.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Header: fundo + barra de progresso ao rolar ---------- */
  const header = document.querySelector('.site-header');
  const headerProgress = document.getElementById('headerProgress');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    header.classList.toggle('scrolled', scrollY > 40);
    headerProgress.style.width = progress + '%';
    backToTop.classList.toggle('visible', scrollY > 600);
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Menu mobile ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mainNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Navegação ativa conforme a seção visível ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(section => navObserver.observe(section));

  /* ---------- Revelação de elementos ao rolar ---------- */
  const revealTargets = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = Array.from(el.parentElement?.querySelectorAll('[data-reveal]') || [])
          .indexOf(el);
        el.style.transitionDelay = `${Math.min(delay * 90, 360)}ms`;
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- Contadores animados (hero stats) ---------- */
  const counters = document.querySelectorAll('.count-up');

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(el => counterObserver.observe(el));

  /* ---------- Barras de progresso dos desafios ---------- */
  const desafioBars = document.querySelectorAll('.desafio-bar');

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  desafioBars.forEach(bar => barObserver.observe(bar));

  /* ---------- Formulário de contato ---------- */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  function setError(fieldName, message) {
    const row = form.querySelector(`#${fieldName}`).closest('.form-row');
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    row.classList.toggle('has-error', Boolean(message));
    errorEl.textContent = message || '';
  }

  function validateForm(data) {
    let valid = true;

    if (!data.nome || data.nome.trim().length < 2) {
      setError('nome', 'Informe seu nome completo.');
      valid = false;
    } else {
      setError('nome', '');
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailPattern.test(data.email.trim())) {
      setError('email', 'Informe um e-mail válido.');
      valid = false;
    } else {
      setError('email', '');
    }

    if (!data.mensagem || data.mensagem.trim().length < 10) {
      setError('mensagem', 'Escreva uma mensagem com pelo menos 10 caracteres.');
      valid = false;
    } else {
      setError('mensagem', '');
    }

    return valid;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = {
      nome: form.nome.value,
      email: form.email.value,
      mensagem: form.mensagem.value
    };

    formStatus.textContent = '';
    formStatus.classList.remove('error');

    if (!validateForm(data)) {
      formStatus.textContent = 'Verifique os campos destacados antes de enviar.';
      formStatus.classList.add('error');
      return;
    }

    const submitBtn = form.querySelector('.btn-submit');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simula o envio (este site é estático — integre a um backend/serviço
    // de formulários, como Formspree ou Netlify Forms, para envio real).
    setTimeout(() => {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
      formStatus.textContent = `Obrigado, ${data.nome.split(' ')[0]}! Sua mensagem foi registrada.`;
      form.reset();
    }, 900);
  });

  /* Limpa o erro assim que o usuário volta a digitar */
  ['nome', 'email', 'mensagem'].forEach(fieldName => {
    const field = form.querySelector(`#${fieldName}`);
    field.addEventListener('input', () => setError(fieldName, ''));
  });

});
