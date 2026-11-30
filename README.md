# Davide Napolitano — Personal Universe

Portfolio in italiano di uno studente di Ingegneria Informatica che vuole lavorare nella cybersecurity. La versione pubblica è nuovamente attiva, con scena WebGL 3D e animazioni durante lo scroll.

## Sviluppo

Il sito è statico e non richiede build o installazione di pacchetti. Con Python 3, dalla cartella del repository:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Usare un server HTTP anche per lo sviluppo: `space-scene.js` carica moduli ES locali. La homepage si può verificare con `curl --fail http://127.0.0.1:3000/`.

## File principali

- `index.html`, `design.css`: contenuti e layout responsive.
- `experience.js`: scroll, tappe del percorso, dialoghi, pause e interazioni.
- `space-scene.js`: scultura orbitale Three.js, stelle, parallasse e trasformazioni durante lo scroll. Fallback CSS quando WebGL non è disponibile.
- `cyber-lab.js`, `lab-ui.css`: demo locali di regole di rete, SHA-256 e lettura di log sintetici.
- `vendor/`: Three.js 0.180.0 e font Space Grotesk 5.3.0 locali, con licenze. Nessun CDN, font remoto, analytics o servizio applicativo esterno.
- `404.html`: pagina di errore con ritorno al portfolio.

Le aree di sicurezza sono direzioni da esplorare. Non sono dichiarati ruoli professionali, certificazioni o competenze non confermate. Le demo sono didattiche: non effettuano scansioni o richieste di rete. SHA-256 ha un fallback locale per i contesti HTTP. I contatti aprono il profilo GitHub; nessun modulo invia messaggi.

## Accessibilità e movimento

La scena rispetta `prefers-reduced-motion` e il pulsante di pausa nell’intestazione. I contenuti sono leggibili anche senza JavaScript, con un’illustrazione CSS al posto di WebGL. I dialoghi ripristinano il focus dopo la chiusura. Su mobile la scena segue lo scorrimento sotto il testo; il percorso resta navigabile anche con animazioni ridotte.

## Verifiche

```sh
node --check experience.js
node --check cyber-lab.js
node --input-type=module --check < space-scene.js
git diff --check
```

Per le modifiche all’interfaccia, verificare desktop e mobile, assenza di overflow, caricamento delle risorse locali, disponibilità del fallback WebGL, tappe allo scroll, pausa/movimento ridotto e funzionamento dei tre laboratori. Per SHA-256 confrontare digest noti anche con Unicode e nel percorso di fallback.

## Pubblicazione

GitHub Pages distribuisce `main`, cartella `/ (root)`. `.nojekyll` consente di servire i file direttamente; `CNAME` conserva `davide-napolitano.me`. Dopo ogni push attendere il completamento del deployment. Aggiornare i parametri di versione dei CSS/JS in HTML quando cambiano per evitare asset vecchi dalla cache.

La precedente versione del portfolio è conservata in Git al commit `a84a362`; la pagina temporanea di manutenzione al commit `531475c`.
