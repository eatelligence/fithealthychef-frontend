# Deploy Guide

Questa cartella e pensata per te, in locale, quindi viene ignorata da Git.

Obiettivo del setup:

1. aumentare la versione del progetto in modo ordinato
2. creare un tag Git della release
3. far partire una build automatica su GitHub
4. pubblicare il frontend sul server Linux senza fare copia/incolla manuale

## Concetto base

Il progetto e un frontend statico Angular/Ionic.

Questo significa che il deploy non richiede Node in esecuzione sul server per servire l'app. Il server Linux deve solo:

- ricevere i file buildati
- esporli con Nginx
- fare fallback a `index.html` per le route frontend

## Versioning pratico

I tre incrementi possibili sono:

- `patch`: fix piccoli, esempio `0.0.1 -> 0.0.2`
- `minor`: novita compatibili, esempio `0.0.1 -> 0.1.0`
- `major`: rilascio importante, esempio `0.9.0 -> 1.0.0`

Per la demo alpha ti conviene usare quasi sempre `alpha`.

Comando:

```bash
npm run release:alpha
```

Oppure:

```bash
npm run release:beta
npm run release:stable
npm run release:patch
```

Questo script:

- legge la versione da `package.json`
- la incrementa o la promuove di canale
- crea un commit release
- crea un tag Git tipo `v0.0.2-alpha.1`, `v0.0.2-beta.1` o `v0.0.2`

Poi pubblichi tutto con:

```bash
git push origin HEAD --follow-tags
```

Se vuoi fare entrambe le cose in una volta:

```bash
npm run release:alpha:push
```

Oppure:

```bash
npm run release:beta:push
npm run release:stable:push
npm run release:patch:push
```

## Flusso consigliato per le demo

Esempio semplice:

```bash
npm run release:alpha
```

quando fai piccole iterazioni demo:

- `0.0.2-alpha.1`
- `0.0.2-alpha.2`
- `0.0.2-alpha.3`

Quando la demo e piu stabile:

```bash
npm run release:beta
```

che porta ad esempio a:

- `0.0.2-beta.1`

Quando vuoi marcare una release vera di quel ciclo:

```bash
npm run release:stable
```

che promuove:

- `0.0.2-alpha.3` -> `0.0.2`
- `0.0.2-beta.1` -> `0.0.2`

## Prima regola importante

Prima di lanciare la release, la working tree deve essere pulita.

In pratica:

- niente file modificati non committati
- niente file mezzo sistemati
- prima fai commit del lavoro, poi fai release

## Cosa succede su GitHub

Il workflow e in:

`.github/workflows/deploy-production.yml`

Parte quando fai push di un tag che inizia con `v`, per esempio:

- `v0.0.2`
- `v0.1.0`

GitHub Actions fara:

1. checkout del repo
2. install dipendenze
3. build del frontend
4. copia locale dei file buildati sul server tramite self-hosted runner
5. upload dei file nella cartella release
6. aggiornamento del symlink `current`

## Regola branch consigliata

Il flow consigliato adesso e questo:

- `master`: release stabili
- `alpha`: demo, test, iterazioni cliente

Regola deploy:

- tag `alpha` e `beta` deployabili solo se il commit e contenuto nel branch `alpha`
- tag stabili deployabili solo se il commit e contenuto nel branch `master`

Quindi:

- lavori su `alpha`
- fai `npm run release:alpha` oppure `npm run release:beta`
- pushi branch e tag
- quando sei pronto, mergi su `master`
- da `master` fai `npm run release:stable`

Questo evita di deployare per errore una stable da un branch demo.

## Perche usiamo `releases/` e `current`

Sul server la struttura finale e:

```text
/var/www/fithealthychef-frontend/
  releases/
    v0.0.2/
    v0.0.3/
  current -> /var/www/fithealthychef-frontend/releases/v0.0.3
```

Questo e utile per due motivi:

- il cambio versione e quasi istantaneo
- se una release va male, puoi tornare a quella prima cambiando il symlink

## Self-Hosted Runner

Per questo progetto conviene usare un self-hosted runner sul server Linux dove vive il sito.

Vantaggi:

- niente SSH in ingresso da IP variabili GitHub
- niente problemi con fail2ban sui deploy
- workflow piu semplice
- deploy locale direttamente nel filesystem del server

### Registrazione runner

Su GitHub:

`Repository -> Settings -> Actions -> Runners -> New self-hosted runner`

