# Deployment Guide

Fly.io is the **confirmed deployment platform** (migrated from Railway, which is no longer used).

---

## Fly.io

Fly builds from `fly.toml` using the `Dockerfile`. The weather cron jobs run
inside the app process, so the machine must stay running:
`auto_stop_machines = 'off'` and `min_machines_running = 1`.

### Prerequisites
```bash
brew install flyctl   # or: curl -L https://fly.io/install.sh | sh
fly auth login
```

### First Deploy
```bash
fly launch --no-deploy --copy-config   # reuse fly.toml; pick or create the app

fly secrets set \
  LTA_ACCOUNT_KEY=... \
  GOOGLE_MAPS_API_KEY=AIza... \
  BASE_URL=https://<your-app>.fly.dev

fly deploy
```

> **Slack credentials** (`SLACK_BOT_TOKEN`, `SLACK_CHANNEL_ID`) can be set
> via the in-app **Slack Settings** panel instead of as secrets.
> Also set `NOTIFICATION_SECRET` and `SETTINGS_SECRET` to protect the
> trigger and settings endpoints.

### Subsequent Deploys
```bash
fly deploy
```

### Useful Commands
```bash
fly logs              # tail live logs
fly status            # machine status
fly ssh console       # shell into the running machine
fly secrets list      # list secret names
```

---

## Fallbacks

- **Encore Cloud** - a `slackbot/` service wrapper is present.
  See `encore run` / `git push encore main`.

---

## Monitoring (Prometheus + Grafana)

The app exposes Prometheus-format metrics at `GET /metrics` (HTTP request
latency, cron run outcomes, circuit breaker state, per-region agent fetch
duration, Slack notification duration). If `SETTINGS_SECRET` is set, the
endpoint requires the same `x-settings-token` header as `/api/settings`.

### Local stack
```bash
cd monitoring
docker compose up -d
```
- Prometheus: http://localhost:9090 (scrapes the app on `host.docker.internal:3000`)
- Grafana: http://localhost:3001 (login `admin` / `admin`), add Prometheus
  (`http://prometheus:9090`) as a data source and build dashboards from the
  metrics above.

### Hosted alternative
Skip running your own Prometheus/Grafana by using
[Grafana Cloud](https://grafana.com/products/cloud/)'s free tier — configure
its Prometheus remote-write/scrape agent to hit your app's public
`/metrics` URL.
