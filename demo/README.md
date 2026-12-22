# Demo mode

`NUXT_PUBLIC_DEMO=true` replaces the axios adapter, so the services stay as
they are and the answers come from `data.ts`. Nothing reaches a server, changes
live in memory until the page is reloaded.

Keys and configurations in the demo are placeholders. The endpoint uses the
reserved `.invalid` domain, so a downloaded file can never open a tunnel.
