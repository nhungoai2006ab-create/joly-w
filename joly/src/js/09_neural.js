class NeuralNetwork {
  constructor() {
    this.canvas = document.getElementById('neural-canvas');
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.connectionDistance = 150;
    this.mouse = { x: null, y: null, radius: 200 };
    
    this.init();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });
    window.addEventListener('mouseout', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.createNodes();
  }
  
  createNodes() {
    this.nodes = [];
    // Adjust density based on screen size
    const nodeCount = (this.canvas.width * this.canvas.height) / 12000;
    
    for (let i = 0; i < nodeCount; i++) {
      this.nodes.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2 + 1
      });
    }
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    for (let i = 0; i < this.nodes.length; i++) {
      let n1 = this.nodes[i];
      
      // Move
      n1.x += n1.vx;
      n1.y += n1.vy;
      
      // Bounce
      if (n1.x < 0 || n1.x > this.canvas.width) n1.vx *= -1;
      if (n1.y < 0 || n1.y > this.canvas.height) n1.vy *= -1;
      
      // Mouse interaction
      if (this.mouse.x != null) {
        let dx = this.mouse.x - n1.x;
        let dy = this.mouse.y - n1.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.mouse.radius) {
          // Push away slightly
          const force = (this.mouse.radius - distance) / this.mouse.radius;
          n1.x -= dx * force * 0.03;
          n1.y -= dy * force * 0.03;
          
          // Draw connection to mouse
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(192, 132, 252, ${0.4 * force})`; // Tech Purple glow
          this.ctx.lineWidth = 1;
          this.ctx.moveTo(n1.x, n1.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.stroke();
        }
      }
      
      // Draw node
      this.ctx.beginPath();
      this.ctx.arc(n1.x, n1.y, n1.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(192, 132, 252, 0.8)';
      this.ctx.fill();
      
      // Connect to other nodes
      for (let j = i + 1; j < this.nodes.length; j++) {
        let n2 = this.nodes[j];
        let dx = n1.x - n2.x;
        let dy = n1.y - n2.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.connectionDistance) {
          const opacity = 1 - (distance / this.connectionDistance);
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(147, 51, 234, ${opacity * 0.5})`; // Deep purple line
          this.ctx.lineWidth = 1;
          this.ctx.moveTo(n1.x, n1.y);
          this.ctx.lineTo(n2.x, n2.y);
          this.ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(() => this.animate());
  }
  
  init() {
    this.resize();
    this.createNodes();
    this.animate();
    this.setupReveal();
  }

  setupReveal() {
    // Reveal Observer
    const revealOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          if (entry.target.classList.contains('solution-card')) {
             entry.target.classList.add('node-pulse');
          }
        }
      });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // Stats Counter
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
          observer.unobserve(el);
        }
      }, { threshold: 0.5 });
      observer.observe(el);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new NeuralNetwork();
});
