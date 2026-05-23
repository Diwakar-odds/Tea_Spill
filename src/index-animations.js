export function initIndexAnimations() {
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('navbar');
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Mobile menu
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {      
            document.getElementById('mobile-menu').classList.add('open');
        });
    }
    
    const menuClose = document.getElementById('mobile-menu-close');
    if (menuClose) {
        menuClose.addEventListener('click', closeMobileMenu);
    }

    function closeMobileMenu() {
        const menu = document.getElementById('mobile-menu');
        if (menu) menu.classList.remove('open');
    }
    window.closeMobileMenu = closeMobileMenu;

    // Animate elements on scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .step, .sample-card, .college-chip').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
}