# Sanity seed script

The seed script adds reproducible Mirage test documents through the Sanity mutation API.

Server-only write token:

```dotenv
SANITY_API_WRITE_TOKEN=
SANITY_PROJECT_ID=z971melu
SANITY_DATASET=production
SANITY_API_VERSION=2026-12-07
```

For the current production dataset, explicit approval is required:

```powershell
$env:SANITY_API_WRITE_TOKEN="<write-token>"
$env:SANITY_SEED_ALLOW_PRODUCTION="1"
npm run seed:sanity
```

Do not place `SANITY_API_WRITE_TOKEN` in `.env.local`, `.env`, browser code, `NEXT_PUBLIC_*`, logs, or committed files.

For a non-production dataset, omit `SANITY_SEED_ALLOW_PRODUCTION` and set `SANITY_DATASET` to the test dataset.
