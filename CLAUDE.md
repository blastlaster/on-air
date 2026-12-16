# CLAUDE.md — build a station backend for the On Air app

This repository is the **On Air desktop app**. It does not include a station
backend. This file tells Claude (or any developer) how to build one: a
program that runs on the station's computer and gives the app everything it
expects — live status, chat, requests, call-in, voicemail, the LED sign, live
pings, and the green threads behind the app's Interface.

Point Claude at a copy of this folder with this file in it and ask it to
"build my station backend". (If a backend already sits beside the app —
an `engine/` folder or similar — work on that one instead of starting over.) Everything below is the contract the app already
speaks; the station's own details (names, servers, passwords) come from the
person setting it up, never from this file.

---

## 0. How to work (Claude: read this first)

1. **Interview before building.** Ask the setup questions in §2, in plain
   words, a few at a time. Offer sensible defaults. Never invent a station's
   details.
2. **Secrets never go through chat.** For the streaming password, API keys and
   tokens, tell the person to type them into the backend's own setup page
   (§3), which stores them on their computer only. If someone pastes one into
   the conversation anyway, don't repeat it, don't write it into any file you
   show, and suggest they change it.
3. **Build in the order in §8**, testing each step against the real app
   before moving on.
4. **Keep the show safe.** The backend shares a computer with a live
   broadcast. Nothing optional (chat, green threads, uploads) may ever crash
   it or starve the audio. See §7.
5. **Don't change the app** to fit the backend. The app's behaviour is fixed;
   match it. If something truly can't be matched, say so and ask.
6. **Nothing personal in the repo.** Configuration lives in a `data/` folder
   that is git-ignored from the first commit.

---

## 1. What the app needs, at a glance

```
           (the station's own website — any static host)
             onair/station.json   ← "where the station PC is right now"
             onair/extras.json    ← albums, links, board, video (optional)
                    │
 On Air app ────────┤  reads station.json, then talks to the engine
                    ▼
       ENGINE on the station PC  (public side, reachable over https)
         GET  /api/status           live state, now playing, ping, …
         WS   /ws                   chat, requests, calls, live updates
         GET  /api/requestable      search the library to request
         POST /api/voicemail        a voicemail upload
         POST /api/call/away        a caller's "I switched away" beacon
         POST /api/skip             (optional) a vote to skip the AutoDJ song
         GET  /extras.json          (optional) same as onair/extras.json
         /green/api/…               green threads (the Interface)
                    │
       STUDIO (the host's mixer UI, this PC only)
         mic, music, soundboard → encoded audio → the streaming server
                                                 (Icecast / Shoutcast / …)
                                                 → listeners
```

Listeners hear the stream from the **streaming server**, not from the station
PC, so the PC's upload speed doesn't limit the audience. The app never needs
the streaming server's password — only its public listen URL.

### How the app finds a station

In the app, the person pastes an address. The app tries, in order:

1. a URL ending in `.json` — a **pointer file**;
2. `<address>/onair/station.json`, then `<address>/station.json` — a pointer
   published on the station's website;
3. `<address>/api/status` — the engine itself.

A pointer file is just:

```json
{
  "engine": "https://<the engine's current public address>",
  "station": { "name": "…", "tagline": "…", "accent": "#ff3d6e", "autoAccent": "#4ecdff",
               "listenUrl": "https://<stream>", "chattable": "", "banner": null, "tv": null, "panel": null }
}
```

`engine` is `""` while the station PC is off. The backend should republish it
whenever its public address changes (a quick tunnel gets a new address on
every start) and blank it on shutdown. The app re-reads the pointer every 15 s
while it can't reach the engine, so a changing address is fine.

---

## 2. Setup questions to ask

