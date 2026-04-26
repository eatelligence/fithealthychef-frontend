# Fit Healthy Chef Frontend

Frontend Ionic/Angular per Fit Healthy Chef.

Demo frontend target: `https://demo.fitandhealthychef.com`
Production API target: `https://api.fitandhealthychef.com/api`

## Project Docs

- [Deployment Guide](./docs/deployment.md)
- [Demo Release Checklist](./docs/release-checklist.md)

The GitHub Actions workflow lives at repository root in [../.github/workflows/deploy-production.yml](../.github/workflows/deploy-production.yml).

## Release Flow

- `alpha` branch: demo, test, iterazioni cliente
- `master` branch: release stabili
- tag `alpha` e `beta`: deployabili solo da `alpha`
- tag stabili: deployabili solo da `master`

## Useful Commands

```bash
npm run start
npm run build
npm run release:alpha
npm run release:beta
npm run release:stable
```

## Private Notes

Se ti servono appunti locali non tracciati dal repository, usa `docs-local/`.