Scegli Linux e copia i comandi proposti da GitHub.

Sul server ti conviene creare una directory dedicata, ad esempio:

```bash
mkdir -p /home/deploy-fe/actions-runner
cd /home/deploy-fe/actions-runner
```

Poi esegui i comandi che GitHub ti mostra, tipicamente:

```bash
curl -o actions-runner-linux-x64-<version>.tar.gz -L <runner-download-url>
tar xzf actions-runner-linux-x64-<version>.tar.gz
./config.sh --url https://github.com/ErMello/FitHealthyChef-FrontEnd --token <runner-token>
```

Infine installi ed avvii il servizio:

```bash
sudo ./svc.sh install deploy-fe
sudo ./svc.sh start
```

Verifica:

```bash
sudo ./svc.sh status
```

Il workflow usa:

```text
runs-on: [self-hosted, linux]
```

quindi il runner deve risultare online con quei label.

## Secrets GitHub da configurare

Nel repository GitHub, vai su:

`Settings -> Secrets and variables -> Actions`

Poi crea questo secret:

- `DEPLOY_TARGET_DIR`

Esempio realistico:

- `DEPLOY_TARGET_DIR`: `/var/www/demo.fitandhealthychef.com`

Domini reali del progetto:

- frontend demo: `demo.fitandhealthychef.com`
- backend API: `api.fitandhealthychef.com`

Con self-hosted runner non ti serve piu configurare una chiave SSH privata su GitHub per il deploy.

## Setup minimo del server Linux

Esegui sul server:

```bash
sudo apt-get update
sudo apt-get install -y nginx rsync
sudo mkdir -p /var/www/demo.fitandhealthychef.com/releases
sudo mkdir -p /var/www/demo.fitandhealthychef.com/logs
sudo chown -R deploy-fe:deploy-fe /var/www/demo.fitandhealthychef.com
```

Qui sto assumendo che il runner/service giri come `deploy-fe`.
Se usi un altro utente, cambia quel pezzo.

## Configurazione Nginx

Esempio base:

```nginx
server {
    listen 80;
    server_name demo.fitandhealthychef.com;

    root /var/www/demo.fitandhealthychef.com/current;
    index index.html;

    access_log /var/www/demo.fitandhealthychef.com/logs/access.log;
    error_log /var/www/demo.fitandhealthychef.com/logs/error.log;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Il frontend production del progetto punta gia a:

```text
https://api.fitandhealthychef.com/api
```

quindi il backend deve essere raggiungibile correttamente da `demo.fitandhealthychef.com` con CORS/config coerente.

## DNS e SSL

Prima del deploy finale verifica:

- record DNS `A` o `CNAME` per `demo.fitandhealthychef.com`
- record DNS `A` o `CNAME` per `api.fitandhealthychef.com`
- certificato SSL per entrambi i domini

Se usi Nginx + Certbot, dopo aver puntato il DNS puoi fare ad esempio:

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d demo.fitandhealthychef.com
```

Per il backend farai la stessa cosa su `api.fitandhealthychef.com`.

Poi:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Primo deploy consigliato

Ordine corretto:

1. finisci le modifiche
2. vai sul branch giusto
3. fai commit normale del lavoro
4. configura il self-hosted runner
5. configura il secret `DEPLOY_TARGET_DIR`
6. prepara il server Linux
7. verifica Nginx
8. esegui `npm run release:alpha`
9. esegui `git push origin alpha --follow-tags`
10. controlla il job GitHub Actions
11. apri il sito e verifica la demo

## Rollback manuale rapido

Se una release rompe qualcosa:

```bash
cd /var/www/fithealthychef-frontend
ln -sfn /var/www/fithealthychef-frontend/releases/v0.0.2 current
```

Poi fai reload Nginx se necessario.

## Versione mostrata nel frontend

Il frontend ora puo mostrare la versione del progetto.

La versione arriva da `package.json` e viene trasformata automaticamente in un file TypeScript prima di:

- `npm start`
- `npm run build`
- `npm run watch`

Per una demo alpha e utile, perche:

- sai subito che build stai guardando
- il cliente vede che e una demo controllata
- eviti confusione tra ambienti e screenshot

## Consiglio pratico per oggi

Per il primo rilascio:

- crea `alpha` da `master`
- lavora su `alpha`
- usa `release:alpha`
- promuovi su `master` solo quello che vuoi davvero come stable
