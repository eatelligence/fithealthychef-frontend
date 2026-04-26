# Fit Healthy Chef Frontend

Repository root for the Fit Healthy Chef frontend project.

The actual Ionic/Angular application lives in [FitHealthyChef/](./FitHealthyChef/).

## Live Targets

- Demo frontend: `https://demo.fitandhealthychef.com`
- Production API: `https://api.fitandhealthychef.com/api`

## Project Docs

- [Deployment Guide](./FitHealthyChef/docs/deployment.md)
- [Demo Release Checklist](./FitHealthyChef/docs/release-checklist.md)
- [Application README](./FitHealthyChef/README.md)

## Release Flow

- `alpha` branch: demo, test, client iterations
- `master` branch: stable releases
- `alpha` and `beta` tags: deployable only from `alpha`
- stable tags: deployable only from `master`

## Deployment

The repository is configured for a self-hosted GitHub Actions runner on the Linux server.
Deployment workflow: [Deploy Production](./.github/workflows/deploy-production.yml)
