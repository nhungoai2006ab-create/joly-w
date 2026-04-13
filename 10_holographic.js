/**
 * Joly Holographic Variant Animations
 * Features: Prismatic Mouse Interaction, Refraction Scroll, and Shimmer Reveals
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Shimmer Reveal Observer
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el, index) => {
        el.style.transitionDelay = `${index * 0.1}s`;
        revealObserver.observe(el);
    });

    // 2. Prismatic Mouse Interaction
    const glassElements = document.querySelectorAll('.stat, .hero-panel, .solution-card, .email-card');
    glassElements.forEach(el => {
        el.classList.add('prismatic');
        el.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { left, top, width, height } = el.getBoundingClientRect();
            
            const x = (clientX - left) / width;
            const y = (clientY - top) / height;
            
            // Subtle refraction tilt and color shift
            el.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-5px)`;
            el.style.borderColor = `rgba(76, 201, 240, ${0.5 + x * 0.5})`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
            el.style.borderColor = '';
        });
    });

    // 3. Refraction Scroll Effect
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const speed = 0.05;
        
        // Slightly shift background orbs for depth
        const orbs = document.querySelectorAll('.bg-overlay::before, .bg-overlay::after');
        // Since we can't easily target pseudo-elements with JS, 
        // we use the #pl or other elements if available.
        // We'll just shift the main overlay or individual decorative elements.
        const overlay = document.querySelector('.bg-overlay');
        if (overlay) {
            overlay.style.transform = `translateY(${scrolled * speed}px)`;
        }
    });

    // 4. Spectrum Number Counter
    const animateStats = (container) => {
        const stats = container.querySelectorAll('strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.-]/g, ''));
            const suffix = targetStr.replace(/[0-9.-]/g, '');
            const duration = 2500;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Fancy ease out
                const eased = 1 - Math.pow(1 - progress, 5); 
                
                const current = (eased * targetNum).toFixed(targetNum % 1 === 0 ? 0 : 1);
                stat.innerText = current + suffix;
                
                // Randomly glow color during count
                if (progress < 1) {
                    stat.style.color = progress > 0.5 ? '#fff' : 'var(--holo-cyan)';
                } else {
                    stat.style.color = '';
                }

                if (progress < 1) requestAnimationFrame(update);
                else stat.innerText = targetStr;
            };
            requestAnimationFrame(update);
        });
    };

    const statsSections = document.querySelectorAll('.hero-stats, .solution-proof');
    statsSections.forEach(section => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateStats(entries[0].target);
                observer.unobserve(section);
            }
        }, { threshold: 0.5 });
        observer.observe(section);
    });

    // 5. Typing Effect for Dynamic Text (Holographic Spectrum)
    const dynamicText = document.querySelector('.typed-word');
    if (dynamicText) {
        const words = ['daily operations', 'cross-tool flows', 'billing cycles', 'data intelligence'];
        let wordIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let typeSpeed = 80;

        function type() {
            const currentWord = words[wordIdx];
            if (isDeleting) {
                dynamicText.innerText = currentWord.substring(0, charIdx - 1);
                charIdx--;
                typeSpeed = 40;
            } else {
                dynamicText.innerText = currentWord.substring(0, charIdx + 1);
                charIdx++;
                typeSpeed = 80;
            }

            if (!isDeleting && charIdx === currentWord.length) {
                isDeleting = true;
                typeSpeed = 2500;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                wordIdx = (wordIdx + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(type, typeSpeed);
        }
        setTimeout(type, 1500);
    }
});
