const fs = require('fs');
const content = fs.readFileSync('css/index.css', 'utf8');

const replacement = `
@keyframes toast-drop-in {
  from { opacity: 0; transform: translateY(-12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ─── Responsive ─── */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }
  .sidebar.open {
    transform: translateX(0);
    box-shadow: var(--shadow-lg);
  }
  .main-content {
    margin-left: 0;
  }
  .topbar {
    display: flex;
    left: 0;
  }
  .bottom-nav {
    display: flex;
  }
  .page {
    padding: calc(var(--topbar-height) + var(--space-lg) + env(safe-area-inset-top, 0px)) var(--space-lg) calc(var(--bottomnav-height) + var(--space-lg) + env(safe-area-inset-bottom, 0px));
  }
}

/* ─── Skeleton Loading ─── */
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
.skeleton {
  background: var(--bg-elevated);
  background-image: linear-gradient(90deg, var(--bg-elevated) 0px, var(--bg-card-hover) 40px, var(--bg-elevated) 80px);
  background-size: 1000px 100%;
  animation: shimmer 2s infinite linear forwards;
  border-radius: var(--radius-sm);
}
`;

const indexStart = content.indexOf('.toast.is-hiding {');
if (indexStart !== -1) {
  const ptrStart = content.indexOf('.ptr-container {', indexStart);
  if (ptrStart !== -1) {
    // Find the comment right before it by looking back from ptrStart
    const commentStart = content.lastIndexOf('/*', ptrStart);
    const startStr = content.substring(0, indexStart);
    const endStr = content.substring(commentStart);
    const fixedContent = startStr + '.toast.is-hiding {\n  opacity: 0;\n  transform: translateY(-10px);\n}\n' + replacement + '\n' + endStr;
    fs.writeFileSync('css/index.css', fixedContent);
    console.log('Fixed css/index.css successfully!');
  } else {
    console.log('ptr-container not found');
  }
} else {
  console.log('toast.is-hiding not found');
}
