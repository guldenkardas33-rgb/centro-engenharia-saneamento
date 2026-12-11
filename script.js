/* ============================================
   CRF ENGENHARIA E SANEAMENTO - SCRIPT.JS
   Interatividade, animações e validações
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

    /* ==========================================
       1. MENU MOBILE (TOGGLE)
       ========================================== */
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    const menuIcon = menuToggle.querySelector('i');

    menuToggle.addEventListener('click', function () {
        nav.classList.toggle('active');
        const isOpen = nav.classList.contains('active');
        menuIcon.classList.toggle('fa-bars', !isOpen);
        menuIcon.classList.toggle('fa-times', isOpen);
    });

    // Fecha o menu ao clicar em um link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            menuIcon.classList.add('fa-bars');
            menuIcon.classList.remove('fa-times');
        });
    });

    // Fecha o menu ao clicar fora
    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target) && !menuToggle.contains(e.target) && nav.classList.contains('active')) {
            nav.classList.remove('active');
            menuIcon.classList.add('fa-bars');
            menuIcon.classList.remove('fa-times');
        }
    });

    /* ==========================================
       2. HEADER SCROLL EFFECT
       ========================================== */
    const header = document.getElementById('header');

    window.addEventListener('scroll', function () {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* ==========================================
       3. NAVEGAÇÃO ATIVA POR SCROLL (SCROLL SPY)
       ========================================== */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        const scrollPos = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);

    /* ==========================================
       4. ANIMAÇÃO DOS CONTADORES (HERO STATS)
       ========================================== */
    const counters = document.querySelectorAll('.stat-number');
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;

        const heroSection = document.querySelector('.hero');
        const heroPosition = heroSection.getBoundingClientRect();

        // Só anima quando o hero estiver visível
        if (heroPosition.top < window.innerHeight && heroPosition.bottom > 0) {
            countersAnimated = true;

            counters.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += step;
                    if (current < target) {
                        counter.textContent = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };

                updateCounter();
            });
        }
    }

    // Verifica ao carregar e ao rolar
    window.addEventListener('scroll', animateCounters);
    window.addEventListener('load', animateCounters);

    /* ==========================================
       5. REVEAL ON SCROLL (ANIMAÇÃO DE ENTRADA)
       ========================================== */
    const revealTargets = document.querySelectorAll(
        '.section-header, .sobre-text, .sobre-card, .servico-card, .dado-card, .contato-item, .contato-form, .privacidade-bloco'
    );

    revealTargets.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -50px 0px'
    });

    revealTargets.forEach(el => revealObserver.observe(el));

    /* ==========================================
       6. SCROLL SUAVE PARA ÂNCORAS (fallback)
       ========================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerHeight = header.offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 10;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ==========================================
       7. FORMULÁRIO DE CONTATO - VALIDAÇÃO E WHATSAPP
       ========================================== */
    const form = document.getElementById('contatoForm');
    const telefoneInput = document.getElementById('telefone');

    // Máscara de telefone
    telefoneInput.addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length > 11) value = value.slice(0, 11);

        if (value.length > 6) {
            value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
        } else if (value.length > 2) {
            value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
        } else if (value.length > 0) {
            value = `(${value}`;
        }

        e.target.value = value;
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Coleta os dados
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const telefone = document.getElementById('telefone').value.trim();
        const mensagem = document.getElementById('mensagem').value.trim();

        // Validações
        if (!nome || !email || !telefone || !mensagem) {
            showNotification('Por favor, preencha todos os campos.', 'erro');
            return;
        }

        // Validação de e-mail
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Por favor, informe um e-mail válido.', 'erro');
            return;
        }

        // Validação de telefone (mínimo 10 dígitos)
        const telefoneDigitos = telefone.replace(/\D/g, '');
        if (telefoneDigitos.length < 10) {
            showNotification('Por favor, informe um telefone válido com DDD.', 'erro');
            return;
        }

        // Monta a mensagem para o WhatsApp
        const whatsappNumber = '5581996019164';
        const textoWhatsApp = encodeURIComponent(
            `*Nova solicitação de contato - Site CRF Engenharia*\n\n` +
            `*Nome:* ${nome}\n` +
            `*E-mail:* ${email}\n` +
            `*Telefone:* ${telefone}\n\n` +
            `*Mensagem:*\n${mensagem}`
        );

        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${textoWhatsApp}`;

        showNotification('Mensagem preparada! Redirecionando para o WhatsApp...', 'sucesso');

        // Abre o WhatsApp após pequeno delay
        setTimeout(() => {
            window.open(whatsappURL, '_blank');
            form.reset();
        }, 1200);
    });

    /* ==========================================
       8. SISTEMA DE NOTIFICAÇÕES (TOAST)
       ========================================== */
    function showNotification(message, type = 'sucesso') {
        // Remove notificação anterior se existir
        const oldNotif = document.querySelector('.toast-notification');
        if (oldNotif) oldNotif.remove();

        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;

        const icon = type === 'sucesso' ? 'fa-check-circle' : 'fa-exclamation-circle';

        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        // Estilos inline (para não depender do CSS externo)
        Object.assign(toast.style, {
            position: 'fixed',
            top: '100px',
            right: '20px',
            background: type === 'sucesso' ? '#00A86B' : '#E63946',
            color: '#fff',
            padding: '16px 24px',
            borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontWeight: '600',
            fontSize: '0.95rem',
            zIndex: '9999',
            maxWidth: '380px',
            transform: 'translateX(450px)',
            transition: 'transform 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55)',
            fontFamily: 'Segoe UI, sans-serif'
        });

        document.body.appendChild(toast);

        // Anima entrada
        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(0)';
        });

        // Remove após 4 segundos
        setTimeout(() => {
            toast.style.transform = 'translateX(450px)';
            setTimeout(() => toast.remove(), 400);
        }, 4000);
    }

    /* ==========================================
       9. EFEITO PARALLAX SUAVE NO HERO (opcional)
       ========================================== */
    const hero = document.querySelector('.hero');
    if (hero && window.innerWidth > 768) {
        window.addEventListener('scroll', function () {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                hero.style.backgroundPositionY = `${scrolled * 0.3}px`;
            }
        });
    }

    /* ==========================================
       10. LAZY LOADING DE IMAGENS (preparação futura)
       ========================================== */
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    }

    /* ==========================================
       11. ANO ATUAL NO FOOTER (auto-atualiza)
       ========================================== */
    const footerBottom = document.querySelector('.footer-bottom p');
    if (footerBottom) {
        const currentYear = new Date().getFullYear();
        footerBottom.innerHTML = footerBottom.innerHTML.replace('2026', currentYear);
    }

    /* ==========================================
       12. DETECÇÃO DE PREFERÊNCIA DE MOVIMENTO REDUZIDO
       ========================================== */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (prefersReducedMotion.matches) {
        // Desabilita animações pesadas para acessibilidade
        document.querySelectorAll('.reveal').forEach(el => {
            el.classList.add('visible');
        });

        if (hero) hero.style.backgroundPositionY = '0';
    }

    /* ==========================================
       13. LOG DE BOAS-VINDAS (console - opcional)
       ========================================== */
    console.log(
        '%c🌊 CRF Engenharia e Saneamento %c\n' +
        'Site carregado com sucesso!\n' +
        '📞 Contato: (81) 99601-9164\n' +
        '📧 engenharia@crfsaudeambiental.com.br',
        'background: linear-gradient(90deg, #0077B6, #00A86B); color: #fff; padding: 8px 16px; border-radius: 8px 0 0 8px; font-weight: bold; font-size: 14px;',
        'background: #FF6B35; color: #fff; padding: 8px 16px; border-radius: 0 8px 8px 0; font-weight: bold; font-size: 12px;'
    );

});
