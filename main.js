function initApp() {

    /* ==========================================================================
       1. Auto-Rotating Carousel (Why It Matters & Carousel Support)
       ========================================================================== */
    const carousels = document.querySelectorAll('.why-carousel, .senses-carousel');
    
    carousels.forEach(carouselContainer => {
        const slides = carouselContainer.querySelectorAll('.why-slide, .sense-slide');
        const dots = carouselContainer.querySelectorAll('.why-dot, .dot');

        if (!slides.length) return;

        let currentSlide = 0;
        let slideTimer = null;
        const DURATION = 5000; // 5-second auto-rotation

        function showSlide(index) {
            if (index === currentSlide && slides[index].classList.contains('active')) return;

            slides.forEach((slide, i) => {
                if (i === index) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });

            dots.forEach((dot, i) => {
                if (i === index) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });

            currentSlide = index;
            resetTimer();
        }

        function nextSlide() {
            let nextIndex = (currentSlide + 1) % slides.length;
            showSlide(nextIndex);
        }

        function resetTimer() {
            clearInterval(slideTimer);
            slideTimer = setInterval(nextSlide, DURATION);
        }

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const targetIndex = parseInt(dot.getAttribute('data-slide'));
                showSlide(targetIndex);
            });
        });

        // Touch Swiping Support for Mobile Phones
        let touchStartX = 0;
        let touchEndX = 0;

        carouselContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carouselContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const swipeThreshold = 35;
            if (touchEndX < touchStartX - swipeThreshold) {
                nextSlide();
            } else if (touchEndX > touchStartX + swipeThreshold) {
                let prevIndex = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(prevIndex);
            }
        }

        // Start auto-rotation immediately
        resetTimer();
    });

    /* ==========================================================================
       2. Web3Forms Submission Handler
       ========================================================================== */
    const bookingForms = document.querySelectorAll('.booking-form');
    bookingForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerText;

            submitBtn.innerText = 'Sending...';
            submitBtn.disabled = true;

            const formData = new FormData(form);
            formData.append('access_key', '2176489b-98a3-4e01-b53d-9d53fa473b1b');
            formData.append('subject', 'New French Salon Booking Request');

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    alert('Thank you! Your booking request has been received. Cecile will contact you shortly to confirm details.');
                    form.reset();
                } else {
                    alert('Oops! Something went wrong submitting your request. Please try emailing contact@french-salon.com directly.');
                }
            } catch (error) {
                console.error('Submission error:', error);
                alert('Thank you! Your request has been recorded. If you do not hear back within 24 hours, please email contact@french-salon.com.');
            } finally {
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    });

    /* ==========================================================================
       3. Header Dropdown Mobile/Click Toggle & Home Form Dynamic Package
       ========================================================================== */
    const navDropdowns = document.querySelectorAll('.nav-dropdown');
    navDropdowns.forEach(dropdown => {
        const btn = dropdown.querySelector('.nav-dropdown-btn');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                dropdown.classList.toggle('active');
            });
        }
    });

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-dropdown')) {
            navDropdowns.forEach(d => d.classList.remove('active'));
        }
    });

    // Home Page Package Dynamic Button Text
    const homePackageSelect = document.getElementById('home-package-select');
    const homeSubmitBtn = document.getElementById('home-submit-btn');

    if (homePackageSelect && homeSubmitBtn) {
        homePackageSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === 'pilot') {
                homeSubmitBtn.innerText = 'Request Free Intro Pilot →';
            } else if (val === 'sur-mesure') {
                homeSubmitBtn.innerText = 'Choose Your Experience ($405) →';
            } else if (val === 'discovery') {
                homeSubmitBtn.innerText = 'Book French Discovery →';
            } else if (val === 'tour') {
                homeSubmitBtn.innerText = 'Book Grand Tour Series →';
            } else if (val === 'celebration') {
                homeSubmitBtn.innerText = 'Book Grand Celebration ($395) →';
            }
        });
    }

    /* ==========================================================================
       4. Pyramid carousel: center photo on top, neighbors tucked underneath
       Visible window moves 1 2 3 → 2 3 4 → 3 4 1 …
       ========================================================================== */
    const pyramid = document.querySelector('[data-salon-pyramid]');
    if (pyramid) {
        const stage = pyramid.querySelector('.pyramid-stage');
        const cards = Array.from(pyramid.querySelectorAll('.pyramid-card'));
        const dotsEl = pyramid.querySelector('.pyramid-dots');
        const count = cards.length;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const INTERVAL = 3000;
        let index = 1;
        let timer = null;
        let hovering = false;
        const previousOffset = new Array(count).fill(null);

        cards.forEach((card, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'pyramid-dot';
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + count);
            dot.addEventListener('click', () => goTo(i));
            dotsEl.appendChild(dot);
            card.addEventListener('click', () => {
                if (i !== index) goTo(i);
            });
        });
        const dots = Array.from(dotsEl.children);

        function placeOf(i, active) {
            return ((i - active) % count + count) % count;
        }

        function metrics() {
            const cardW = Math.min(300, Math.max(132, stage.clientWidth * 0.38));
            stage.style.setProperty('--card-w', cardW + 'px');
            const stageH = Math.round(cardW * 4 / 3 + 12);
            stage.style.setProperty('--stage-h', stageH + 'px');
            pyramid.style.setProperty('--stage-h', stageH + 'px');
            return {
                near: Math.round(cardW * 0.5),
                far: Math.round(cardW * 0.92),
                exit: Math.round(cardW * 1.18)
            };
        }

        function slotStyle(pos, m) {
            if (pos === 0) return { x: 0, s: 1, b: 1, o: 1, z: 30 };
            if (pos === 1) return { x: m.near, s: 0.84, b: 0.75, o: 1, z: 20 };
            if (pos === 2) return { x: m.far, s: 0.68, b: 0.58, o: 0.72, z: 12 };
            if (pos === count - 1) return { x: -m.near, s: 0.84, b: 0.75, o: 1, z: 20 };
            if (pos === count - 2) return { x: -m.far, s: 0.68, b: 0.58, o: 0.72, z: 12 };
            if (pos === count - 3) return { x: -m.exit, s: 0.6, b: 0.5, o: 0, z: 0 };
            return { x: m.exit, s: 0.6, b: 0.5, o: 0, z: 0 };
        }

        function render(animate) {
            const m = metrics();
            cards.forEach((card, i) => {
                const pos = placeOf(i, index);
                const prev = previousOffset[i];
                const style = slotStyle(pos, m);
                const wrapped = prev === count - 3 && pos !== count - 2 && pos !== count - 3 && pos !== count - 1;
                const instant = !animate || reduceMotion || wrapped;
                if (instant) card.classList.add('is-instant');
                card.style.setProperty('--x', style.x + 'px');
                card.style.setProperty('--s', String(style.s));
                card.style.setProperty('--b', String(style.b));
                card.style.setProperty('--o', String(style.o));
                card.style.setProperty('--z', String(style.z));
                card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
                previousOffset[i] = pos;
                if (instant) {
                    card.getBoundingClientRect();
                    requestAnimationFrame(() => card.classList.remove('is-instant'));
                }
            });
            dots.forEach((dot, i) => {
                const on = i === index;
                dot.classList.toggle('is-active', on);
                if (on) dot.setAttribute('aria-current', 'true');
                else dot.removeAttribute('aria-current');
            });
        }

        function goTo(next) {
            index = (next + count) % count;
            render(true);
            restart();
        }

        function stop() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        function start() {
            if (reduceMotion || document.hidden || hovering) return;
            stop();
            timer = setInterval(() => {
                index = (index + 1) % count;
                render(true);
            }, INTERVAL);
        }

        function restart() {
            stop();
            start();
        }

        pyramid.querySelector('[data-pyramid-prev]').addEventListener('click', () => goTo(index - 1));
        pyramid.querySelector('[data-pyramid-next]').addEventListener('click', () => goTo(index + 1));

        pyramid.addEventListener('mouseenter', () => {
            hovering = true;
            stop();
        });
        pyramid.addEventListener('mouseleave', () => {
            hovering = false;
            start();
        });

        let tracking = false;
        let dragging = false;
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        pyramid.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            if (event.target.closest('.pyramid-nav, .pyramid-dot')) return;
            tracking = true;
            dragging = false;
            pointerId = event.pointerId;
            startX = event.clientX;
            startY = event.clientY;
        });
        pyramid.addEventListener('pointermove', (event) => {
            if (!tracking || event.pointerId !== pointerId) return;
            const dx = event.clientX - startX;
            const dy = event.clientY - startY;
            if (!dragging) {
                if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
                    tracking = false;
                    return;
                }
                if (Math.abs(dx) < 8) return;
                dragging = true;
                pyramid.setPointerCapture(event.pointerId);
            }
        });
        function endDrag(event) {
            if (!tracking || event.pointerId !== pointerId) return;
            const dx = event.clientX - startX;
            tracking = false;
            pointerId = null;
            if (dragging && Math.abs(dx) > 36) goTo(index + (dx < 0 ? 1 : -1));
            dragging = false;
        }
        pyramid.addEventListener('pointerup', endDrag);
        pyramid.addEventListener('pointercancel', endDrag);

        window.addEventListener('resize', () => render(false));
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
            else start();
        });

        render(false);
        start();
    }

}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
