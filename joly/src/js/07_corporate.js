/**
 * Joly Corporate Variant Animations
 * Features: High-Confidence Counting, Smooth Staggered Reveals, and Professional Card Elevations
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Professional Scroll Reveal Observer
    const revealOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it's the hero side, trigger staggered stats
                if (entry.target.classList.contains('hero-side')) {
                    const stats = entry.target.querySelectorAll('.stat');
                    stats.forEach((s, idx) => {
                        s.classList.add('stagger-item');
                        setTimeout(() => s.classList.add('active'), idx * 100);
                    });
                }
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Firm Number Counter (Professional ease)
    const animateNumbers = (container) => {
        const numbers = container.querySelectorAll('strong');
        numbers.forEach(num => {
            const targetStr = num.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.-]/g, ''));
            const suffix = targetStr.replace(/[0-9.-]/g, '');
            const duration = 1500;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // Cubic ease out
                const current = Math.floor(eased * targetNum);
                
                num.innerText = current + suffix;
                
                if (progress < 1) requestAnimationFrame(update);
                else num.innerText = targetStr;
            };
            requestAnimationFrame(update);
        });
    };

    const statsContainer = document.querySelector('.hero-stats');
    if (statsContainer) {
        const statsObs = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateNumbers(entries[0].target);
                statsObs.unobserve(statsContainer);
            }
        }, { threshold: 0.5 });
        statsObs.observe(statsContainer);
    }

    const proofContainer = document.querySelector('.solution-proof');
    if (proofContainer) {
        const proofObs = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateNumbers(entries[0].target);
                proofObs.unobserve(proofContainer);
            }
        }, { threshold: 0.5 });
        proofObs.observe(proofContainer);
    }

    // 3. Simple typing for Dynamic Text in Hero
    const dynamicText = document.querySelector('.typed-word');
    if (dynamicText) {
        const words = ['daily operations', 'team workflows', 'billing cycles', 'data pipelines'];
        let wordIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function typeLoop() {
            const currentWord = words[wordIdx];
            if (isDeleting) {
                dynamicText.innerText = currentWord.substring(0, charIdx - 1);
                charIdx--;
                typeSpeed = 50;
            } else {
                dynamicText.innerText = currentWord.substring(0, charIdx + 1);
                charIdx++;
                typeSpeed = 100;
            }

            if (!isDeleting && charIdx === currentWord.length) {
                isDeleting = true;
                typeSpeed = 2000; // Pause at end
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                wordIdx = (wordIdx + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(typeLoop, typeSpeed);
        }
        setTimeout(typeLoop, 1000);
    }
});
