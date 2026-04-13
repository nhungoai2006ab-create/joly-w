/**
 * Joly 3D Variant Animations
 * Features: Interactive 3D Tilt, Scroll Depth Parallax, and Card Reveal
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. 3D Tilt Effect
    const tiltElements = document.querySelectorAll('.hero-panel, .solution-card, .email-card, .stat');
    
    const handleTilt = (e, el) => {
        const { clientX, clientY } = e;
        const { left, top, width, height } = el.getBoundingClientRect();
        
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        
        const mouseX = clientX - centerX;
        const mouseY = clientY - centerY;
        
        const rotateX = (-mouseY / height) * 20; // Max 20deg
        const rotateY = (mouseX / width) * 20;
        
        el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    };

    const resetTilt = (el) => {
        el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    };

    tiltElements.forEach(el => {
        el.style.transition = 'transform 0.1s ease-out';
        el.addEventListener('mousemove', (e) => handleTilt(e, el));
        el.addEventListener('mouseleave', () => resetTilt(el));
    });

    // 2. Scroll Parallax for Background Orbs
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const orb1 = document.querySelector('.orb-1');
        const orb2 = document.querySelector('.orb-2');
        const hill1 = document.querySelector('.hill-1');
        const hill2 = document.querySelector('.hill-2');

        if (orb1) orb1.style.transform = `translateY(${scrolled * 0.15}px)`;
        if (orb2) orb2.style.transform = `translateY(${scrolled * -0.1}px)`;
        if (hill1) hill1.style.transform = `translateY(${scrolled * 0.05}px)`;
        if (hill2) hill2.style.transform = `translateY(${scrolled * 0.08}px)`;
    });

    // 3. Staggered reveal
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

    // 4. Animate Stats
    const animateStats = (container) => {
        const stats = container.querySelectorAll('.stat strong, .proof-abs strong');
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

    const statsElements = document.querySelectorAll('.hero-stats, .solution-proof');
    statsElements.forEach(el => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateStats(entries[0].target);
                observer.unobserve(entries[0].target);
            }
        }, { threshold: 0.5 });
        observer.observe(el);
    });
});
