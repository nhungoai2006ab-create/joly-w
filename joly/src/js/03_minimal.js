/**
 * Joly Minimal Variant Animations
 * Features: Typography Line Reveal, Staggered Card Reveal, and Smooth Stats
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Line Reveal for Titles
    const titles = document.querySelectorAll('.hero-title, .section-title');
    titles.forEach(title => {
        const text = title.innerHTML;
        // Simple wrap each line or part in a span if not already done manually
        // For simplicity, we just add the classes if the HTML already has some structure
        // or we can just apply reveal to the whole block.
        title.classList.add('reveal');
    });

    // 2. Intersection Observer with Stagger
    const revealOptions = {
        threshold: 0.15,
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

    // 3. Staggered reveal for grid items
    const grids = document.querySelectorAll('.solution-grid, .hero-stats');
    grids.forEach(grid => {
        const items = grid.children;
        Array.from(items).forEach((item, index) => {
            item.classList.add('reveal');
            item.style.transitionDelay = `${index * 0.1}s`;
            revealObserver.observe(item);
        });
    });

    // 4. Smooth Stats Count-up
    const animateStats = (container) => {
        const stats = container.querySelectorAll('.stat strong, .proof-stat strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.]/g, ''));
            const suffix = targetStr.replace(/[0-9.]/g, '');
            const duration = 2500;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 4); // Quartic ease out
                const current = Math.floor(eased * targetNum);
                stat.innerText = current + suffix;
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
                observer.unobserve(entries[0].target);
            }
        }, { threshold: 0.5 });
        observer.observe(section);
    });
});