Ask these (Claude in conversation, or the backend's own first-run page — §3).
Defaults in brackets.

| Topic | Ask |
|---|---|
| **Station** | Name; a one-line tagline; colours for "live" and "AutoDJ" [#ff3d6e / #4ecdff]; the host's on-air name. |
| **Streaming server** | Type (Icecast, Shoutcast v1/v2, or a hosting panel's DJ input); host; port; mount (Icecast); DJ/source username; bitrate [128 kbps MP3]. *Password: typed into the setup page only.* The public **listen URL** listeners use. |
| **AutoDJ / hosting panel** | Does the host run an AutoDJ when nobody is live? If its panel has a public API (now playing, history, requests), its base URL and server id. Otherwise skip. |
| **Website** | Where the pointer (`onair/station.json`) will be published: any static host. If the host has an upload API (e.g. Neocities), the backend can publish automatically — *key typed into the setup page only*. Otherwise the person uploads by hand, or uses a permanent address (below) so the pointer never changes. |
| **Public address** | How the engine is reached from the internet: a Cloudflare quick tunnel [default: no account, address changes each start], a named tunnel with a fixed hostname, or their own reverse proxy. Never ask them to open router ports unless they want to. |
| **Music** | Folders holding the station's music (read in place, never copied). |
| **Requests** | Off, free text, or from the library [library]; how many waiting per listener [3]. |
| **Calls** | Allow call-in [yes, opened per show]; max queue [25]. |
| **Voicemail** | Allow [yes]; max length [5 minutes]; where files go [data/voicemail]. |
| **Skip votes** | Let listeners vote AutoDJ songs off [no]. Needs the hosting panel's login (a login without a two-step code), *typed into the setup page only*. |
| **Chat** | Off-air community chat room on Chattable (room name), if any. |
| **Green threads** | Serve them for the Interface [yes]. |
| **Extras** | Albums (archive.org identifiers or track URLs), links, a board URL, a YouTube channel — for `extras.json` (§5). |
| **Remote DJs** | Anyone who should go live from elsewhere (name + their own password, set by them in the setup page). |
| **Discord** (optional, §4.10) | Go-live posts: which channels (*webhook URLs typed into the setup page only*), and a style per channel. A bot (*token typed into the setup page only*): the chat channel to link, whose lines go back to Discord [the host's], `/request` [on], a listen-together voice channel [none], the call-in line's voice channels [none]. A Discord application id for Rich Presence (public, not a secret). |

---

## 3. In-app setup (the backend's own pages)

Build a **studio** web page served on `http://127.0.0.1:<studio port>` only.
On first run, open it and show a setup wizard with the §2 questions; save to
`data/config.json`. Rules:

- Password and key fields are `type="password"`, saved locally, and **never
  sent back** to any browser afterwards (show "saved" instead).
- A **"Save & test connection"** button for the streaming server that tries
  the details and reports plainly what worked.
- Everything in the wizard stays editable later under ⚙ Settings.
- The studio is also where the host goes live, manages callers, chat, pins,
  the LED sign, and presses **📣 Ping** (§4.6).

---

## 4. The contract

All public endpoints answer JSON with `Access-Control-Allow-Origin: *` where a
browser page might also use them. Times are milliseconds since the epoch
unless noted.

### 4.1 `GET /api/status`

```json
{
  "live": true,
  "dj": "On-air name", "show": "Show title", "since": 1790000000000,
  "nowPlaying": { "id": "…", "title": "…", "artist": "…", "album": "…",
                  "art": "/art/…jpg", "requestedBy": "", "note": "" },
  "autodj": { "title": "…", "artist": "…", "song": "artist - title", "img": "https://…",
              "listeners": 12, "startedAt": 0, "length": 0, "musicId": 0, "recent": [] },
  "listeners": 12,
  "requests": "library",
  "callsOpen": true,
  "voicemail": true,
  "station": { "name": "…", "tagline": "…", "accent": "#…", "autoAccent": "#…",
               "listenUrl": "https://…", "chattable": "",
               "banner": { "on": true, "items": ["…"], "color": "#…", "speed": 1, "font": "block", "effect": "none", "caps": false },
               "tv": { "live": false, "videoId": "", "title": "" },
               "events": [{ "title": "…", "url": "https://…", "note": "" }],
               "panel": { "api": "https://…/api/v2", "server": 1, "requests": true },
               "discord": { "appId": "…", "tuneIn": "https://…", "callIn": "", "invite": "" } },
  "history": [{ "title": "…", "artist": "…", "requestedBy": "", "at": 0, "art": "" }],
  "onAir": [{ "name": "…", "lane": "host|cohost|caller", "color": "#…" }],
  "green": true,
  "skip": { "on": true, "musicId": 126, "votes": 1, "needed": 2, "listeners": 2, "skipped": false },
  "ping": { "id": "a1b2c3", "at": 1790000000000, "title": "…", "body": "…" }
}
```

- `live` is true only while actually connected to the streaming server and live.
- `nowPlaying` / `history` only while live; `autodj` describes the off-air music
  (empty `{}` if unknown). `art` may be a path on the engine or a full URL.
- `requests`: `"off"`, `"text"` (free text) or `"library"` (search via §4.4).
- `callsOpen`: only while live, the studio is open and the host opened the lines.
- `voicemail`: accepted whenever the engine is up, live or not.
- `banner`: `items` may use `%current %artist %title %dj %show %listeners
  %station %time %pin1`–`%pin5`; the app fills them in.
- `tv.live` + `tv.videoId`: a live YouTube stream the app's TV button opens.
- `events`: Current Events, the hosts' links to projects and threads they're
  following (the studio's `events.set {items}`): up to 20 in order, http(s)
  only, `title` ≤ 100 (the link's hostname when left empty), `note` ≤ 160
  (`""` when none). Also in the published `station.json`, so it shows while the
  engine is off. The app's 📰 Events button lists them; [s4s] threads open on
  its board. `[]` when there are none.
- `panel` (optional): a hosting panel with an Everestcast-style public API
  (`/history/`, `/channels/`, `/forecast/`, `/music/{id}/like|dislike/`,
  `/track_requests/`) the app uses directly while the engine is off. Use `null`
  if there isn't one.
- `discord` (optional): for the app's Discord mode (Rich Presence). `appId` is
  the Discord application to show as (its name is what "Listening to …" says);
  `tuneIn` and `callIn` become the activity's buttons (`callIn` `""` while the
  lines are closed); `invite` is the station's Discord server invite, if any.
  Nothing in it is secret. `null` when the station hasn't set up Discord.
- `green`: this engine serves green threads at `/green/api/` (§4.7).
- `ping`: the host's latest 📣 Ping, kept for an hour (§4.6).
- `skip` (optional): a vote to skip the AutoDJ song. `on` only off air, while
  the engine can skip (the host switched it on and saved a panel login);
  `musicId` is the panel's id for the song now playing (`all_music_id` in its
  history); `needed` is more than half of `listeners`. The app shows ⏭ and a
  bar under the volume, and votes with `POST /api/skip` (text/plain body
  `{ "voter": "<stable id per app>", "musicId": 126 }`; answer: this same
  object, or `{ "error": "…" }`). One vote per voter per song, a few per
  address. At the threshold the engine signs in to the panel
  (`POST api-token-auth/` → `{ access }`, then `Authorization: JWT <access>`),
  finds the AutoDJ (`GET djs/?server=N`, the entry with `cat: "auto"`) and
  presses its Next Track (`POST djs/<id>/rewind/`), and records the song in a
  list of skipped songs for the host. Push a `status` after every vote.

### 4.2 WebSocket `/ws`

JSON messages, one per frame. Field `t` is the type.

**App → engine**

| `t` | Fields | |
|---|---|---|
| `app` | — | Sent on connect: "I'm the desktop app" (count it for Ping). |
| `hello` | `name`, `color?`, `pass?` | Set the listener's name (and name colour, one of `engine/hall.js` NAME_COLORS, `''` for none); with `pass` (a guest code) → co-host. |
| `chat` | `text` | Say something (≤ 400 chars; rate-limit). A line starting with `/` is a command (§4.3). |
| `ignore` | `names` | The app's `/ignore` list, sent on connect (lower case, ≤ 50). |
| `request` | `id` *or* `song`, `note` | Request a library track by id, or ask for a song by text. |
| `call` | `name`, `topic` | Join the call queue (mic already granted). |
| `rtc` | `data: { sdp }` or `data: { ice }` | WebRTC signalling for the call (§4.5). |
| `resume` | `token` | Rejoin a dropped call within 60 s. |
| `self-mute` | `muted` | The caller muted themselves. |
| `away` | `away` | The caller's page went to the background. |
| `hangup` | — | End the call. |

**Engine → app**

| `t` | Fields | |
|---|---|---|
| `welcome` | `id`, `role`, `name`, `chat: [msg]`, `pins: [pin]` | On connect (and again after a guest code: `role: "cohost"`). |
| `status` | *the whole §4.1 object* | On connect and on every change (push; the app doesn't poll while connected). |
| `chat` | `msg: { id, name, text, role, color, ts, hid?, me?, dice?, tint?, mine? }` | `role`: `listener`, `host`, `cohost`, `request`, `system`. `hid`: a blug.dj/jej speaker; `me`: a `/me` action (italics); `dice`: a `/roll` or `/fortune` line (bold, in `tint` when given); `mine`: a command's answer for this person only (never saved). |
| `chat-hide` | `id` | Remove a message. |
| `chat-pins` | `pins: [{ id, name, text, at }]` | Up to 5 pinned notes (simple `**bold**`, `*italic*`, `[link](https://…)`). |
| `named` | `name`, `role`, `nick?` | Name accepted. `nick`: it came from `/nick`, so the app keeps it as its name. |
| `ignore` | `names` | The `/ignore` list changed: the app keeps it and hides those names' lines. |
| `requested` | `title`, `queued`, `bumped?` | Request result. |
| `call` | `state`, `position?`, `token?`, `muted?`, `reason?` | `state`: `queued`, `screen` (host talking privately), `onair`, `backstage` (co-host), `ended`, `closed`. |
| `rtc` | `data` | The studio's answer / ICE for this caller. |
| `rtc-restart` | — | The studio lost the call's audio: the app re-offers. |
| `resumed-call` | — | `resume` worked. |
| `error` | `message` | Shown to the person as-is — write it for listeners. |

Send a ping frame every ~25 s and drop silent sockets.

### 4.3 Chat

Rate-limit per connection, strip control and direction-changing characters
from names and text, cap names at 32 characters, keep the last ~150 messages
for `welcome`. The host can hide messages and pin up to 5.

**Commands** (optional; the app works without them): `/nick name`, `/afk [why]`
· `/brb` (away; anything said, or `/back`, brings them back; anyone mentioning
them is told), `/me …`, `/np`, `/request` (the app opens its Request window
itself and never sends it), `/who`, `/ignore name` · `/unignore name`, the
blug.dj/jej emotes (`/wave`, `/dance` …), `/roll [max | a-b]` (everyone sees it;
cheer dubs and better), `/fortune` and `/help`. Answers only the typer should
see go out as `chat` with `role: "system", mine: true`.

### 4.4 Requests: `GET /api/requestable?q=…`

`[{ "id": "…", "title": "…", "artist": "…" }]`, at most ~25, only when
`requests` is `"library"`. Never expose file paths. A request by `id` goes into
the queue tagged with the listener's name; by text it becomes a slot the host
fills later.

### 4.5 Calls (WebRTC, browser to browser)

The app is the **offerer**: after `call` is accepted (the engine sends
`call` with `state: "queued"` and a resume `token`), the app creates an
`RTCPeerConnection` (STUN only: Google and Cloudflare), adds its mic, and sends
`{ t: "rtc", data: { sdp: offer } }` and ICE candidates. The engine relays
these to the **studio page**, which answers with the show's audio minus the
caller's own voice (mix-minus) and sends `rtc` back through the engine. Audio
never passes through the engine.

- One call per connection; queue order; the host screens, puts on air, makes
  co-host, mutes, ends.
- Hold a dropped call's place for 60 s (`resume`).
- `POST /api/call/away` (`navigator.sendBeacon`, body `{"token","away"}`)
  marks a caller whose page went to the background.

### 4.6 Pings and live alerts

The app shows a notification (with its one sound):

- when `live` turns true (once per show, keyed by `since`), and
- for every new `ping.id` — the host pressed **📣 Ping** in the studio, live or
  not. Include `ping` in `status` for an hour after sending; push a `status`
  at once so connected apps show it immediately. Cap pings at one a minute.
  Pings older than 10 minutes are ignored by the app.

### 4.7 Green threads: `/green/api/…`

The Interface's community threads, read like a text board (world4ch). Text,
and **drawings**: any post may carry one, made in the app's oekaki — the only
pictures green threads take. Post ids are 4–8 characters of
`[0-9a-zA-Z]` with **at least one letter** (`7xK2`), quoted as `>>7xK2`. Full
rules — levels, milestones, checks, achievements — are in
[docs/interface.md](docs/interface.md); implement them exactly as written there.

| | |
|---|---|
| `GET /green/api/threads?v=N` | `{ version, mode, threads: [summary] }` by last bump; `{ version, unchanged: true }` if `v` equals the current version. |
| `GET /green/api/thread/:id?v=N` | `{ version, thread: summary, posts: [post] }`, live or archived (404 if gone). |
| `GET /green/api/archive?page=0` | `{ page, total, threads: [summary] }`, 50 a page, newest death first. |
| `GET /green/api/img/:id.png`, `/img/:id` + `s.jpg` | A post's drawing and its thumbnail (posts with one carry `img: { ext: "png", w, h, tw, th, size, name }`). Served `Cache-Control: public, max-age=31536000, immutable`, outside the byte budget. |
| `POST /green/api/thread` | `{ key, sub, name, text, refs?, cap?, image? }` (`image: { data, thumb, tw, th }`: base64 of a PNG of at most 800×800 and 3 MB — its size is read from the file — and a JPEG thumbnail of at most 80 KB; anything else is a 400; with a drawing, `text` may be empty) → `{ ok, version, thread, post, me, levelUp, earned, dubs, checks, again, own }`. 403 under level 11, 409 if they already have a live thread. |
| `POST /green/api/thread/:id/reply` | `{ key, name, options, text, refs?, cap?, image? }` (`image` as for a thread) → `{ ok, version, post, me, levelUp, earned, dubs, checks, again, own }`. `options: "sage"` doesn't bump. |
| `POST /green/api/me` | `{ key }` → `{ me }`. |
| `POST /green/api/check` | `{ key, thread, nos, text }`, or `{ key, thread, post }` for the person's own 4chan reply → `{ ok, checks, again, own, earned, dubs, me, levelUp }`. |
| `POST /green/api/report` | `{ id, reason }`. |
| `GET /green/api/admin/reports`, `POST /green/api/admin/delete {id}`, `/ban {id, hours, reason}`, `/dismiss {id}` | `Authorization: Bearer <moderator token>`. |

- `summary` = `{ id, sub, name, trip, cap, lv, text (≤400), time, bumped, replies, archived, died, closed, expires, last: [post (text ≤200)] }`;
  `post` = `{ id, name, trip, cap, lv, text, time }`; `me` = `{ level, xp, from, next, title, posts, canThread, threadLevel, thread, today, todayCap, ach: [{ id, name, about, xp }] }`.
- `key`: a private random string the app makes per person; store only a salted
  hash. Without one, fall back to a salted hash of their address.
- `name#secret` → `name` + tripcode `!` + 10 characters of a salted hash.
- `refs: [{ no, thread }]` and `/check`: board posts quoted in the text; verify
  each against `https://a.4cdn.org/<board>/thread/<thread>.json` (cache it)
  before giving check XP: the post must exist there, however old. Every check
  pays (no daily cap), but once per post per person (`again`: how many were
  checked already), and never for the person's own posts (`own`: how many; the
  app says *Try checking someone else's dubs for a change!*). Up to 40 a post.
- `mode`: `on`, `read` (no posting) or `off` — a switch in the studio.
- The moderator token is generated once, kept in `data/`, readable only from
  the studio page; the person pastes it into the app (Interface → ⚙).

### 4.7b The Hall (optional): over `/ws`

A pixel room (blug.dj/jej) the app opens from its Chat window, or as a part of One window. The engine keeps only who is
in it, where they are heading and what they look like; every app animates
the rest. Chat is the station's own `chat` — tag a Hall member's message with
`hid` (their Hall id) so the bubble comes out of their character.

| app → engine | engine → app |
|---|---|
| `hall-join {look, v}` · `hall-go {x, y}` (0–1000) · `hall-emote {e}` (`wave dance jump sit cheer clap point spin headbang sleep robot worm breakdance moonwalk dab 67 egyptian popcorn sip` or `''`; `popcorn`, `sip`: sitting, watching FunpostTV) · `hall-look {look}` · `hall-leave` | `hall-welcome {you, people, air, cap}` · `hall-add {p}` · `hall-del {h}` · `hall-at {at: {h: [x, y]}}` · `hall-emote {h, e}` · `hall-look {h, l}` · `hall-name {h, n, c}` · `hall-air {live, talking, music}` · `hall-closed {reason}` |

`look` = `{ skin 0–12, hair 0–6, hairColor 0–8, shirt 0–9, pants 0–5, extra 0–16, top 0–5, face 0–5, back 0–6, ride 0–1 }`
(`back`: wings, tails, capes; `ride`: the UFO); a person is `{ h, n, c, l, x, y, e, o, f, s, g, a, star, afk }`
(name colour, what they hold, feeling, safe from hits, glowstick, aura, ms left of the Burgertime winner's star, away).
`v` in `hall-join` is the app's room version: the engine leaves older rooms out of what they can't show
(Dodgeball from 2, Burgertime from 4, duels from 3, the UFO taking you from 5, kart races from 6, the Radioman boss fight from 7, air hockey from 8, Air Hockey Forever 2 from 9; the app joins with 9). `air.talking`: someone is talking on air
(the studio's voice meter); `air.music`: music is playing. Guards: a cap on
people (40), walking sent in one batch a few times a second and only when
someone moved, per-person limits on moves, emotes and looks, and all of it
held back while the event loop lags.

Rock paper scissors, watched by the whole room: `hall-rps {to}` challenges,
`hall-rps-answer {id, ok}`, `hall-rps-pick {id, pick}` (`rock paper scissors`);
the engine sends everyone `hall-rps {id, a, b, state}` (`asked`, `picking`, then
`done` with `picks` and `win` — the winner's id, `''` for a draw — or `declined`,
`expired`, `gone`; `hall-rps-again {id}` asks for a rematch, sent on to everyone as `{id, h}`), and lists games in progress in `hall-welcome.games`. Keep picks
secret until both are in. One game per person, 20 s to answer, 15 s to pick, a few
seconds between challenges, a cap on games at once.

The rest is optional, and the app hides what a station doesn't send:

| What | app → engine | engine → app |
|---|---|---|
| Feelings, jump/dash, away | `hall-mood {f}` · `hall-act {a}` | `hall-mood {h, f}` · `hall-act {h, a}` · `hall-afk {h, afk}` |
| Which way you face (0–7, 0 the front of the room, each an eighth of a turn to your left; shown in 3D) | `hall-turn {d}` | `hall-turn {h, d}`, and `d` in a person |
| Holding and giving (one emoji, or a station emote as `:name:`) | `hall-hold {o}` · `hall-give {to}` | `hall-hold {h, o}` · `hall-give {a, b, o, nice}` (`nice`: a nice point for the giver) |
| Glowsticks and auras (`kind:colour`, e.g. `super:pink`) | `hall-glow {g}` · `hall-aura {a}` | `hall-glow {h, g}` · `hall-aura {h, a}` |
| Hits (bonk, slap, snowball), opting out, dodging | `hall-hit {to, k}` · `hall-safe {on}` · `hall-tech` | `hall-hit {a, b, k}` · `hall-safe {h, s}` · `hall-tech {h, a}` |
| Duels, best of three | `hall-duel {to}` · `hall-duel-answer {id, ok}` · `hall-duel-quit {id}` | `hall-duel {…}` · `hall-duel-del {id}` |
| Board games at tables | `hall-table-new {g, n}` · `-sit` · `-stand` · `-move {id, m}` · `-again` | `hall-table {table}` · `hall-table-del {id}` |
| Hot potato (giving a 💣 lights it; a pass is a give) | `hall-give` | `hall-bomb {h, from, left, n}`, then `{boom}` or `{fizzle}` |
| "ayy lmao" in chat: alien heads, sometimes a UFO | — | `hall-ayy {rain, ufo?: {h, x, y}}` (`h` is taken; five times unlocks `ride` 1, whose riders it never takes) · `hall-ayy {back, x, y}` |
| Stage effects and bursts | `hall-fx {k}` | `hall-fx {k, h}` (and `air.fx`) |
| The 2.5D camera, for a moment (the studio's `hall.cam {shot}`; apps showing the room in 2D ignore it) | — | `hall-cam {shot}` (`stage`, `outside`) |
| FunpostTV requests (YouTube videos on the stage screen, in turn, everyone at the same moment; any page may send these, in the room or not; the studio: `tvreq.set {on, maxMin, perPerson}` · `tvreq.play {id}` · `-remove {id}` · `-skip` · `-add {url}` · `-file {id, now, big, at}` (the host's own video file, from at seconds) · `-pause {on}` · `-big {on}` · `-seek {sec}`; the files: `tvfiles.rename {id, name}` · `tvfiles.remove {id}` · `tvfiles.mark {id, sec, name}` · `tvfiles.unmark {id, sec}`, uploaded by `POST /api/tv-files?name&file&sec&w&h&size` on the studio's port) | `hall-tv-get` · `hall-tv-search {q}` · `hall-tv-request {vid \| url}` · `hall-tv-bad {id, code}` (its player can't play it) | `hall-tv-q {on, open, why, maxSec, perPerson, show, now: {id, vid, title, sec, by, live, ago, src?, big, paused, seek} \| null, queue: [{id, title, sec, by, file?}]}` (src: a host's file, `GET /tv/f/<key>.<ext>` on the public port while it's on or waiting, relative to the engine's address; big: shown large over the stage; seek: counts the host's jumps, a page goes to ago at once when it changes; it plays even with requests off) · `hall-tv-results {q, items: [{vid, title, sec, live, ch, thumb}], maxSec}` · `hall-tv-requested {title, wait}` · `hall-tv-skipped {title, why}` (engine/tv-requests.js) |
| Who's on the line (the speaker boxes) | — | `hall-booth {host, calls, vm}` |
| Host events: Dodgeball, Burgertime | `hall-db-*` · `hall-bt-tech` | `hall-db*` · `hall-bt*` |
| Air hockey, one on one (`mode`: `classic` or `space`, the challenger's pick; the engine runs the puck; a player's own hits are claimed by their app and checked against where the puck has been in the last moments, then carried on to now; once a player's app claims, only it hits with that mallet) | `hall-hk {to, mode}` · `hall-hk-answer {id, ok}` · `hall-hk-quit {id}` · `hall-hk-m {id, x, y}` · `hall-hk-hit {id, pid, x, y, vx, vy, spin, pw}` | `hall-hk {id, a, b, state, until, score, win, why, by, mode, phase, phaseAgo, dims}` · `hall-hk-at {id, p, ps, m, fz, n, hb, hs, pw, hp, holes?, locks?, ev?}` (to the two; power shots, curve, the hit-stop, and Forever 2's black holes and phases: engine/hall-hockey.js) |
| Super Nice Kart lobbies (anyone opens one, public or practice; the studio's `hall.kart` opens the station's; behind-the-kart, each app drives its own kart and the engine referees; points per place add up between races; `hall-welcome.kart` lists the lobbies; needs room version 10) | `hall-kart-new {mode, track, laps, invite?}` · `hall-kart-join {id}` · `-leave {id}` · `-start {id, track?}` · `-vote {id, track}` · `hall-kart-at {id, x, y, a, v, m?, f?}` | `hall-kart {id, kind, host, state, until, laps, track: {id, name, w, wall, look, path}, seats, racers, done, round, ms?, board, votes?, pick?, circuit?, times?, last?}` (state `''`: closed) · `hall-kart-invite {id, from}` · `hall-kart-at {id, at: {h: [x, y, a, v, lap, f, m]}, pl}` · `hall-kart-fix {id, x, y, a}` (engine/hall-kart.js) |
| Radioman boss fight (host event; everyone flies a plane against him; the engine keeps his health, lives, bombs and the result; the studio starts it with `hall.boss {on}`, and status `hall.boss` is its state; `hall-welcome.rm` is the fight's state for someone joining) | `hall-rm-at {x, y}` · `hall-rm-hit {n}` · `hall-rm-ouch` · `hall-rm-bomb` · `hall-rm-revive {to}` | `hall-rm {state: fall\|fly\|fight\|win\|lose\|land\|'', until, hp, max, phase 0–2, ft, fighters: {h: [lives, bombs]}, mvp?, stars?, dmg?}` · `hall-rm-p {k: wave\|notes\|poop\|fart\|static\|spiral, ft, x, y, tx, ty, seed}` · `hall-rm-at {at: {h: [x, y]}}` · `hall-rm-hp {hp, phase}` · `hall-rm-ouch {h, lives}` · `hall-rm-bomb {h, bombs}` · `hall-rm-up {h, by}` |

Check every rule on the engine (who may hit whom, what a move does, whose turn
it is); never trust the app for it. Reference: `engine/hall.js` and
`engine/hall-*.js`, whose headers spell out every message.

### 4.8 Voicemail: `POST /api/voicemail?name=…&note=…`

Body: the audio file (recorded in the app as WebM/Opus, or a file the person
picked; ≤ 25 MB). Answer `{ "ok": true }` or `{ "error": "…" }` (400/413/429).
**Never keep or open the upload as-is**: check the bytes are really audio,
quarantine it under a random name, decode it in an isolated context, and write
a brand-new MP3. Rate-limit per address.

### 4.9 `extras.json` and the pointer's website

Published next to `station.json` (and optionally at `/extras.json` on the
engine). Format and fields: see [docs/desktop-app.md](docs/desktop-app.md#for-stations-extrasjson).
If green threads should live somewhere other than the station PC, name it as
`"board": { …, "interface": { "server": "https://…" } }`.

### 4.10 Discord (optional)

None of this is needed by the app except `station.discord` (§4.1). Every part
is optional, off until configured, and must fail soft: if Discord is down, a
token is wrong or a library is missing, the show runs on and the studio shows
a quiet status line, never an error dialog. Use a **bot account** for
everything automated; never ask for or use a person's own Discord token
(self-bots are against Discord's rules). Webhook URLs and the bot token are
secrets (§0); allow an environment-variable override for each. Use the
library's own rate-limit handling; never retry in a tight loop.

Build in this order; each step is useful on its own.

1. **Go-live posts (webhooks, no library).** A list of channels: label,
   webhook URL, style (`embed+role-ping` | `embed` | `one-line`), on/off
   (toggled from the studio). When the show goes live, post to each with
   `?wait=true` and keep the message id (in `data/`, so a restart mid-show
   doesn't post twice). When it ends, `PATCH` the same message to "Ended ·
   duration · peak listeners" instead of posting again. Retry a few times,
   honour 429 `retry_after`, give up on 401/403/404. Only a real live show
   counts: AutoDJ alone is not "live".
2. **The bot: linked chat and `/request`.** Loaded only when a token is set
   (discord.js; slash commands registered per server so changes show at
   once; the Message Content intent is needed for the chat). Lines in the
   linked channel join the station's chat as "name (Discord)"; station lines
   go back through the bot (all of them, or only the host's), never echoing
   Discord's own lines back and never pinging anyone
   (`allowedMentions: { parse: [] }`). `/request song [note]` adds to a
   Discord request list (a few waiting per person, the same song twice is a
   vote, a 👍 button to vote, your own vote doesn't count); the studio
   **Queues** or **Dismisses** each, and a queued one enters the normal
   request queue (§4.4). Replies only the asker sees are ephemeral.
3. **Rich Presence and listen together.** The app does Rich Presence itself
   (its Discord mode) from `station.discord` (§4.1): the backend only
   publishes the application id and links. Optionally the bot sits in a
   "listen together" voice channel while people are there and plays the
   station's listen URL (`@discordjs/voice` with DAVE support, which Discord
   requires; ffmpeg turns the stream into Ogg Opus, so no Opus library). It
   leaves a short while after the channel empties and restarts ffmpeg with
   backoff.
4. **The call-in line.** Callers use their ordinary Discord, through three
   voice channels: a **waiting room** (joining it is calling in), **on air**,
   and an optional **screening** room. Each Discord caller is a stand-in in
   the same call queue as callers from the app (§4.5), named "name (Discord)",
   so the studio's Screen / On air / back to queue / Drop all work unchanged;
   `/call topic:` sets their topic. The bot moves people to match their state
   (it needs Move Members, Connect and Speak), ends the call when someone
   leaves the channels, and sends anyone who walks into the on-air or
   screening room by themselves back to the waiting room. One bot can be in
   only one voice channel per server, so it sits in the on-air room (not
   deafened) while the lines are open and the show is live, and the host
   screens from their own Discord.
   - **Sound in:** the bot hears each on-air caller separately (decrypted per
     person) and passes their Opus packets to the studio, which decodes them
     (WebCodecs) into that caller's own mixer strip, resampled to the
     studio's rate.
   - **Sound out:** one return for the on-air room: the show minus every
     Discord caller (they hear each other in Discord already, so nobody hears
     themselves back). The studio encodes it to Opus in 20 ms frames and
     sends it to the bot, which plays it with no gaps on silence and never
     buffers more than ~200 ms.
   - Closing the lines ends the Discord calls after a short grace (so a
     studio reload doesn't), and the bot leaves; listen together in the same
     server waits while the line is open. Optionally announce "📞 Now on air:
     name" in the linked chat. Recording every call works for these callers
     too (their voice, and what they heard).
   - Discord doesn't officially document bots hearing voice. If that ever
     stops working, the fallback is Discord's Social SDK (lobbies and voice,
     native code), which only connects people running an app built with it.

In the studio: a Discord panel with the connection status, the go-live
channel toggles, the Rich Presence preview, the Discord request list, and the
call-in line's state. Test against a private Discord server with a second
account as the caller, never the station's public server.

---

## 5. The studio (host side)

At minimum: go live / end show (two taps each), mic and music to the stream
(MP3 at the chosen bitrate, sent to the streaming server as a source client),
a music player with a queue fed by requests, a soundboard, chat with hide and
pin, the call queue with screen / on air / co-host / end, voicemail playback,
the LED sign editor, 📣 Ping, the green-threads switch and token, and ⚙
Settings (§3). Recording every show to `data/recordings/` is strongly
recommended.

Browsers can't open raw TCP to a streaming server, so the engine relays: the
studio encodes and sends audio frames to the engine over a local WebSocket, and
the engine keeps the source connection to the server (retrying on drops).

---

## 6. Security

- **Two ports.** The studio and every admin control on `127.0.0.1` only (check
  the `Host` header; refuse cross-site writes). The public side on its own
  port, the only one behind the tunnel/proxy.
- Secrets (stream password, publishing key, DJ password hashes, moderator
  token) in `data/config.json` and `data/` files only — never in a page, a
  status, a log line or the pointer.
- Behind a tunnel every visitor arrives from `127.0.0.1`; use the proxy's
  client-address header (e.g. `CF-Connecting-IP`) for limits, and never store
  raw addresses — salted hashes only.
- Cap request bodies; rate-limit chat, requests, calls, voicemail, pings and
  green-thread posts.

## 7. The show comes first

The backend runs beside a live broadcast. Required:

- No optional feature may crash the process: catch errors at every request and
  timer; writes to disk are asynchronous, atomic (temp file + rename) and never
  throw.
- Watch the event loop (`perf_hooks.monitorEventLoopDelay`); if it lags past
  ~120 ms, pause green threads and other optional work for a few seconds.
- Green threads: station-wide caps (20 posts a minute, 8 new threads per 10
  minutes), per-person caps (a post every 10 s, 30 per 10 minutes, one live
  thread, level 11 to start one), a ceiling on bytes sent (~130 KB/s), cached
  answers with "unchanged" replies, bounded sizes (100 live threads, 300 posts a
  thread, 1000 archived).
- The station's own posts don't count toward anyone's caps.

## 8. Build order (test each step with the real app)

1. **Config + studio skeleton** on 127.0.0.1 with the setup wizard (§3).
2. **`/api/status` + pointer publishing** → add the station in the app; the radio shows its name and AutoDJ.
3. **Streaming source** → go live from the studio; the app's live light turns red and alerts once.
4. **`/ws` with `welcome`/`status`/chat** → the app's Chat window works live.
5. **Requests** (`/api/requestable`, `request`).
6. **📣 Ping** → the app pops it up within a second.
7. **Calls** (§4.5), then **voicemail** (§4.8).
8. **LED sign**, **TV**, **extras.json**.
9. **Green threads** (§4.7) with the §7 guards, then unlock the app's Interface (type `interface` on the radio) and try posting, levels and checks.
10. **Tests** for each endpoint and message type, and a "show-first" test that floods green threads while checking the engine stays responsive.
11. Optional: **chat commands** (§4.3) and **the Hall** (§4.7b), the basics first, then the rest one row at a time.
12. Optional: **Discord** (§4.10), in its own order.

### Testing against the app

The app has test switches (see [app/README.md](app/README.md)): e.g.

```bash
cd app && npm install
ONAIR_SMOKE=30000 ONAIR_USERDATA=./tmp-userdata ONAIR_STATION=http://127.0.0.1:<public port> ONAIR_SMOKE_SHOW=1 npx electron .
```

Use a scratch data folder and spare ports for test engines, never open a real
station's studio from a test, and never send real requests, votes or posts to a
real station while testing.
