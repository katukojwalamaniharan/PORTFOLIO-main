/**
 * main.js
 * 
 * This file handles all the interactive elements of the portfolio website.
 * It is organized into three main sections:
 * 1. Scroll Animations (Intersection Observer)
 * 2. UI Interactivity (Scroll Indicators, Back to Top)
 * 3. Mobile Navigation (Hamburger Menu)
 */

document.addEventListener('DOMContentLoaded', () => {
    initScrollRestoration();
    initScrollAnimations();
    initScrollUI();
    initScrollStorytelling();
    initSmoothAnchors();
    initSectionNavigationState();
    initMobileMenu();
    initPhotographyGallery();
    initCounters();
    initLeetCodeStats();
});

function initScrollRestoration() {
    if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
    }

    if (!window.location.hash) {
        window.requestAnimationFrame(() => {
            window.scrollTo(0, 0);
        });
    }
}

function initScrollStorytelling() {
    const progress = document.querySelector('.scroll-progress');
    const nav = document.querySelector('.nav-fixed');
    const heroVisual = document.querySelector('.hero-visual');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameRequested = false;

    const updateScrollStory = () => {
        frameRequested = false;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progressValue = maxScroll > 0 ? window.scrollY / maxScroll : 0;

        if (progress) progress.style.setProperty('--scroll-progress', `${progressValue * 100}%`);
        if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
        if (heroVisual && !reduceMotion) {
            const offset = Math.min(window.scrollY * 0.08, 34);
            heroVisual.style.setProperty('--hero-scroll-offset', `${offset}px`);
        }
    };

    window.addEventListener('scroll', () => {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(updateScrollStory);
    }, { passive: true });

    updateScrollStory();
}

function initSmoothAnchors() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;

            event.preventDefault();
            target.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
                block: 'start'
            });
            window.history.replaceState(null, '', link.getAttribute('href'));
        });
    });
}

function initSectionNavigationState() {
    const sections = [...document.querySelectorAll('body > section[id]')];
    const sectionLinks = [...document.querySelectorAll('a[href^="#"]')];
    if (!sections.length || !sectionLinks.length) return;

    const updateCurrentSection = id => {
        sectionLinks.forEach(link => {
            const isCurrent = link.getAttribute('href') === `#${id}`;
            if (isCurrent) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };

    let frameRequested = false;
    const updateFromScrollPosition = () => {
        frameRequested = false;
        const marker = window.scrollY + parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) + window.innerHeight * 0.2;
        let currentSection = sections[0];

        sections.forEach(section => {
            if (section.offsetTop <= marker) currentSection = section;
        });
        updateCurrentSection(currentSection.id);
    };

    window.addEventListener('scroll', () => {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(updateFromScrollPosition);
    }, { passive: true });

    updateFromScrollPosition();
}

/**
 * ------------------------------------------------------------------------
 * 1. SCROLL ANIMATIONS
 * ------------------------------------------------------------------------
 * Uses the Intersection Observer API to trigger fade-in animations
 * when elements scroll into the viewport.
 */
function initScrollAnimations() {
    // Select all elements with the class 'reveal'
    const revealElements = document.querySelectorAll('.reveal');

    // Configuration for the observer
    const observerOptions = {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: "0px"
    };

    // Create the observer instance
    const observer = new IntersectionObserver((entries, observerInstance) => {
        entries.forEach(entry => {
            // If the element is in the viewport
            if (entry.isIntersecting) {
                // Add 'active' class to trigger CSS transition
                entry.target.classList.add('active');

                // Optional: Stop observing after animation triggers once
                // observerInstance.unobserve(entry.target); 
            }

        });
    }, observerOptions);

    // Attach observer to each element
    revealElements.forEach(el => observer.observe(el));

    console.log(`[Animation] Observer initialized on ${revealElements.length} elements.`);
}

function initPhotographyGallery() {
    const carousel = document.querySelector('[data-photography-carousel]');
    const lightbox = document.querySelector('.photo-lightbox');
    if (!carousel || !lightbox) return;

    const slides = [...carousel.querySelectorAll('.photography-slide')];
    const dots = carousel.querySelector('.photography-dots');
    const lightboxImage = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('figcaption');
    let activeIndex = 0;
    let previousFocus;

    const showSlide = index => {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            let offset = slideIndex - activeIndex;
            if (offset > slides.length / 2) offset -= slides.length;
            if (offset < -slides.length / 2) offset += slides.length;
            slide.classList.toggle('is-active', slideIndex === activeIndex);
            slide.setAttribute('aria-hidden', String(slideIndex !== activeIndex));
            slide.style.setProperty('--slide-offset', offset);
            slide.toggleAttribute('inert', Math.abs(offset) > 1);
        });
        dots.querySelectorAll('button').forEach((dot, dotIndex) => {
            dot.classList.toggle('is-active', dotIndex === activeIndex);
            dot.setAttribute('aria-selected', String(dotIndex === activeIndex));
        });
    };

    const updateLightbox = () => {
        const image = slides[activeIndex].querySelector('img');
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightboxCaption.textContent = slides[activeIndex].querySelector('figcaption').textContent;
    };

    slides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'photography-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Show photograph ${index + 1}`);
        dot.addEventListener('click', () => showSlide(index));
        dots.appendChild(dot);
        slide.querySelector('.photography-image-button').addEventListener('click', () => {
            previousFocus = document.activeElement;
            showSlide(index);
            updateLightbox();
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
            lightbox.querySelector('.photo-lightbox-close').focus();
        });
    });

    const closeLightbox = () => {
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (previousFocus) previousFocus.focus();
    };
    const move = direction => {
        showSlide(activeIndex + direction);
        updateLightbox();
    };

    carousel.querySelector('.photography-prev').addEventListener('click', () => move(-1));
    carousel.querySelector('.photography-next').addEventListener('click', () => move(1));
    lightbox.querySelector('.photo-lightbox-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.photo-lightbox-prev').addEventListener('click', () => move(-1));
    lightbox.querySelector('.photo-lightbox-next').addEventListener('click', () => move(1));
    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', event => {
        if (!lightbox.hidden) {
            if (event.key === 'Escape') closeLightbox();
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
        }
    });
    showSlide(0);
}

