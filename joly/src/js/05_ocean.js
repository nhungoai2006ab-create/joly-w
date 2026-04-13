/**
 * Joly Ocean Variant Animations
 * Features: Fluid Reveals, Bubble Parallax, and Stats Counting
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Fluid Reveal Observer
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

    // 2. Stats Counting Animation
    const animateStats = (container) => {
        const stats = container.querySelectorAll('strong');
        stats.forEach(stat => {
            const targetStr = stat.innerText;
            const targetNum = parseFloat(targetStr.replace(/[^0-9.-]/g, ''));
            const suffix = targetStr.replace(/[0-9.-]/g, '');
            const prefix = targetStr.startsWith('-') ? '-' : '';
            const cleanTarget = Math.abs(targetNum);
            
            const duration = 2000;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out quint
                const eased = 1 - Math.pow(1 - progress, 5); 
                
                const current = (eased * cleanTarget).toFixed(cleanTarget % 1 === 0 ? 0 : 1);
                stat.innerText = prefix + current + suffix;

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

    // 3. Bubble System (Improved)
    const pl = document.getElementById('pl');
    if (pl) {
        function spawnBubble() {
            if (document.hidden) return;
            const b = document.createElement('div');
            b.className = 'rb';
            const s = Math.random() * 13 + 4;
            const l = Math.random() * 100;
            const d = Math.random() * 12 + 14;
            const drift = (Math.random() - .5) * 90;
            const col = Math.random() < .5 ? 'rgba(0,200,255,.5)' : 'rgba(180,80,255,.4)';
            
            b.style.cssText = `
                width: ${s}px;
                height: ${s}px;
                left: ${l}%;
                animation-duration: ${d}s;
                background: radial-gradient(circle at 30% 30%, ${col}, rgba(0,0,100,.05));
                --d: ${drift}px;
            `;
            
            pl.appendChild(b);
            setTimeout(() => b.remove(), d * 1000);
        }

        setInterval(spawnBubble, 700);
        for (let i = 0; i < 12; i++) {
            setTimeout(spawnBubble, Math.random() * 4000);
        }
        
        // Parallax effect on bubbles based on mouse movement
        window.addEventListener('mousemove', (e) => {
            const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
            const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
            pl.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    }

    // 4. Typing Effect for Dynamic Text
    const dynamicText = document.querySelector('.typed-word');
    if (dynamicText) {
        const words = ['daily operations', 'team workflows', 'billing cycles', 'data intelligence'];
        let wordIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function type() {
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
                typeSpeed = 2000;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                wordIdx = (wordIdx + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(type, typeSpeed);
        }
        setTimeout(type, 1000);
    }
});
