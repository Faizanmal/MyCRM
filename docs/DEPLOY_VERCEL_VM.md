# Deploy MyCRM with Vercel and a VM

This setup deploys the Next.js frontend to Vercel. The VM runs Django, PostgreSQL, Redis, Celery, Celery Beat, and Caddy.

## DNS and VM

1. Point `api.<your-domain>` to the VM's public IP address.
2. Allow inbound TCP ports 80 and 443 in the VM firewall and cloud firewall. Caddy obtains and renews the HTTPS certificate automatically.
3. Keep PostgreSQL and Redis private to the Docker network. Do not open ports 5432 or 6379 publicly.
4. Copy `.env.vm.example` to `.env` on the VM. Set the API hostname, exact Vercel frontend origin, ACME email, and strong secrets. Do not commit `.env`.

## Vercel

Set these values for the production deployment. `NEXT_PUBLIC_*` variables are embedded during the build, so configure them before deploying or redeploy after changing them.

```text
NEXT_PUBLIC_API_URL=https://api.<your-domain>/api
NEXT_PUBLIC_APP_URL=https://<your-vercel-domain-or-custom-frontend-domain>
NEXT_PUBLIC_WS_URL=wss://api.<your-domain>
```

Use the frontend origin exactly as deployed for `FRONTEND_URL` in the VM `.env`. If a custom frontend domain is attached in Vercel, use that origin, including `https://` and no trailing slash.

## Start the VM services

From the repository directory on the VM:

```sh
docker compose --env-file .env -f docker-compose.vm.yml config
docker compose --env-file .env -f docker-compose.vm.yml up -d --build
docker compose --env-file .env -f docker-compose.vm.yml exec backend python manage.py migrate
docker compose --env-file .env -f docker-compose.vm.yml exec backend python manage.py collectstatic --noinput
docker compose --env-file .env -f docker-compose.vm.yml exec backend python manage.py createsuperuser
```

For the first start, migrations and `collectstatic` can be run once the backend container is up. Then verify `https://api.<your-domain>/health/`, the API from the Vercel frontend, login/session behavior, WebSocket connectivity, and file uploads.

## Backups

Set up automated PostgreSQL backups to storage outside this VM and test restoring one before using the CRM for important data. Docker volumes survive container replacement, but they are not a backup if the VM or disk is lost.
