# Davide Napolitano — Portfolio

## Stato attuale: manutenzione

Il sito pubblico mostra una pagina di manutenzione autonoma in `index.html`. Anche `404.html` mostra lo stesso avviso per i percorsi non esistenti. Il portfolio completo è conservato nella cronologia Git al commit `a84a362`. Non è pubblicata una pagina alternativa del portfolio.

Per ripristinarlo, eseguire `git restore --source=a84a362 -- index.html`, rimuovere la pagina di manutenzione `404.html`, aggiornare questa nota, quindi creare un commit e fare push su `main`. Le risorse del portfolio e il dominio `CNAME` restano disponibili.

Le istruzioni seguenti descrivono il portfolio prima della manutenzione.

Portfolio statico di Davide Napolitano, studente di Ingegneria Informatica con l’obiettivo di lavorare nella cybersecurity. Pronto per GitHub Pages. HTML, CSS e JavaScript senza dipendenze di build, font remoti o servizi esterni.

## Sviluppo locale

Dalla cartella del repository, con Python 3:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Il server serve direttamente `index.html`. Non sono necessari installazione di pacchetti, variabili d’ambiente o credenziali applicative. Per verificare la risposta HTTP:

```sh
curl --fail http://127.0.0.1:3000/
```

## Contenuti e interazioni

- `index.html`: percorso universitario, interessi e demo didattiche.
- `style.css`: layout responsive e animazioni.
- `script.js`: dialoghi interattivi, controlli, navigazione e preferenza di movimento.
- `cyber-lab.js`: simulazione di regole di rete, hash SHA-256 locale e filtri su log sintetici.
- `orb.js`: globo 3D su Canvas, senza librerie.

Le tre schede sono demo didattiche interattive, non esperienze professionali o laboratori universitari dichiarati come svolti. Network Scope simula quattro percorsi con policy esplicite; Hash Lab calcola SHA-256 via Web Crypto, con fallback locale per HTTP; Log Watch filtra sei eventi sintetici. Le demo non effettuano richieste di rete. Le aree di sicurezza sono presentate come direzioni da esplorare, senza attribuire certificazioni o competenze non confermate. I collegamenti di contatto puntano al profilo GitHub; non è presente un modulo che invia messaggi. Le animazioni rispettano `prefers-reduced-motion` e si possono mettere in pausa dal pulsante nell’intestazione.

## Pubblicazione

In **Settings → Pages**, la sorgente prevista è **Deploy from a branch → main → / (root)**. Il file `CNAME` conserva il dominio `davide-napolitano.me`; `.nojekyll` permette di pubblicare i file statici direttamente. Ogni push su `main` viene pubblicato quando la distribuzione GitHub Pages termina. Le modifiche locali richiedono un nuovo commit e push per diventare pubbliche.
