# other half

A two-person photo strip. Person A takes their half of 4 photos on the beat of a song and sends a link.
Person B opens it, finishes each pose from wherever they are, and gets the full strip out of a little photo booth.

```
public/index.html            the whole front end (HTML, CSS, JS)
public/assets/song.mp3       YOUR song (you add this)
functions/api/strips/        Cloudflare Pages Functions: save and load person A's half
wrangler.toml                config + KV binding
```

## 1. Customize

Open `public/index.html` and edit the `CONFIG` block near the bottom:

| Field | What it does |
|---|---|
| `brand` | name on the booth and the strip footer |
| `song` | path to your audio file |
| `poseTimes` | seconds into the song when each of the 4 photos is taken (the 3-2-1 starts 3s before) |
| `lines` | the 4 captions shown while posing (pose prompts or lines from your own song) |
| `look` | `'bw'` film look or `'color'` |

The headline text ("4 poses / 1 song / 2 cities") is plain HTML in the left panel, so change it to whatever fits you.

Drop your audio at `public/assets/song.mp3`. Without it, everything still works, just in silence.
Use a song you have the rights to share publicly.

## 2. Run locally

```
npx wrangler pages dev
```

Open the printed `localhost` URL. The camera works on `localhost` and on https only.

## 3. Deploy to Cloudflare Pages

```
npm i -g wrangler
wrangler login
wrangler kv namespace create STRIPS      # copy the id into wrangler.toml
wrangler pages deploy
```

(Or connect the folder to a Pages project in the dashboard, then add a KV binding named `STRIPS`
under Settings, Bindings.)

## Notes

- Person A's four half-photos are stored in your KV namespace for 30 days, and anyone with the link can see them.
  Tell your friend before you send it.
- The finished strip is built in the browser; it is not uploaded.
- Share and Save image use the phone's share sheet when available, otherwise they download a PNG.
