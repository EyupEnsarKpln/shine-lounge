/* =========================================================
   Shine Kafe — Dijital Menü
   Animasyonlar, kategori scroll, modal ve scroll spy.
   ========================================================= */

(() => {
    'use strict';

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    /* ---------------------------------------------------------
       1. Stagger reveal: menü kartları viewport'a girince fade
       --------------------------------------------------------- */
    const cards = $$('.menu-card');

    if ('IntersectionObserver' in window && cards.length) {
        // Her section içindeki kartlara sıralı gecikme ver.
        $$('.menu-section').forEach((section) => {
            const sectionCards = $$('.menu-card', section);
            sectionCards.forEach((card, i) => {
                card.style.transitionDelay = `${Math.min(i * 70, 350)}ms`;
            });
        });

        const cardObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        cards.forEach((card) => cardObserver.observe(card));
    } else {
        // Eski tarayıcı fallback
        cards.forEach((card) => card.classList.add('is-in'));
    }

    // Sayfa girişindeki hero metni için reveal
    $$('.page-intro').forEach((el) => {
        el.classList.add('reveal');
        requestAnimationFrame(() =>
            requestAnimationFrame(() => el.classList.add('is-in'))
        );
    });

    /* ---------------------------------------------------------
       2. Kategori nav: tıklayınca ilgili bölüme kaydır
       --------------------------------------------------------- */
    const catButtons = $$('.cat-btn');

    const scrollToCategory = (id) => {
        const target = document.getElementById(id);
        if (!target) return;
        const headerH = parseInt(
            getComputedStyle(document.documentElement)
                .getPropertyValue('--header-h'),
            10
        ) || 64;
        const catH = parseInt(
            getComputedStyle(document.documentElement)
                .getPropertyValue('--catnav-h'),
            10
        ) || 56;
        const offset = headerH + catH + 16;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    };

    catButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.target;
            if (id) scrollToCategory(id);
        });
    });

    /* ---------------------------------------------------------
       3. Scroll spy: görünür section'a göre aktif buton
       --------------------------------------------------------- */
    const sections = $$('[data-section]');

    if ('IntersectionObserver' in window && sections.length) {
        const setActive = (id) => {
            catButtons.forEach((b) => {
                b.classList.toggle('is-active', b.dataset.target === id);
            });
        };

        const spy = new IntersectionObserver(
            (entries) => {
                // En üstteki görünür section'ı seç.
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]) setActive(visible[0].target.id);
            },
            { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
        );

        sections.forEach((s) => spy.observe(s));
    }

    /* ---------------------------------------------------------
       4. Modal: aç / kapat (kart tıklaması + ESC + backdrop)
       --------------------------------------------------------- */
    const modal = $('#productModal');
    const modalImg = $('#modalImg');
    const modalName = $('#modalName');
    const modalDesc = $('#modalDesc');
    const modalPrice = $('#modalPrice');
    const modalDetails = $('#modalDetails');
    let lastFocused = null;

    const openModal = (card) => {
        if (!modal) return;
        const d = card.dataset;
        modalImg.src = d.image || '';
        modalImg.alt = d.name || '';
        modalName.textContent = d.name || '';
        modalDesc.textContent = d.desc || '';
        modalPrice.textContent = d.price || '';
        modalDetails.innerHTML = `
            <div>
                <span class="modal-detail-label">Hazırlanma</span>
                <span class="modal-detail-value">${d.prep || '—'}</span>
            </div>
            <div>
                <span class="modal-detail-label">Servis Derecesi</span>
                <span class="modal-detail-value">${d.score || '—'}</span>
            </div>
        `;

        lastFocused = document.activeElement;
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');

        // İlk odaklanabilir elemana odaklan
        requestAnimationFrame(() => {
            const first = modal.querySelector('.modal-close');
            if (first) first.focus();
        });
    };

    const closeModal = () => {
        if (!modal || modal.getAttribute('aria-hidden') === 'true') return;
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (lastFocused && typeof lastFocused.focus === 'function') {
            lastFocused.focus();
        }
    };

    // Kart tıklaması
    cards.forEach((card) => {
        card.addEventListener('click', () => openModal(card));
        // Klavye ile "Enter" desteği
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(card);
            }
        });
    });

    // Modal kapatma (data-close butonları + backdrop)
    if (modal) {
        $$('[data-close]', modal).forEach((el) => {
            el.addEventListener('click', closeModal);
        });
    }

    // ESC ile kapat + odak tuzağı
    document.addEventListener('keydown', (e) => {
        if (modal && modal.getAttribute('aria-hidden') === 'false') {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
            }
            if (e.key === 'Tab') {
                const focusables = $$(
                    'button, [href], [tabindex]:not([tabindex="-1"])',
                    modal
                ).filter((el) => !el.hasAttribute('disabled'));
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }
    });
})();
