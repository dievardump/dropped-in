# drOpped-iN

Read-only archive of the tracks posted on two Facebook pages, with filters and a player that moves on to the next track by itself.

SvelteKit 3, Svelte 5, TypeScript, MariaDB 10.11. The data is not in this repository: everything here runs on **invented data** (`db/init`).

## Run it

Only Docker is needed.

```bash
docker compose up --build app     # production image, http://localhost:3000
```

For development:

```bash
bin/npm ci                        # install the packages, in a container
docker compose up dev             # http://localhost:5173, reloads on change
```

The database lives in memory and starts from the invented data each time. `docker compose down` stops everything.

## Check it

| Command                                      | What it does                                           |
| -------------------------------------------- | ------------------------------------------------------ |
| `bin/run npm run check`                      | types                                                  |
| `bin/run npm run lint`                       | formatting and lint                                    |
| `bin/run npm run test:coverage`              | unit tests, against a real MariaDB                     |
| `bin/run npm test`                           | unit tests, build, browser tests (computer and mobile) |
| `docker compose build app && bin/test-image` | browser tests against the production image             |

`bin/run` has no access to the internet, so YouTube and SoundCloud playback is checked by hand:

1. a track plays when opened, and the next one starts when it ends;
2. an unavailable video shows a message, then the next track starts after 5 seconds, unless **Stay here** is used or **Autoplay** is off;
3. going from YouTube to SoundCloud, and back, stops the first player.

## Settings

Environment variables, all listed in [`.env.example`](.env.example). They are read when the app starts; the image contains none.

The app should use a read-only database account that cannot read who posted: see [`db/init/03-reader.sh`](db/init/03-reader.sh).

## API

- `GET /api/config`
- `GET /api/search`: `page`, `facebook_page`, `search_text`, `date_after`, `date_before`, `order` (`date`, `count`), `order_type` (`asc`, `desc`). 20 tracks per page. `date_before` is excluded.
- `GET /api/track?track_id=`

## Deployment

Each push runs the checks. On `main`, if they pass, the tested image is published on `ghcr.io`, tagged with the commit, then deployed. To roll back, start the **Deploy** workflow by hand with the full SHA of an older commit.

## License

[MIT](LICENSE)
