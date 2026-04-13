/**
 * Joly Clay Variant Animations
 * Features: Squishy Hover, Soft Shadow Shift, and Bouncing Reveals
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Elastic Reveal Observer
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

    // 2. Mouse-Reactive Shadow Shift for Cards
    const clayCards = document.querySelectorAll('.solution-card, .stat, .hero-panel, .email-card');
    
    clayCards.forEach(card => {
        card.classList.add('squish-active', 'clay-depth');
        
        card.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { left, top, width, height } = card.getBoundingClientRect();
            
            const centerX = left + width / 2;
            const centerY = top + height / 2;
            
            const moveX = (clientX - centerX) / 10;
            const moveY = (clientY - centerY) / 10;
            
            // Adjust box shadow based on mouse position
            card.style.boxShadow = `${8 + moveX}px ${8 + moveY}px 20px rgba(138, 107, 160, 0.25), ${-8 + moveX}px ${-8 + moveY}px 20px rgba(255,255,255,1), inset 4px 4px 8px rgba(255, 255, 255, 0.8), inset -4px -4px 8px rgba(138, 107, 160, 0.15)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = ''; // Reset to CSS default
        });
    });

    // 3. Bouncy Count-up for Stats
    const animateStats = (container) => {
        const stats = container.querySelectorAll('strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.-]/g, ''));
            const suffix = targetStr.replace(/[0-9.-]/g, '');
            const duration = 2000;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Elastic out easing
                const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress) * Math.sin((progress * 10 - 0.75) * ((2 * Math.PI) / 3));
                
                const current = (eased * targetNum).toFixed(targetNum % 1 === 0 ? 0 : 1);
                stat.innerText = current + suffix;
                
                if (progress < 1) requestAnimationFrame(update);
                else stat.innerText = targetStr;
            };
            requestAnimationFrame(update);
        });
    };

    const statsElements = document.querySelectorAll('.hero-stats, .solution-proof');
    statsElements.forEach(el => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateStats(entries[0].target);
                observer.unobserve(el);
            }
        }, { threshold: 0.5 });
        observer.observe(el);
    });
});