/**
 * ------------------------------------------------------------------------
 * 2. UI INTERACTIVITY
 * ------------------------------------------------------------------------
 * Handles the "Back to Top" button.
 */
function initScrollUI() {
    const backToTopBtn = document.querySelector('.back-to-top');

    // Safety check if elements exist
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        const viewportHeight = window.innerHeight;
        const totalDocHeight = document.body.offsetHeight;

        // --- Logic for Back to Top Button ---
        // Show it when user is near the bottom of the page
        const isNearBottom = (viewportHeight + currentScroll) >= (totalDocHeight - 500);

        if (isNearBottom) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    // Smooth scroll to top when button is clicked
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/**
 * ------------------------------------------------------------------------
 * 3. MOBILE NAVIGATION
 * ------------------------------------------------------------------------
 * Manages the full-screen overlay menu triggered by the hamburger icon.
 */
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navOverlay = document.getElementById('nav-overlay');
    const overlayLinks = document.querySelectorAll('.overlay-link');
    let previouslyFocusedElement;

    // Check if elements exist before adding listeners
    if (!hamburger || !navOverlay) return;

    const closeMenu = () => {
        hamburger.classList.remove('active');
        navOverlay.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        navOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (previouslyFocusedElement) previouslyFocusedElement.focus();
    };

    // Toggle Menu Open/Close
    hamburger.addEventListener('click', () => {
        const isActive = hamburger.classList.toggle('active');
        navOverlay.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', String(isActive));
        navOverlay.setAttribute('aria-hidden', String(!isActive));

        // Prevent scrolling background body when menu is open
        document.body.style.overflow = isActive ? 'hidden' : '';
        if (isActive) {
            previouslyFocusedElement = document.activeElement;
            if (overlayLinks.length > 0) overlayLinks[0].focus();
        } else {
            closeMenu();
        }
    });

    // Close menu when a navigation link is clicked
    overlayLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', event => {
        if (!navOverlay.classList.contains('open')) return;

        if (event.key === 'Escape') {
            closeMenu();
            return;
        }

        if (event.key === 'Tab' && overlayLinks.length > 0) {
            const firstLink = overlayLinks[0];
            const lastLink = overlayLinks[overlayLinks.length - 1];

            if (event.shiftKey && document.activeElement === firstLink) {
                event.preventDefault();
                lastLink.focus();
            } else if (!event.shiftKey && document.activeElement === lastLink) {
                event.preventDefault();
                firstLink.focus();
            }
        }
    });
}

/**
 * ------------------------------------------------------------------------
 * 4. STATS COUNTER ANIMATION
 * ------------------------------------------------------------------------
 * Animates numbers counting up when they scroll into view.
 */
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const targetValue = counter.getAttribute('data-target'); // e.g., "3000"

                // Animate
                animateSlotMachine(counter, targetValue);

                observer.unobserve(counter);
            }

        });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
        observer.observe(counter);
    });
}

