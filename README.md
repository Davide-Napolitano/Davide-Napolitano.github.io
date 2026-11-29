# Davide Napolitano — Portfolio

Portfolio statico in italiano, pronto per GitHub Pages. HTML, CSS e JavaScript senza dipendenze di build, font remoti o servizi esterni.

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

- `index.html`: testi, sezioni e schede dei concept personali.
- `style.css`: layout responsive e animazioni.
- `script.js`: dialoghi interattivi, controlli, navigazione e preferenza di movimento.
- `orb.js`: globo 3D su Canvas, senza librerie.

Le tre schede sono esperimenti dimostrativi, non lavori per clienti. I collegamenti di contatto puntano al profilo GitHub; non è presente un modulo che invia messaggi. Le animazioni rispettano `prefers-reduced-motion` e si possono mettere in pausa dal pulsante nell’intestazione.

## Pubblicazione

In **Settings → Pages**, la sorgente prevista è **Deploy from a branch → main → / (root)**. Il file `CNAME` conserva il dominio `davide-napolitano.me`; `.nojekyll` permette di pubblicare i file statici direttamente. Ogni push su `main` viene pubblicato quando la distribuzione GitHub Pages termina. Le modifiche locali richiedono un nuovo commit e push per diventare pubbliche.
