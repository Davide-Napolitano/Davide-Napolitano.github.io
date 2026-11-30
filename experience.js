(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-button');
  let preference;
  try { preference = localStorage.getItem('dn-motion'); } catch { /* Optional storage. */ }
  const paused = () => root.classList.contains('motion-paused') || reduced.matches;
  function motion(value, save = false) {
    root.classList.toggle('motion-paused', value);
    motionButton.setAttribute('aria-pressed', String(value));
    motionButton.setAttribute('aria-label', value ? 'Attiva le animazioni' : 'Metti in pausa le animazioni');
    motionButton.querySelector('.motion-label').textContent = value ? 'Attiva animazioni' : 'Pausa animazioni';
    if (save) { try { localStorage.setItem('dn-motion', value ? 'paused' : 'active'); } catch { /* Optional storage. */ } }
    document.dispatchEvent(new Event('motionchange'));
    updateScroll();
  }
  const journey = document.querySelector('.journey-section');
  const steps = [...document.querySelectorAll('.journey-step')];
  const progressBar = document.querySelector('.page-progress');
  const percentage = document.getElementById('journey-percent');
  let pending = false;
  function updateScroll() {
    const range = root.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${range > 0 ? scrollY / range : 0})`;
    root.classList.toggle('is-scrolled', scrollY > 40);
    const rect = journey.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)));
    journey.style.setProperty('--journey-progress', progress);
    percentage.textContent = `${Math.round(progress * 100).toString().padStart(2, '0')}%`;
    const index = Math.min(2, Math.floor(progress * 3));
    steps.forEach((step, i) => step.classList.toggle('is-active', paused() || i === index));
    pending = false;
  }
  motion(preference ? preference === 'paused' : reduced.matches);
  motionButton.addEventListener('click', () => motion(!root.classList.contains('motion-paused'), true));
  reduced.addEventListener('change', () => motion(reduced.matches));
  window.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  document.getElementById('year').textContent = new Date().getFullYear();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    root.classList.add('js');
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.lab-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        if (paused()) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--card-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--card-y', `${event.clientY - rect.top}px`);
      });
    });
    document.querySelectorAll('.magnetic').forEach(button => {
      button.addEventListener('pointermove', event => {
        if (paused()) return;
        const rect = button.getBoundingClientRect();
        button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .1}px, ${(event.clientY - rect.top - rect.height / 2) * .15}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }
  const projects = {
    network: { title: 'Network Scope', category: '01 / RETI · ACCESSI', description: 'Una rete semplificata e tre sistemi. Esplora le regole di accesso: ciò che il browser può raggiungere non coincide con ciò che può raggiungere l’API.' },
    hash: { title: 'Hash Lab', category: '02 / CRITTOGRAFIA · INTEGRITÀ', description: 'Una piccola modifica al testo cambia la sua impronta digitale. Calcola un hash SHA-256 nel browser. Un hash non è una cifratura: non esiste una chiave per decifrarlo.' },
    logs: { title: 'Log Watch', category: '03 / EVENTI · OSSERVAZIONE', description: 'Una sequenza di accessi interamente simulati. Filtra gli eventi e osserva i tentativi falliti: indizi da interpretare, non la prova automatica di un attacco.' }
  };
  const dialog = document.getElementById('project-dialog');
  const lab = document.getElementById('cyber-lab');
  let cleanup;
  let trigger;
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.project;
    trigger = button;
    document.getElementById('dialog-title').textContent = projects[key].title;
    document.getElementById('dialog-category').textContent = projects[key].category;
    document.getElementById('dialog-description').textContent = projects[key].description;
    cleanup?.();
    cleanup = window.CyberLab.mount(key, lab);
    dialog.showModal();
    document.body.classList.add('dialog-open');
    dialog.querySelector('.dialog-close').focus();
  }));
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    cleanup?.();
    cleanup = null;
    document.body.classList.remove('dialog-open');
    trigger?.focus({ preventScroll: true });
  });
  window.addEventListener('pageshow', updateScroll);
})();
