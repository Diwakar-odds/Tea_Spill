export function initTopbarScroll() {
  const topbar = document.getElementById('topbar');
  if (!topbar) return;

  let lastScrollY = window.scrollY;
  
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    // Ignore elastic scroll bounds (iOS bouncing)
    if (currentScrollY <= 0) {
      topbar.classList.remove('hide-on-scroll');
      lastScrollY = currentScrollY;
      return;
    }
    
    // If scrolling down, hide topbar
    if (currentScrollY > lastScrollY && currentScrollY > 50) {
      topbar.classList.add('hide-on-scroll');
    } 
    // If scrolling up, show topbar
    else if (currentScrollY < lastScrollY) {
      topbar.classList.remove('hide-on-scroll');
    }
    
    lastScrollY = currentScrollY;
  }, { passive: true });
}
