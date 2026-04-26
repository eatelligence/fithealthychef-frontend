# Demo Release Checklist

Checklist veloce da seguire ogni volta che vuoi pubblicare una demo.

## Prima della release

- il frontend builda senza errori
- i link principali funzionano
- login, cart e checkout non hanno bug evidenti
- drawer e home sono come vuoi mostrarli
- backend e frontend puntano agli endpoint giusti
- hai fatto commit delle modifiche normali

## Config server

- server raggiungibile via SSH
- chiave GitHub Actions configurata
- cartella deploy esistente
- Nginx punta a `current`

## Comandi release

```bash
npm run release:alpha
git push origin HEAD --follow-tags
```

## Dopo il deploy

- apri homepage
- apri shop
- apri custom meal
- controlla footer con versione
- fai hard refresh
- verifica console browser
- verifica chiamate API principali

## Se qualcosa va storto

- controlla il job GitHub Actions
- controlla i secrets
- controlla i permessi della directory server
- fai rollback del symlink `current`
