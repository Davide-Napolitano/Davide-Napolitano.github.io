/* Local, educational demonstrations. No scanners, network requests or telemetry. */
(() => {
  'use strict';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, action, bind, className = 'lab-button') {
    const node = element('button', className, text);
    node.type = 'button';
    bind(node, 'click', action);
    return node;
  }

  function note(text) {
    return element('p', 'lab-note', text);
  }

  function network(container, bind) {
    const routes = [
      { from: 'browser', to: 'api', label: 'Browser → API', port: 'TCP 443 / HTTPS', allowed: true,
        reason: 'Consentito: il browser può raggiungere l’API tramite HTTPS. La regola esplicita permette solo questo servizio.' },
      { from: 'api', to: 'database', label: 'API → Database', port: 'TCP 5432 / PostgreSQL', allowed: true,
        reason: 'Consentito: soltanto l’API può interrogare il database sulla porta prevista. La zona dati resta separata dal client.' },
      { from: 'browser', to: 'database', label: 'Browser → Database', port: 'TCP 5432 / PostgreSQL', allowed: false,
        reason: 'Bloccato: il client non ha accesso diretto al database. Deve passare dall’API, che gestisce autenticazione e autorizzazione.' },
      { from: 'database', to: 'browser', label: 'Database → Browser', port: 'TCP 443 / HTTPS', allowed: false,
        reason: 'Bloccato: nessuna regola permette al database di iniziare questa connessione verso il browser. Si applica il criterio “nega per impostazione predefinita”.' },
    ];
    const root = element('section', 'lab lab-network');
    root.setAttribute('aria-label', 'Simulatore di segmentazione di rete');
    root.append(note('SIMULAZIONE LOCALE · Nessuna connessione viene effettuata.'));
    root.append(element('h3', 'lab-title', 'Chi può parlare con chi?'));
    root.append(element('p', 'lab-intro', 'Seleziona un percorso e osserva una policy di rete semplificata: due regole esplicite, tutto il resto bloccato.'));

    const diagram = element('div', 'lab-network-map');
    diagram.setAttribute('aria-label', 'Tre zone: client, applicazione, dati');
    const nodes = [
      ['browser', '01', 'Browser', 'Zona client'],
      ['api', '02', 'API', 'Zona applicazione'],
      ['database', '03', 'Database', 'Zona dati'],
    ].map(([key, number, label, zone]) => {
      const node = element('div', 'lab-node');
      node.dataset.node = key;
      node.append(element('span', 'lab-node-number', number), element('strong', 'lab-node-title', label), element('span', 'lab-node-zone', zone));
      diagram.append(node);
      return node;
    });
    root.append(diagram);
    const group = element('div', 'lab-controls');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Scegli il percorso da simulare');
    const result = element('div', 'lab-result');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-live', 'polite');
    result.setAttribute('aria-atomic', 'true');
    const verdict = element('strong', 'lab-verdict');
    const protocol = element('span', 'lab-protocol');
    const reason = element('p', 'lab-explanation');
    result.append(verdict, protocol, reason);
    const buttons = routes.map((route, index) => {
      const control = button(route.label, () => select(index), bind);
      control.setAttribute('aria-pressed', 'false');
      group.append(control);
      return control;
    });
    function select(index) {
      const route = routes[index];
      buttons.forEach((control, i) => control.setAttribute('aria-pressed', String(i === index)));
      nodes.forEach(node => {
        node.classList.toggle('is-source', node.dataset.node === route.from);
        node.classList.toggle('is-target', node.dataset.node === route.to);
      });
      result.dataset.state = route.allowed ? 'allowed' : 'blocked';
      diagram.dataset.state = result.dataset.state;
      verdict.textContent = route.allowed ? '✓ CONNESSIONE CONSENTITA' : '× CONNESSIONE BLOCCATA';
      protocol.textContent = route.port;
      reason.textContent = route.reason;
    }
    root.append(group, result, note('Modello didattico: le risposte a connessioni già stabilite e le policy reali richiedono regole e contesto aggiuntivi.'));
    container.append(root);
    select(0);
  }

  // SHA-256 over UTF-8 bytes. This fallback also works on non-secure local HTTP.
  // Constants are the first 32 bits of the fractional cube roots of 64 primes.
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotate = (word, bits) => (word >>> bits) | (word << (32 - bits));

  function sha256Fallback(bytes) {
    const length = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(length);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(length - 8, Math.floor(bytes.length / 0x20000000));
    view.setUint32(length - 4, (bytes.length * 8) >>> 0);
    const state = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const schedule = new Uint32Array(64);
    for (let offset = 0; offset < length; offset += 64) {
      for (let i = 0; i < 16; i++) schedule[i] = view.getUint32(offset + i * 4);
      for (let i = 16; i < 64; i++) {
        const x = schedule[i - 15];
        const y = schedule[i - 2];
        const s0 = rotate(x, 7) ^ rotate(x, 18) ^ (x >>> 3);
        const s1 = rotate(y, 17) ^ rotate(y, 19) ^ (y >>> 10);
        schedule[i] = (schedule[i - 16] + s0 + schedule[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = state;
      for (let i = 0; i < 64; i++) {
        const s1 = rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25);
        const choose = (e & f) ^ (~e & g);
        const temp1 = (h + s1 + choose + K[i] + schedule[i]) >>> 0;
        const s0 = rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22);
        const majority = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (s0 + majority) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      [a, b, c, d, e, f, g, h].forEach((value, index) => { state[index] = (state[index] + value) >>> 0; });
    }
    return Array.from(state, word => word.toString(16).padStart(8, '0')).join('');
  }

  async function sha256(text) {
    const bytes = new TextEncoder().encode(text);
    if (globalThis.crypto && globalThis.crypto.subtle) {
      try {
        const buffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
      } catch (_) { /* The local implementation also supports restricted contexts. */ }
    }
    return sha256Fallback(bytes);
  }

  let instance = 0;
  function hash(container, bind, isActive) {
    const root = element('section', 'lab lab-hash');
    root.setAttribute('aria-label', 'Laboratorio SHA-256');
    root.append(note('CALCOLO LOCALE · Il testo resta nel browser.'));
    root.append(element('h3', 'lab-title', 'Una piccola modifica. Un altro hash.'));
    root.append(element('p', 'lab-intro', 'Scrivi qualcosa, poi cambia anche un solo carattere. SHA-256 produce un’impronta di 256 bit: 64 caratteri esadecimali.'));
    const id = `lab-hash-input-${++instance}`;
    const label = element('label', 'lab-label', 'Testo da trasformare');
    label.htmlFor = id;
    const input = element('textarea', 'lab-input');
    input.id = id;
    input.rows = 3;
    input.maxLength = 10000;
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.value = 'Ciao, sono Davide.';
    const outputLabel = element('p', 'lab-label', 'Impronta SHA-256');
    outputLabel.id = `${id}-label`;
    const output = element('output', 'lab-hash-output');
    output.setAttribute('for', id);
    output.setAttribute('aria-labelledby', outputLabel.id);
    output.setAttribute('aria-live', 'off');
    const feedback = element('p', 'lab-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');
    let request = 0;
    async function update() {
      const version = ++request;
      feedback.textContent = 'Calcolo in corso…';
      try {
        const digest = await sha256(input.value);
        if (version !== request || !isActive()) return;
        output.textContent = digest;
        feedback.textContent = `Calcolato in locale · ${new TextEncoder().encode(input.value).length} byte UTF-8`;
      } catch (_) {
        if (version !== request || !isActive()) return;
        output.textContent = '';
        feedback.textContent = 'Calcolo non disponibile in questo browser.';
      }
    }
    bind(input, 'input', update);
    const reset = button('Ripristina esempio', () => { input.value = 'Ciao, sono Davide.'; update(); }, bind);
    root.append(label, input, outputLabel, output, feedback, reset);
    root.append(note('Un hash non è cifratura e non va usato da solo per conservare password. Per le password servono funzioni dedicate con salt, come Argon2id. Non inserire dati sensibili in questa demo.'));
    container.append(root);
    update();
  }

  function logs(container, bind) {
    const events = [
      { time: '09:41:02', user: 'student', ip: '192.0.2.10', status: 'success', detail: 'Accesso con secondo fattore' },
      { time: '09:42:17', user: 'guest', ip: '192.0.2.24', status: 'failure', detail: 'Password non corretta' },
      { time: '09:42:23', user: 'guest', ip: '192.0.2.24', status: 'failure', detail: 'Password non corretta' },
      { time: '09:42:29', user: 'guest', ip: '192.0.2.24', status: 'failure', detail: 'Limite tentativi raggiunto' },
      { time: '09:43:05', user: 'student', ip: '192.0.2.10', status: 'success', detail: 'Accesso con secondo fattore' },
      { time: '09:44:11', user: 'analyst', ip: '192.0.2.31', status: 'failure', detail: 'Codice del secondo fattore scaduto' },
    ];
    const filters = [['all', 'Tutti'], ['failure', 'Falliti'], ['success', 'Riusciti']];
    const root = element('section', 'lab lab-logs');
    root.setAttribute('aria-label', 'Analisi di log sintetici');
    root.append(note('DATI SINTETICI · Utenti e indirizzi sono di esempio.'));
    root.append(element('h3', 'lab-title', 'Leggere i segnali, prima degli allarmi.'));
    root.append(element('p', 'lab-intro', 'Filtra questi eventi di autenticazione. Tre tentativi ravvicinati dallo stesso indirizzo meritano attenzione, ma un accesso fallito da solo non dimostra un attacco.'));
    const group = element('div', 'lab-controls');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Filtra gli eventi di autenticazione');
    const count = element('p', 'lab-count');
    count.setAttribute('role', 'status');
    count.setAttribute('aria-live', 'polite');
    const list = element('ul', 'lab-log-list');
    list.setAttribute('aria-label', 'Eventi di autenticazione');
    const controls = filters.map(([key, label]) => {
      const control = button(label, () => select(key), bind);
      control.setAttribute('aria-pressed', 'false');
      group.append(control);
      return control;
    });
    function select(key) {
      controls.forEach((control, index) => control.setAttribute('aria-pressed', String(filters[index][0] === key)));
      const selected = events.filter(event => key === 'all' || event.status === key);
      list.replaceChildren();
      selected.forEach(event => {
        const item = element('li', 'lab-log-event');
        item.dataset.status = event.status;
        const time = element('time', 'lab-log-time', event.time);
        time.dateTime = event.time;
        const identity = element('div', 'lab-log-identity');
        identity.append(element('strong', 'lab-log-user', event.user), element('span', 'lab-log-ip', event.ip));
        const status = element('span', 'lab-log-status', event.status === 'success' ? 'RIUSCITO' : 'FALLITO');
        const detail = element('span', 'lab-log-detail', event.detail);
        item.append(time, identity, status, detail);
        list.append(item);
      });
      const name = filters.find(filter => filter[0] === key)[1].toLowerCase();
      count.textContent = `${selected.length} di ${events.length} eventi · filtro: ${name}`;
    }
    root.append(group, count, list, note('Indirizzi riservati alla documentazione (TEST-NET-1). Nessun log reale viene raccolto o inviato.'));
    container.append(root);
    select('all');
  }

  window.CyberLab = Object.freeze({
    mount(key, container) {
      if (!(container instanceof Element)) throw new TypeError('CyberLab.mount richiede un elemento contenitore.');
      const demos = { network, hash, logs };
      if (!Object.prototype.hasOwnProperty.call(demos, key)) throw new RangeError('Demo CyberLab non disponibile.');
      const listeners = [];
      let active = true;
      const bind = (node, event, handler) => {
        node.addEventListener(event, handler);
        listeners.push(() => node.removeEventListener(event, handler));
      };
      container.replaceChildren();
      demos[key](container, bind, () => active);
      return () => {
        active = false;
        listeners.forEach(remove => remove());
        container.replaceChildren();
      };
    },
  });
})();
