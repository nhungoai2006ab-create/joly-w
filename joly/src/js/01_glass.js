/**
 * Joly Glass Variant Animations
 * Features: Scroll Reveal, Interactive Stats, and Subtle Parallax
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Intersection Observer for Scroll Reveal
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // stop observing after reveal (optional)
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Mouse Parallax for Bubbles
    const bubbles = document.querySelectorAll('.bubble');
    document.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        bubbles.forEach((bubble, index) => {
            const speed = (index + 1) * 0.02;
            const x = (centerX - clientX) * speed;
            const y = (centerY - clientY) * speed;
            bubble.style.transform = `translate(${x}px, ${y}px)`;
        });
    });

    // 3. Add Shimmer to Glass Cards
    const glassCards = document.querySelectorAll('.hero-panel, .section-panel, .solution-card, .email-card');
    glassCards.forEach(card => card.classList.add('shimmer-active'));

    // 4. Animate Stats on View
    const statObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStats(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        statObserver.observe(statsSection);
    }

    function animateStats(container) {
        const stats = container.querySelectorAll('.stat strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.]/g, ''));
            const suffix = targetStr.replace(/[0-9.]/g, '');
            
            let start = 0;
            const duration = 2000;
            const startTime = performance.now();

            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const current = Math.floor(progress * targetNum);
                
                stat.innerText = current + suffix;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    stat.innerText = targetStr; 
                }
            }
            requestAnimationFrame(update);
        });
    }
});
