# VSP 2.0 Deployment Guide (`docs/DEPLOYMENT.md`)

## Primary Stack (Vercel + Supabase)
1. **Supabase:** Create a project, enable `pgvector`, and run `supabase/migrations/0001_*.sql` through `0007_*.sql`. Create a private Storage bucket named `workspace-files`.
2. **Vercel:** Connect `meddhiaba/Virtual-study-partner` (`develop/v2` for preview, `main` for production). Configure all environment variables from `.env.example`. Never connect preview deployments to production databases.

## Docker Alternative
A multi-stage `Dockerfile` and `docker-compose.yml` are included for self-hosting:
```bash
docker compose up --build -d
```

## Backup & Rollback
- **Database:** Supabase automated daily backups + `pg_dump` before schema changes.
- **Git Rollback:** `vsp-v1-baseline` preserves VSP 1.0; each phase has an annotated tag (`vsp-v2-phase-00` through `vsp-v2-phase-11`).
