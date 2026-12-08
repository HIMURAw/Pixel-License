# Pixel License

A small, self-hosted license server for anything that runs on someone else's server: **game server resources, plugins, mods and bots**. You manage licenses from Discord; your product asks the server "am I licensed?" over HTTP when it starts.

It started as a FiveM tool and now works with any game or app that can make an HTTP request. Ready-made clients are included for **FiveM, Minecraft (Spigot/Paper), Unity, Node.js and Python**.

## How it works

```
your product starts ──GET /check?product=my-plugin──▶  Pixel License  ──▶ MySQL
        ◀──────────────────── VALID / INVALID ────────────────────┘
                                   │
                                   └──▶ Discord webhook: who checked, from where, result
```

1. You sell or give your product to a server owner and add their server's IP with `/addlicenses` in Discord.
2. On start-up, the product calls `/check`. The license server sees the IP the request comes from, so the client never has to look its own IP up.
3. The answer is `VALID` or `INVALID`. The product keeps running or stops itself. Every check is posted to a Discord channel.

A license can be tied to one **product** (a resource, plugin, bot) or left empty to cover all of them. One server can then license every product you make.

## Features

- **Discord commands:**
  - `/addlicenses ip servername [product]`
  - `/removelicense ip servername`
  - `/listlicenses [product]`
- **HTTP API** with plain-text answers, so any language can check them; JSON is available with `format=json`.
- **Per-product licenses:** one license server for all of your games and products.
- **Discord webhook log** of every check: IP, product, server name, user agent.
- **Proxy aware:** set `TRUST_PROXY` behind nginx or Cloudflare to get the real caller IP.
- **Clients** for FiveM, Minecraft, Unity, Node.js and Python. Clients retry while the server is unreachable instead of stopping right away.

## Setup

**Requirements:** Node.js 18+, MySQL (or MariaDB), and a Discord bot (token + application ID).

1. **Database:** run [`DB/DB.sql`](DB/DB.sql). It creates the `licensedb` database and the `licenses` table.
2. **Install:** `npm install` (on Windows, `setup.bat`).
3. **Configure:** fill in [`config.json`](config.json):

   ```json
   {
     "TOKEN": "your Discord bot token",
     "CLIENT_ID": "your Discord application ID",
     "LICENSE_WEBHOOK": "a Discord channel webhook URL for the check log",
     "PORT": 3000,
     "TRUST_PROXY": false,
     "DB": { "host": "localhost", "user": "root", "password": "", "database": "licensedb" }
   }
   ```

4. **Run:** `npm start` (on Windows, `start.bat`). The server has to be reachable all the time, so a VPS is the usual home for it.

**Upgrading from the first version:** run once:

```sql
ALTER TABLE licenses ADD COLUMN product VARCHAR(255) NULL AFTER servername;
```

`config.json`'s old `LICANCE_WEBHOOK` key is still read.

## API

| Request | Checks |
|---|---|
| `GET /check?product=my-plugin` | the caller's own IP, for that product |
| `GET /check?ip=1.2.3.4&product=my-plugin` | a given IP |
| `GET /check_ip?ip=1.2.3.4` | the original endpoint, unchanged |
| `GET /health` | answers `OK` |

**Answers:**
- `VALID`, `INVALID` or `ERROR` as plain text.
- Add `&format=json` for `{"status": "VALID", "ip": "...", "product": "...", "server": "..."}`.

A license with no product is valid for every product.

## Clients

Copy the one you need into your project and set the URL and product name.

| Platform | File | Use it from |
|---|---|---|
| FiveM | [`clients/fivem/license.lua`](clients/fivem/license.lua) | your resource's `server_scripts` |
| Minecraft | [`clients/minecraft/PixelLicense.java`](clients/minecraft/PixelLicense.java) | `onEnable()` of a Spigot/Paper plugin |
| Unity | [`clients/unity/PixelLicense.cs`](clients/unity/PixelLicense.cs) | a GameObject in the first scene |
| Node.js | [`clients/node/pixel-license.js`](clients/node/pixel-license.js) | `await requireLicense(url, product)` |
| Python | [`clients/python/pixel_license.py`](clients/python/pixel_license.py) | `require_license(url, product)` |

Any other engine or language works the same way: one GET request, compare the answer with `VALID`. Examples: Garry's Mod (`http.Fetch`), Rust/Oxide (`webrequest`), Godot (`HTTPRequest`), a plain `curl` in a start script.

## A note on security

An IP check is a simple, practical deterrent, not unbreakable DRM. Anyone who can edit your product's code can remove the check. To make that harder:
- Ship the check inside code that does real work.
- Obfuscate or escrow it (for example with FiveM's asset escrow).
- Keep the license server on HTTPS behind a reverse proxy.

## License

[Apache 2.0](LICENSE)
