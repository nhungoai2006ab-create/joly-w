/**
 * Joly Space Variant Animations
 * Features: Star Parallax, Floating Motion, and Scroll Reveal
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Reveal with Stagger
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
    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Floating Elements
    const floatingElements = document.querySelectorAll('.hero-panel, .hero-stats, .section-panel, .email-card');
    floatingElements.forEach((el, index) => {
        el.classList.add('floating');
        el.style.animationDelay = `${index * 0.5}s`;
    });

    // 3. Star Parallax on Scroll
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        // Move the body background slightly
        document.body.style.backgroundPositionY = `${scrolled * 0.1}px`;
        
        // Move nebula blooms
        const blooms = document.querySelectorAll('.nebula-bloom');
        blooms.forEach((bloom, index) => {
            const speed = (index + 1) * 0.2;
            bloom.style.transform = `translateY(${scrolled * speed * 0.1}px)`;
        });
    });

    // 4. Animate Stats
    const animateStats = (container) => {
        const stats = container.querySelectorAll('.stat strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.]/g, ''));
            const suffix = targetStr.replace(/[0-9.]/g, '');
            const duration = 2000;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const current = Math.floor(progress * targetNum);
                stat.innerText = current + suffix;
                if (progress < 1) requestAnimationFrame(update);
                else stat.innerText = targetStr;
            };
            requestAnimationFrame(update);
        });
    };

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        const statObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateStats(entries[0].target);
                statObserver.unobserve(entries[0].target);
            }
        }, { threshold: 0.5 });
        statObserver.observe(statsSection);
    }
});
