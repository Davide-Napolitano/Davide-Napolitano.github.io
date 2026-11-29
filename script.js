(() => {
  'use strict';
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-toggle');
  let userMotion = null;
  try { userMotion = localStorage.getItem('dn-motion'); } catch { /* Storage is optional. */ }
  function setMotion(paused, persist = false) {
    root.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Attiva le animazioni' : 'Riduci le animazioni');
    motionButton.querySelector('.motion-text').textContent = paused ? 'Attiva animazioni' : 'Pausa animazioni';
    if (persist) { try { localStorage.setItem('dn-motion', paused ? 'paused' : 'active'); } catch { /* Optional. */ } }
    document.dispatchEvent(new Event('motionchange'));
  }
  setMotion(userMotion ? userMotion === 'paused' : reducedMotion.matches);
  motionButton.addEventListener('click', () => setMotion(!root.classList.contains('motion-paused'), true));
  reducedMotion.addEventListener('change', () => setMotion(reducedMotion.matches));
  const canAnimate = () => !reducedMotion.matches && !root.classList.contains('motion-paused');

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    reveals.forEach(element => observer.observe(element));
    root.classList.add('js');
  }

  const progress = document.querySelector('.scroll-progress');
  let scrollPending = false;
  function updateScroll() {
    const height = root.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${height > 0 ? Math.max(0, Math.min(1, window.scrollY / height)) : 0})`;
    scrollPending = false;
  }
  window.addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  updateScroll();

  const clock = document.getElementById('clock');
  function updateClock() {
    const now = new Date();
    clock.textContent = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    clock.dateTime = now.toISOString();
  }
  updateClock();
  const clockTimer = setInterval(updateClock, 30000);
  document.getElementById('year').textContent = new Date().getFullYear();
  window.addEventListener('pagehide', () => clearInterval(clockTimer), { once: true });

  document.querySelectorAll('.wave-bars').forEach(wave => {
    for (let i = 0; i < 27; i++) {
      const bar = document.createElement('i');
      bar.style.setProperty('--height', `${20 + Math.abs(Math.sin(i * .43)) * 80}%`);
      bar.style.setProperty('--delay', `${-i * .12}s`);
      wave.appendChild(bar);
    }
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(element => {
      element.addEventListener('pointermove', event => {
        if (!canAnimate()) return;
        const rect = element.getBoundingClientRect();
        element.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .18}px, ${(event.clientY - rect.top - rect.height / 2) * .18}px)`;
      });
      element.addEventListener('pointerleave', () => { element.style.transform = ''; });
    });
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        if (!canAnimate()) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--tilt-x', `${(event.clientY - rect.top - rect.height / 2) / rect.height * -5}deg`);
        card.style.setProperty('--tilt-y', `${(event.clientX - rect.left - rect.width / 2) / rect.width * 5}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--tilt-x', '0deg'); card.style.setProperty('--tilt-y', '0deg'); });
    });
  }

  const projects = {
    orbital: { title: 'Orbital', category: '01 / VISUAL DESIGN · MOTION', description: 'Un’esplorazione di profondità, luce e movimento. Una piccola identità visiva costruita attorno a un’idea: cambiare prospettiva può trasformare anche la forma più semplice.', label: 'Orbita' },
    forma: { title: 'Forma', category: '02 / ART DIRECTION · INTERFACCE', description: 'Forme morbide, tipografia essenziale e colore. Un esercizio di direzione visiva per trovare equilibrio tra un linguaggio minimale e una personalità decisa.', label: 'Forma' },
    frequenza: { title: 'Frequenza', category: '03 / INTERACTION · WEB EXPERIENCE', description: 'Un ritmo visivo da controllare con un gesto. Un esperimento sulle interazioni: cambia l’intensità e osserva come la stessa struttura può comunicare un’energia diversa.', label: 'Energia' }
  };
  const dialog = document.getElementById('project-dialog');
  const stage = document.getElementById('demo-stage');
  const slider = document.getElementById('demo-slider');
  let lastTrigger = null;
  document.querySelectorAll('[data-project]').forEach(trigger => trigger.addEventListener('click', () => {
    const key = trigger.dataset.project;
    const project = projects[key];
    lastTrigger = trigger;
    document.getElementById('dialog-title').textContent = project.title;
    document.getElementById('dialog-category').textContent = project.category;
    document.getElementById('dialog-description').textContent = project.description;
    document.getElementById('demo-label').textContent = project.label;
    stage.className = `demo-stage ${key}`;
    stage.replaceChildren();
    const count = key === 'orbital' ? 6 : key === 'forma' ? 3 : 30;
    for (let i = 0; i < count; i++) {
      const element = document.createElement('div');
      element.className = key === 'orbital' ? 'demo-ring' : key === 'forma' ? 'demo-shape' : 'demo-bar';
      element.style.setProperty('--i', i);
      element.style.setProperty('--h', 15 + Math.abs(Math.sin(i * .47)) * 75);
      stage.appendChild(element);
    }
    slider.value = '50';
    updateDemo();
    dialog.showModal();
    document.body.classList.add('dialog-open');
    dialog.querySelector('.dialog-close').focus();
  }));
  function updateDemo() {
    stage.style.setProperty('--demo', slider.value);
    document.getElementById('demo-value').value = `${slider.value}%`;
  }
  slider.addEventListener('input', updateDemo);
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    lastTrigger?.focus({ preventScroll: true });
  });
})();
