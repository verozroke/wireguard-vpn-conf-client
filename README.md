# VPN Configuration Platform, client

Panel for WireGuard: subnets, client devices, users, configurations and QR codes. Works with the FastAPI server `wireguard-vpn-conf-project`.

## Run

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env`. `API_URL` is the address of the server.

## Demo on Vercel

1. In the project settings add the variable `NUXT_PUBLIC_DEMO` = `true` (Production).
2. Redeploy. No server or database is needed, see `demo/README.md`.

Without the variable the panel works with the real server as before.
