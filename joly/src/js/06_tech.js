/**
 * Joly Tech Variant Animations
 * Features: Terminal Typing, Scanning HUD, and Staggered Glitch Reveal
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Terminal Typing Effect for Hero Panel
    const textarea = document.querySelector('.hero-panel textarea');
    if (textarea) {
        const textToType = ">> INITIALIZING JOLY_CORE...\n>> CONNECTING WORKFLOW NODES...\n>> STATUS: ALL_SYSTEMS_OPTIMIZED.\n>> READY FOR DEPLOYMENT.";
        let i = 0;
        textarea.value = "";
        
        function type() {
            if (i < textToType.length) {
                textarea.value += textToType.charAt(i);
                i++;
                setTimeout(type, 30);
                textarea.scrollTop = textarea.scrollHeight;
            }
        }
        
        // Start typing when section is visible
        const heroPanel = document.querySelector('.hero-panel');
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                type();
                observer.unobserve(heroPanel);
            }
        }, { threshold: 0.5 });
        observer.observe(heroPanel);
    }

    // 2. Intersection Observer for Reveals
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

    // 3. Staggered Card Content Reveal
    const solutionCards = document.querySelectorAll('.solution-card');
    solutionCards.forEach((card, index) => {
        card.classList.add('tech-border-draw');
        card.style.transitionDelay = `${index * 0.1}s`;
    });

    // 4. Glitch Hover on Title
    const title = document.querySelector('.hero-title');
    if (title) {
        title.classList.add('glitch-hover');
    }

    // 5. Animate Stats (Binary / Tech feel)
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
                
                // Randomly flicker binary if it's not the final value
                if (progress < 1 && Math.random() > 0.8) {
                    stat.innerText = Math.random().toString(2).substr(2, 4) + suffix;
                } else {
                    stat.innerText = current + suffix;
                }

                if (progress < 1) requestAnimationFrame(update);
                else stat.innerText = targetStr;
            };
            requestAnimationFrame(update);
        });
    };

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        const statObs = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateStats(entries[0].target);
                statObs.unobserve(statsSection);
            }
        }, { threshold: 0.5 });
        statObs.observe(statsSection);
    }
});
