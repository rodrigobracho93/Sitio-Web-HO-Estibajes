/* ==========================================
   HO Estibajes - Main JavaScript
   ========================================== */

document.addEventListener('DOMContentLoaded', function() {

  // --- MOBILE NAV TOGGLE ---
  const toggle = document.getElementById('navToggle');
  const mobile = document.getElementById('navMobile');
  if (toggle && mobile) {
    toggle.addEventListener('click', function() {
      mobile.classList.toggle('open');
      toggle.setAttribute('aria-expanded', mobile.classList.contains('open'));
    });
    document.addEventListener('click', function(e) {
      if (!toggle.contains(e.target) && !mobile.contains(e.target)) {
        mobile.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- ACTIVE NAV LINK (desktop + mobile) ---
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const currentFile = currentPath === '/' ? '/' : currentPath.split('/').pop();
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(function(link) {
    const href = (link.getAttribute('href') || '')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
    if (href === currentPath || (href !== '/' && currentFile !== '/' && href.split('/').pop() === currentFile)) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // --- SCROLL REVEAL (Intersection Observer) ---
  const animateElements = document.querySelectorAll('.animate');
  if (animateElements.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var anim = el.dataset.anim || 'fade-up';
          el.classList.add(anim);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    animateElements.forEach(function(el) { observer.observe(el); });
  } else {
    animateElements.forEach(function(el) { el.style.opacity = '1'; });
  }

  // --- BACK TO TOP ---
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });
    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- ACCORDION EXCLUSIVITY (about page) ---
  var detailsElements = document.querySelectorAll('details.accordion-item');
  if (detailsElements.length) {
    detailsElements.forEach(function(target) {
      target.addEventListener('click', function() {
        detailsElements.forEach(function(detail) {
          if (detail !== target) detail.removeAttribute('open');
        });
      });
    });
  }

  // --- PORTFOLIO FILTER ---
  var filterButtons = document.querySelectorAll('.filter-btn');
  var portfolioItems = document.querySelectorAll('.portfolio-item');
  if (filterButtons.length && portfolioItems.length) {
    filterButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        filterButtons.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        portfolioItems.forEach(function(item) {
          if (filter === 'all' || item.getAttribute('data-category') === filter) {
            item.classList.remove('hidden');
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }

  // --- LIGHTBOX ---
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  if (lightbox && portfolioItems.length) {
    portfolioItems.forEach(function(item) {
      item.addEventListener('click', function() {
        var src = item.getAttribute('data-src');
        var title = item.getAttribute('data-title');
        if (lightboxImg) lightboxImg.setAttribute('src', src);
        if (lightboxCaption) lightboxCaption.textContent = title;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });
    function closeLightbox() { lightbox.classList.remove('active'); document.body.style.overflow = ''; }
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
  }

  // --- CONTACT FORM ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const successBox = document.getElementById('alertSuccess');
    const errorBox = document.getElementById('alertError');
    const errorText = document.getElementById('alertErrorText');
    const submitBtn = document.getElementById('submitBtn');
    const startedAt = document.getElementById('formStartedAt');

    function setStartedAt() {
      if (startedAt) startedAt.value = Date.now().toString();
    }

    function showError(message) {
      if (errorText) errorText.textContent = message;
      if (errorBox) {
        errorBox.style.display = 'block';
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function hideAlerts() {
      if (successBox) successBox.style.display = 'none';
      if (errorBox) errorBox.style.display = 'none';
    }

    setStartedAt();

    let captchaTotal = 0;
    const captchaQuestion = document.getElementById('captchaQuestion');
    const captchaInput = document.getElementById('txtCaptcha');

    function generateCaptcha() {
      const n1 = Math.floor(Math.random() * 8) + 1;
      const n2 = Math.floor(Math.random() * 8) + 1;
      captchaTotal = n1 + n2;
      if (captchaQuestion) captchaQuestion.textContent = n1 + ' + ' + n2 + ' =';
      if (captchaInput) captchaInput.value = '';
    }

    generateCaptcha();

    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      hideAlerts();

      if (captchaInput) {
        const captchaValue = Number(captchaInput.value.trim());
        if (!Number.isFinite(captchaValue) || captchaValue !== captchaTotal) {
          showError('La verificación anti-spam es incorrecta. Resolvé la suma e intentá de nuevo.');
          generateCaptcha();
          captchaInput.focus();
          return;
        }
      }

      const web3Key = contactForm.getAttribute('data-web3forms-key');

      const payload = {
        name: document.getElementById('txtName').value.trim(),
        email: document.getElementById('txtEmail').value.trim(),
        phone: document.getElementById('txtPhone').value.trim(),
        subject: document.getElementById('txtSubject').value.trim(),
        message: document.getElementById('txtMessage').value.trim(),
        company: document.getElementById('company').value,
        privacy: document.getElementById('privacy').checked,
        formStartedAt: Number(startedAt ? startedAt.value : 0)
      };

      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando…';
      }

      try {
        let ok = false;
        let errorCode = 'send';

        if (web3Key) {
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              access_key: web3Key,
              subject: 'Nuevo contacto web: ' + payload.subject,
              from_name: 'HO Estibajes - Sitio Web',
              replyto: payload.email,
              botcheck: document.getElementById('botcheck') ? document.getElementById('botcheck').checked : false,
              Nombre: payload.name,
              Email: payload.email,
              Telefono: payload.phone,
              Asunto: payload.subject,
              Mensaje: payload.message,
              Recibido: new Date().toLocaleString('es-PY'),
              Origen: 'hoestibajes.com/contact'
            })
          });
          const result = await response.json().catch(function() { return {}; });
          ok = response.ok && result.success === true;
        } else {
          const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const result = await response.json().catch(function() { return {}; });
          ok = response.ok && result.ok === true;
          if (!ok) errorCode = result.error || 'send';
        }

        if (!ok) {
          const messages = {
            name: 'Revisá el nombre ingresado.',
            email: 'Revisá el correo electrónico.',
            phone: 'Revisá el teléfono.',
            subject: 'Revisá el asunto.',
            message: 'El mensaje debe tener al menos 10 caracteres.',
            privacy: 'Tenés que aceptar la política de privacidad.',
            captcha: 'Completá la verificación de seguridad.',
            'too-fast': 'Esperá un momento e intentá de nuevo.',
            config: 'El formulario no está disponible en este momento. Escribinos por WhatsApp al +595 985 730222.',
            send: 'No pudimos enviar el mensaje. Intentá de nuevo o escribinos por WhatsApp al +595 985 730222.'
          };
          throw new Error(messages[errorCode] || 'No pudimos enviar el mensaje. Intentá de nuevo o escribinos por WhatsApp al +595 985 730222.');
        }

        if (successBox) {
          successBox.style.display = 'block';
          successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        contactForm.reset();
        setStartedAt();
        generateCaptcha();
      } catch (error) {
        showError(error.message || 'No pudimos enviar el mensaje. Intentá de nuevo o escribinos por WhatsApp al +595 985 730222.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  // --- SMOOTH SCROLL FOR ANCHOR LINKS ---
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- PERFORMANCE: load images with error handling ---
  document.querySelectorAll('img').forEach(function(img) {
    img.addEventListener('error', function() {
      this.style.background = '#1A3A5C';
    });
  });

});