function initLeetCodeStats() {
    const solvedElements = [...document.querySelectorAll('.leetcode-solved')];
    const viewsElements = [...document.querySelectorAll('.leetcode-views')];
    const statElement = solvedElements[0];
    if (!statElement && !viewsElements.length) return;

    const username = statElement?.getAttribute('data-username') || 'maniharanchary';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderStat = (element, value) => {
        const formattedValue = Number(value).toLocaleString();
        if (reduceMotion) {
            element.textContent = formattedValue;
        } else {
            animateSlotMachine(element, formattedValue);
        }
    };

    let latestSolved = Number(statElement?.dataset.fallback || 420);
    let latestViews = Number(viewsElements[0]?.dataset.fallback || 4843);
    const animatedElements = new Set();

    // Render hero view count immediately on load so it is never missing
    const heroViews = document.querySelector('.hero-view-count');
    if (heroViews) {
        animatedElements.add(heroViews);
        renderStat(heroViews, latestViews);
    }

    // IntersectionObserver triggers animation when other stats are scrolled into view
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                if (!animatedElements.has(el)) {
                    animatedElements.add(el);
                    if (el.classList.contains('leetcode-solved')) {
                        renderStat(el, latestSolved);
                    } else if (el.classList.contains('leetcode-views')) {
                        renderStat(el, latestViews);
                    }
                }
            }
        });
    }, { threshold: 0.1 });

    solvedElements.forEach(el => observer.observe(el));
    viewsElements.forEach(el => {
        if (el !== heroViews) observer.observe(el);
    });

    let lastFetched = 0;
    const REFRESH_INTERVAL = 5 * 60 * 1000; // Auto-update every 5 minutes

    const fetchStats = async () => {
        lastFetched = Date.now();

        // 1. Fetch live solved problems from alfa-leetcode-api
        try {
            const response = await fetch(`https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/solved`);
            if (!response.ok) throw new Error(`LeetCode solved request failed: ${response.status}`);
            const result = await response.json();
            const solved = result.solvedProblem;
            if (typeof solved === 'number' && solved > 0) {
                const changed = solved !== latestSolved;
                latestSolved = solved;
                solvedElements.forEach(el => {
                    if (animatedElements.has(el)) {
                        if (changed) renderStat(el, latestSolved);
                    } else {
                        // Will animate with latestSolved when scrolled into view
                    }
                });
            }
        } catch (error) {
            console.warn('[LeetCode] Could not load live solved stats:', error.message);
        }

        // 2. Fetch views (or keep latest fallback)
        try {
            const communityQuery = `
                query communityStats($username: String!) {
                    matchedUser(username: $username) {
                        profile {
                            postViewCount
                        }
                    }
                }
            `;
            const viewsResponse = await fetch('https://leetcode.com/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: communityQuery, variables: { username } })
            });
            if (viewsResponse.ok) {
                const result = await viewsResponse.json();
                const views = result.data?.matchedUser?.profile?.postViewCount;
                if (typeof views === 'number' && views > 0) {
                    const changed = views !== latestViews;
                    latestViews = views;
                    viewsElements.forEach(el => {
                        if (animatedElements.has(el) && changed) {
                            renderStat(el, latestViews);
                        }
                    });
                }
            }
        } catch (error) {
            // Keep current views without breaking
        }
    };

    // Initial fetch in background
    fetchStats();

    // Auto-refresh every 5 minutes
    setInterval(fetchStats, REFRESH_INTERVAL);

    // Refresh when user returns to tab if 5+ minutes have passed
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && Date.now() - lastFetched >= REFRESH_INTERVAL) {
            fetchStats();
        }
    });
}

function animateSlotMachine(container, targetString) {
    // Clear initial content
    container.innerHTML = '';
    container.style.display = 'inline-flex';
    container.style.overflow = 'hidden';
    container.style.height = '1.2em';

    const strips = [];

    // Add Digits
    for (let i = 0; i < targetString.length; i++) {
        const digit = targetString[i];

        // Wrapper for the strip
        const digitWrapper = document.createElement('span');
        digitWrapper.className = 'slot-digit';

        // The strip of numbers
        const strip = document.createElement('span');
        strip.className = 'slot-strip';

        // Decide direction: 50% Up, 50% Down
        const direction = Math.random() > 0.5 ? 'up' : 'down';

        const loops = 3;
        const targetNum = parseInt(digit, 10);

        if (!isNaN(targetNum)) {
            const numArr = [];
            for (let j = 0; j < loops * 10; j++) {
                numArr.push(j % 10);
            }

            // Ensure we end with the target digit
            let current = 0;
            while (current <= targetNum) {
                numArr.push(current);
                current++;
            }

            let visualNums = [...numArr];
            if (direction === 'down') {
                visualNums.reverse();
            }

            // Fill Strip
            strip.innerHTML = visualNums.join('<br>');
            digitWrapper.appendChild(strip);
            container.appendChild(digitWrapper);

            // Initial State
            const startTransform = direction === 'up' ? 'translateY(0)' : 'translateY(calc(-100% + 1.2em))';
            const endTransform = direction === 'up' ? 'translateY(calc(-100% + 1.2em))' : 'translateY(0)';
            strip.style.transform = startTransform;

            const duration = 1200 + Math.random() * 800;
            strips.push({ strip, endTransform, duration });
        } else {
            // Non-numeric (e.g., ',')
            const span = document.createElement('span');
            span.textContent = digit;
            span.className = 'slot-symbol';
            container.appendChild(span);
        }
    }

    const maxDuration = strips.length > 0 ? Math.max(...strips.map(s => s.duration)) : 0;

    // Double requestAnimationFrame ensures browser paints initial state before triggering transition
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            strips.forEach(({ strip, endTransform, duration }) => {
                strip.style.transition = `transform ${duration}ms cubic-bezier(0.1, 0.7, 0.1, 1)`;
                strip.style.transform = endTransform;
            });
        });
    });

    // Solidify into clean static text after the animation completes so it never clips or disappears
    if (maxDuration > 0) {
        setTimeout(() => {
            container.textContent = targetString;
            container.style.height = '';
            container.style.overflow = '';
        }, maxDuration + 80);
    }
}
