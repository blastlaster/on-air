# 📻 The On Air desktop app

[← Back to the overview](../README.md) · [The Interface](interface.md)

The radio on your desktop. A small player is the main window; everything else
the station offers is its own window that you open from the radio's buttons
and arrange however suits you. Rather have it all together? **Settings → Layout →
One window** lays it all out in one window, like the station's site. Built for FunpostFM.

<img src="images/radio.png" alt="The radio" width="480">

**Contents:** [Install](#install) · [The radio](#the-radio) · [The windows](#the-windows) · [Chat commands](#chat-commands) · [blug.dj/jej](#blugdjjej) · [Moving things around](#moving-things-around) · [One window](#one-window) ·
[Looks](#looks-text-size-and-effects) · [Live alerts and pings](#live-alerts-and-pings) · [The board](#the-board-and-its-scripts) ·
[Albums](#albums) · [Settings](#settings) · [The tray](#the-tray) · [Updates](#updates) · [For stations: extras.json](#for-stations-extrasjson) ·
[Privacy](#privacy-and-safety) · [Trouble?](#trouble)

---

## Install

| | |
|---|---|
| **Windows** | [On-Air-Setup.exe](https://github.com/blastlaster/on-air/releases/latest/download/On-Air-Setup.exe). Windows says *"Windows protected your PC"* the first time because the app isn't code-signed yet: **More info → Run anyway**. It installs for you only, no admin needed. |
| **Linux** | [AppImage](https://github.com/blastlaster/on-air/releases/latest/download/On-Air-x86_64.AppImage) (make it executable and run it; it updates itself) or [.deb](https://github.com/blastlaster/on-air/releases/latest/download/On-Air-amd64.deb) for Debian/Ubuntu (`sudo apt install ./On-Air-amd64.deb`; it tells you when there's a new one). |
| **Build it** | Any Linux or Windows with Node.js 22: `cd app && npm install && npm start`. See the [developer notes](../app/README.md). |

The first time, paste the station's address — the page listeners open, like
`esfores.neocities.org` — and the radio appears. **Stations…** in the tray
adds more, switches between them, and sets each one's icon.

## The radio

- **Now playing**: the live light (red when someone is live, blue for AutoDJ),
  who is on, how many are listening, the song, its cover, and how far into it.
- **▶ / ⏸** and the volume. **👍 / 👎** vote on AutoDJ songs from the station's library.
- **⏭ Skip vote** (when the station allows it, and its PC is on): when more than half of the people listening press ⏭, the AutoDJ song is skipped. A bar under the volume shows everyone how close a vote is.
- A song title too long for the radio scrolls by.
- An **📀 album** you're playing, or a **📞 call** you're on, gets a line of its own with its controls.
- The **LED sign** runs along the bottom (Settings can move it to its own window).
- A button for each window. Press once to open, again to tuck it away, again to
  bring it back where it was. A lit button is open; a dot means news (new chat,
  the video stream is live).

The media keys on your keyboard play and pause.

## The windows

| Button | Window |
|---|---|
| 💬 **Chat** | The station's own chat whenever its engine is on (the community's Chattable room when it isn't) — in the app's look, under the name and colour you set. [Chat commands](#chat-commands) work here, the station's picture emotes show, and `:codes:` like `:relieved:` become emoji (type `:` and a few letters for suggestions, or press **🙂** to pick one). |
| 🎵 **Request** | The station's music: search and request — from the DJ's library when live, from AutoDJ's otherwise. While the station takes video requests, a **📺 Video** tab asks for a YouTube video on FunpostTV (search, or paste a link), with what's on and what's waiting. |
| 🕘 **Playlist** | Coming up next, and what just played. |
| 📞 **Call in** | Call the show (it asks first — you'll be live), leave a voicemail, check in with a guest code, and see who's on the line. |
| 📟 **Sign** | The LED sign as its own strip — park it across the top of your screen. |
| 📀 **Albums** | Play the station's albums in the app, or download them. |
| 📋 **Board** | The station's board as a real browser view, behind an 18+ warning. |
| 📺 **TV** | The station's video stream while it's on (the button pulses: red live, blue for a replay); its channel in your browser otherwise. A replay or upload opens where you left off. |
| 💫 **Links** | The station's friends. Its PayPal, Patreon or Ko-fi links sit behind the pink **💖 Donate** button just right of Links. |
| 📰 **Pls Sticky** | Current Events, just left of Links while the hosts have any: links to projects and threads they're following, with a note under each. 📋 [s4s] threads open on the board (after its 18+ warning; in your browser if the station has no board); ↗ other links open in your browser. |
| ⚙️ **Settings** | Everything below. |
| 🕺 **blug.dj/jej** | The station's pixel room (🕺 in the Chat window's top bar, or its own tab in One window). [Below](#blugdjjej). |
| 🟩 **Interface** | *Hidden.* [How to find it](interface.md). |

## Chat commands

A chat line starting with `/` is a command, wherever you type it (the app, the
listener page, blug.dj/jej). Only you see the answers, unless it says otherwise.

| Command | What it does |
|---|---|
| `/nick name` | Your new name (the app keeps it). |
| `/afk why` · `/brb` | Away: a flag over you in blug.dj/jej, and anyone who mentions you hears so. Saying anything brings you back, and so does `/back`. Ten idle minutes in the room marks you away too. |
| `/me does a thing` | An action everyone sees, in italics. |
| `/np` | What's playing, and who asked for it. |
| `/request` | Opens the Request window. |
| `/who` | Who's here, and who's in blug.dj/jej. |
| `/ignore name` · `/unignore name` | Hides someone's lines from you (the app remembers the list). |
| `/wave` `/dance` `/robot` `/67` … | An emote in blug.dj/jej. |
| `/roll` · `/roll 100` · `/roll 5-10` | A number everyone sees, in bold; dubs and better get cheered. |
| `/fortune` | Your fortune, the old way, in its colour (everyone sees it too). |
| `/help` | The list. |

## blug.dj/jej

A pixel room to hang out in while the station plays. What you say in it is the
station's chat, and it comes out of your character's mouth; Radioman runs the
show from his desk. Up to 40 people at once (the host can change that).

- **Walk**: click, WASD or the arrows, or a controller. **Space** jumps, **Shift**
  dashes (hold it to sprint), **Q** and **E** turn you on the spot (in 3D you face
  whichever way you last walked or turned, and everyone sees it), **1–0** are the emotes (wave, dance, jump, sit,
  cheer, clap, point, spin, headbang, sleep — lying down); the robot, the worm, breakdance, the
  moonwalk, the dab, the 67 and walk like an Egyptian are buttons too, with no key until you give them one. **⌨** in the actions
  changes any key.
- **🎨 Look**: skin, hair, clothes, extras and your name colour. **😀** has
  feelings (a face and a little emoji over you), **glowsticks**, **auras** (each
  takes a colour everyone sees; *Natural* keeps its own) and **things to hold**:
  any emoji, or one of the station's own emotes (moving GIFs move in your hands).
  Walk up to someone and **Give** it to them.
- **Points and unlocks**: giving things earns *nice* points (petals, wings, a
  tiara… up to the Heaven aura at 999); passing the hot potato earns *ebil* ones
  (fire, horns, a cape… up to the Crown of flames); five UFO abductions unlock
  the UFO to ride.
- **Games**: click someone and **🎮 Games** opens the list of them all — ☆ a game to keep it at the top
  of the list, in your theme's colour. Rock paper scissors, **duels** (bonk, fish slap and snowball, best
  of three, on **J K L**), **🎲 board games** at tables (tic-tac-toe, checkers,
  Chinese checkers), **🏁 Super Nice Kart** (below), **hot potato** (give someone a 💣; **J** passes it on) and **🏒 air
  hockey**, one on one, arcade style: pick the style and challenge them; the table fills your screen, your
  goal on the left, your mallet following the mouse (or WASD / the arrows, or a finger). Hold the
  **right button** (or **Space**) to charge a **power shot**; swipe across the puck as you hit it to
  **curve** it (charging slows your mallet right down for as long as you hold it). Hard hits land
  with a jolt and the speed shouted out. Five seconds in one half and the puck goes to the other
  player. First to 7; three goals in a row and you're **on fire**. Or pick **Air Hockey Forever 2:
  Air in Space Time**: at 5 the board falls away into space and black holes open (warp, split into
  three, or lock a mallet still); at 5–5 a giant one swallows you both into the white — a bigger,
  quicker board where the puck turns into a laser — and at 7 you float together, one cheering, one
  crying.
  The host starts Dodgeball, Burgertime, the **station's kart race** and the **Radioman fight**. Untick *Bonks, fish slaps and snowballs* in 🎨 Look
  to sit out the hitting. Dash or jump just before a snowball lands and it misses.
- **🏁 Super Nice Kart**: open a race from 🎮 Games — **public** (invite whoever you clicked; anyone
  in the room can join while there's a seat, up to 8, or watch; whoever opened it sits at a CRT with a
  sign saying how many seats are left — click them or the CRT to join or watch) or **practice** on your own (one
  track as many times as you like, or a **circuit** of all six). The host of a public race presses
  *Start*; someone who joins mid-race watches it and races the next. After each race the
  leaderboard: points for your place (15, 12, 10, 8, 7, 6, 5, 4) adding up race after race, then
  everyone votes on the next track. It goes on until the last racer leaves. When the host opens the
  station's race the whole room is invited and it starts by itself. Six tracks (Neon Loop, Sunset
  Speedway, Frostbite Hairpins, Burger Boulevard, Crop Circle Raceway, Static Peaks), each with
  its own scenery, seen from behind your kart: **W**/**↑** goes, **S**/**↓** brakes, **A D**/**← →** steer (or a
  controller; on a touchscreen it drives itself and you hold ◀ ▶ to steer). Off the road
  is slow, and the barrier stops you. **Drift**: hold **Shift** (a bumper; on a touchscreen, double-tap ◀ or ▶ and hold it — letting go boosts)
  as you steer into a corner and the kart slides round it, filling the nitro gauge — a nitro
  each time it's full (two at most); **Space** (X or Y; 🔥) fires one. Tap **↑** again just as a
  drift ends for an instant boost. **⌨ Keys** in the race's bar changes any of them (two keys for
  each; drift is Shift or K and nitro Space or L to start with). Watchers follow the leader (**← →**
  picks another kart, **Esc** goes back to the room). Each race's winner gets the gold star.
- **📻 Radioman, to the death**: when the host summons him, the room shatters and everyone in it flies a
  little plane (your character in the cockpit) against a giant Le Radioman on his rocket desk — *"LE RADIOMAN
  LOVES YOU!"*. He fires radio waves, notes, poop grenades and static, spirals in his last third
  (*"SHOW ME YOUR TRUE POWER!"* at a third of his health), and a fart blast that pushes the planes back.
  Fly with **WASD**, the arrows, a controller or by dragging; **Shift** flies slow; the plane shoots by
  itself. **Space**, **B** or a double-tap drops a bomb (two each): it clears his bullets and hits him hard.
  Three hits and you're a ghost; a plane that hovers over a ghost for a moment brings them back. His
  health is 300 + 220 for each plane, and follows people coming and going (the damage done keeps its share).
  Four minutes at most. Beat him (*"AAAAAAAAAAAAAAAAAA"*) and everyone still flying gets the gold star, and the
  top damage is named; if he wins: *MUAHAHAHAHA*.
- **Say "ayy lmao"** and alien heads rain down; now and then a UFO takes someone.
- The room fills the width beside the chat; **⛶** stretches it to fill all the
  space (again: back to its shape). **💬** shows or hides the chat, which you can
  move and resize.
- **2D, 2.5D or 3D**: the same room can be drawn as a real space — the stage, speakers and
  radio as solid things, the station floating in outer space (stars, a nebula, galaxies),
  club lights sweeping the dance floor, a mirror ball, sound waves rolling out of the
  speakers, smoke on the stage when the show goes live. **3D** builds it all in blocks, today's
  pixel art a block a pixel, lit for real: shadows, the club lamps lighting whoever they sweep
  over, the mirror ball's specks, glowing tiles and neon. People are blocks too; wings open and
  close behind them, capes blow out as they move, tails wag, and auras glow round them. Everyone's in the same room
  whichever way they see it: you walk, talk and play together. The camera is the
  station's: it shows the whole room, and now and then (when Dodgeball starts, or when
  the host points everyone at the stage) it moves for a few seconds, then comes back;
  you can walk the whole time. **Watch FunpostTV**: when it's on the stage, click its screen and
  you take a seat in the front row (in 2D too). In 2.5D and 3D the view drops to your seat — the TV
  almost fills it off air; on air, the TV on the left and Radioman on the right. Drag to look
  side to side, the wheel (or a pinch) to zoom. **🍿** and **💧**: popcorn and a sip of water, in your
  hands at the bottom of the screen, and everyone sees you snacking. Sitting down switches to the TV's
  sound (the radio stops; 📻/🔊 on the bar switches back). Walking, **Esc** or *Stand up*
  gets you up, and so does anything you'd want to see: Dodgeball asking, Burgertime, the Radioman
  fight, a race, the UFO — and back to the radio, unless you picked the TV's sound yourself. **📺** in
  the actions (while FunpostTV's on the stage) listens to it anywhere in the room, live shows or
  replays; again for the radio. **📥 Request a video** (when the station takes FunpostTV requests, and
  FunpostTV itself isn't live): search YouTube right there, or paste a link; it plays on the stage screen
  for everyone, in turn, with its sound in the room (📺 for the radio instead). Up to 10 minutes (the
  host can allow longer), 3 waiting each, no live streams; on air the host decides when they play.
  The host can also show their own video files there; for a show they fill most of the stage (*big
  screen*), beside the chat, with **🔊/📻** (the movie's sound or the radio) and a volume slider just under
  the picture (in full screen, in the corner's bar). In full screen new chat messages float over the top left
  for a few seconds and fade; Enter opens a box to type in, just under the newest message, Enter again sends; **💭** turns that off. **⛶** on the screen's corner (or on the watching bar, or a double-click on the big screen)
  puts FunpostTV full screen; Esc comes back. Full screen, **💬** in the corner (or Enter) brings the chat up
  over the right of the video to read and type (again: hidden; it counts new messages meanwhile); its ⇄ puts
  it on the other side, – and + make it smaller or bigger (from the top down, so subtitles stay clear); **✕** leaves.
  The corner buttons and the pointer fade while the mouse is still.
  🎨 Look → **View**: *Auto* follows **Effects** (Simple:
  2D; Mid: 2.5D; Advanced: 3D), or pick 2D, 2.5D or 3D yourself. 2.5D needs a graphics card
  that can do WebGL (nearly all can; without it the room stays 2D), and 3D WebGL 2 (without
  it, 3D is 2.5D).

The host runs the room from the studio: open or closed, how many people, stage
effects, whether listeners can set off 🔥 and 🎊, and kicking or banning someone.

## Moving things around

Every window can be:

- **moved** by its title bar and **resized** by the corner grip;
- **rolled up** to its title bar (▴) and rolled down again;
- **tucked** back into the radio (–) — its button brings it back where it was;
- **closed** (✕).

Right-click a title bar (or press **≡**) for that window's own **look, text
size, see-through and always-on-top** (right-click selected text instead and you get **Copy**). Windows remember where they were and
reopen with the app. **Minimising the radio tucks them all away**, and
restoring it brings them back; **bringing the radio forward brings them all
forward** with it. Lost one off a screen that's gone? Tray → **Put the windows
back on screen**.

## One window

**Settings → Layout → One window** (or back with **Separate windows**) turns the
radio into one big window laid out like the station's site:

- Along the top: the station, the live light, a **tab for each part**, and the LED sign.
- **Now Playing** on the left, with *Call in*, *Request* and *blug.dj/jej* under the
  player, and the playlist under that.
- The **middle**: the **board**, the **Interface** and **blug.dj/jej**, alone or side
  by side. Their tabs show or hide each one; **▦** in the top bar picks how they
  share the middle (say the board top left, the Interface under it and
  blug.dj/jej beside them). **⤢** on one fills the middle with it; ⤢ again puts
  the rest back. In ▦ you can also put one of them **under Now Playing**, in place
  of the playlist, to give the others more room. The **video** and the **chat**
  are on the right.
- **Albums**, **Request**, **Call in**, **Links** and **Settings** open over the page;
  ✕, a click beside it or Esc closes them.

Each tab shows or hides its part, and the rest share the room. The window
resizes from its edges and maximises (double-click the top bar, or ▢); ⧉ goes
back to separate windows. It remembers which parts were showing (not the
video, which stops the radio while it plays).

## Looks, text size and effects

<table><tr>
<td><img src="images/radio-win95.png" alt="Windows 95" width="300"></td>
<td><img src="images/radio-matrix.png" alt="Matrix" width="300"></td>
</tr></table>

31 looks — the FunpostFM classic, Windows 95, Windows XP, Mac OS Classic,
MS-DOS, Commodore 64, Matrix, Amber terminal, Game Boy, GeoCities, Synthwave,
Y2K Chrome, Teletext, Netscape Navigator, Glitch, Chinese, Japanese, Starry,
**TopKek** (the pink cupcake wrapper and a black TOP KEK cap; strawberries fall on Mid),
three built around a font — **Comic Strip** (the Sunday funnies in Comic Sans: halftone dots,
inked panels), **Papyrus** (a papyrus sheet in lapis and gold; the font comes with Microsoft
Office, and a classic serif stands in without it) and **Sketchbook** (graph paper, a red margin
and wobbly pencil edges, titles in Cabin Sketch, which comes with the app), **AIM** (AIM 5 on
Windows XP: blue title bars, white message panes, bold blue screen names) and **ICQ** (ICQ 2001b:
classic grey Windows, bevelled buttons, navy title bars, the green flower) — and the seven holiday looks below —
plus **HUD**, which leaves only the words over whatever is behind the window.
Set one for the whole app (Settings) or per window (right-click its title). The
chat room follows the look too.

**Holiday looks** — the board's rare one-day themes, any day you want them:

<table><tr>
<td><img src="images/radio-s4sday.png" alt="[s4s]'s birthday" width="300"></td>
<td><img src="images/radio-spooky.png" alt="Spooky" width="300"></td>
</tr></table>

| Look | Its day | In the app |
|---|---|---|
| 🎃 **Spooky** | Halloween, Oct 31 | 4chan's Halloween colours, a dancing skeleton in every title bar; bats on Advanced |
| 🎉 **4chan's birthday** | Oct 1 | Yotsuba with party hats on the windows; confetti on Mid |
| 🎉 **[s4s]'s birthday** | Apr 1 — the board that started as a joke | Yotsuba in Comic Sans, a rainbow bar, party hats; confetti on Mid |
| 🎄 **Crimbus** | Dec 24–25 | Lights along the title bars; snow on Mid |
| ✨ **New Year** | Jan 1 | Black and gold; sparkles on Mid |
| 💘 **Valentine's** | Feb 14 | Pink; floating hearts on Mid |
| ☘️ **St Patrick's** | Mar 17 | The greenest day; falling shamrocks on Mid |

On its day the app wears the holiday by itself (windows with their own look
keep it) and says so once. Pick any look that day to skip it, or switch
**Holiday looks on their day** off in Settings.

**Effects** are off unless you ask: *Simple* has no animation at all (best for
older computers), *Mid* adds a little motion, *Advanced* adds backdrops. Mid and
Advanced also show blug.dj/jej in 2.5D and 3D (above).
**Text size**: Small, Normal, Large, Larger.

The app is light on purpose: every window shares the radio's one process and
one connection to the station, and a window that isn't open costs nothing.

## Live alerts and pings

The app tells you, with a notification and a sound —

- when the station **goes live** (once per show), and
- whenever the host presses **📣 Ping** in the studio, live or not.

Besides those, the only sound is the chat's, if you switch it on (**🔔** on the chat
window): a soft chime for other people's messages. Under the **AIM** look it's an IM
"ba-ding", and under **ICQ** an "uh-oh" (both made by the app, in the spirit of the
originals).

There's no account and no push service: the app watches the station itself
(at once while the radio is connected to the studio, otherwise every 30
seconds). Click the notification to start listening. It works with the app
closed to the tray — tick **Start with the computer** and it stays there,
quietly. Switch alerts off in Settings or the tray.

**On Windows, check that pop-ups are allowed** — Windows can hide every app's
notifications, and then the ping arrives but never shows:

1. Open **Settings → System → Notifications** (Windows 10: *Notifications & actions*).
2. Turn on **Get notifications from apps and other senders**.
3. In the list below it, make sure **On Air** is on (it appears after the first alert).
4. Turn off **Focus assist** (Windows 10) or **Do not disturb** (Windows 11), or add On Air to its priority list.

## The board and its scripts

The board opens in a real browser view, so the site sees an ordinary visit:
its **captcha works and you can post**. It keeps its own cookies (separate from
the rest of the app), stays on the board's own site (other links open in your
browser), and can be **tinted** to match the app's look. ‹ ⌂ ⟳ and ↗ (open in
your browser) are along the top.

**Right-click** a picture to save it (under the name it was posted with), copy
it or search for it; right-click links and the reply box as usual. Right-click a post's number for **Copy link to this post**. Vocaroo links (`vocaroo.com/…`, `voca.ro/…`) get an **[Embed]** that plays the recording in the post, with **⬇ Download** under the player to save it as an MP3 (in the Interface too), and **🎤**, just left of the **🎨** in each reply form's Name row (the Quick Reply's and the green forms' too), records or uploads one on Vocaroo's page in a small window; once it's saved its link goes into your post where the cursor was. YouTube's **[Embed]** works even
with scripts that restyle posts, and links to other sites skip 4chan's
"Redirecting…" page.

**Green threads** — the station's own threads, which exist only on the
[Interface](interface.md) — are pinned on top of the board's index and catalog, in
the text-board style, with their drawings and last few replies. Click one to read it
all and reply in the Interface. **[–]** hides one (it leaves a line to bring it back);
**Hide all** tucks them all away until you press **Show**.

**▲ / ▼**, in the bottom-right corner of the board's pages (as in the Interface), jump to the
top or the bottom of the page; they show once a page is long enough to need them.

**🎨**, at the start of the reply form's Name row (beside the [s4s] interface's green **!**, in
the Quick Reply and the green forms too), opens the oekaki — the same one the Interface uses —
filling the window below its title bar. **Finish** puts your drawing in that form's file field as `oekaki.png`,
ready to post like any picture; **🎨** again before posting goes on from it.

**"Your IP range is blocked… verify your e-mail"?** The board window keeps its
own cookies, so verifying in your browser doesn't count here. The window
notices 4chan's message and walks you through it (or press **🔗**):

1. Press **Start**, click **verify your e-mail address** in 4chan's message, and enter your e-mail.
2. In 4chan's e-mail, **don't click the link**: right-click it → **Copy link**.
3. Come back to the board window: it spots the copied link and opens it there (or press **📋 Paste the link…**, which shows the link you copied, or lets you paste it, and opens it).

**🧩 Scripts** runs Tampermonkey-style userscripts in the board:

1. Paste a Greasy Fork page or a `.user.js` link (or pick one **suggested by the station**).
2. The app shows what it runs on and which sites it talks to. Add it only if you trust it — a script can read and change everything on the board's pages, including what you post.
3. Turn scripts on and off, **Update** them, or remove them. The board reloads by itself.

Scripts run only in the board's view, on the pages their `@match` /
`@include` lines name. `GM_xmlhttpRequest` reaches only the board and the
sites in their `@connect` lines (form uploads, images included), and
`GM_getValue`/`GM_setValue` keep their settings. FunpostFM suggests the
[s4s] interface (green posts, with images), [Better] [s4s] and [s4s] Enhancer.

## Albums

<img src="images/albums.png" alt="Albums" width="300">

**▶** plays an album in the app (it pauses the radio; ⏮ ⏭ ✕ on the radio's
album line); a Bandcamp album opens Bandcamp's own player under it). **⬇** downloads it to `Music\<station>\<album>`: from archive.org,
the uploader's own files, one format per track — MP3, or lossless if you ask —
and the cover. **↗** opens its page (Bandcamp, YouTube…). Settings picks the
folder, or asks each time.

## Settings

<img src="images/settings.png" alt="Settings" width="320">

| Section | |
|---|---|
| **Look** | The app's look (each window can have its own). |
| **Effects** | Simple, Mid, Advanced. |
| **Text size** | Small to Larger. |
| **Layout** | Separate windows (the radio and a window for each part) or [one window](#one-window), like the station's site. |
| **Windows** | Which windows exist at all (switched off, its button leaves the radio); new windows on top of other programs; minimising the radio tucks the others away; the LED sign in the radio; buttons on the left; the board's 18+ warning. |
| **Updates** | Get new versions by themselves; *Check now*; *Restart to update* when one is ready; release notes. |
| **Alerts** | Live alerts and pings; start with the computer, quietly in the tray. |
| **Discord** | [Discord mode](#discord-mode): your Discord profile shows what you're listening to; and, for the station's host, "Hosting on …" while live. |
| **Album downloads** | The folder; ask each time; lossless when available. |
| **You** | Your name — used in chat, on calls, and in the community chat room. |
| **Station** | Which station, and **Stations…** to add, switch or set icons. |

## Discord mode

Settings → **Discord**. With **Discord mode** on, your Discord profile says what
you're listening to while the radio plays ("Listening to …", the song, and
AutoDJ or who's live), with a **Tune in** button and, while the lines are open,
**Call in**. **I host this station** shows "Hosting on … · the show" with the
song and how many are listening, for as long as the station is live (playing or
not). Both are off until you switch them on.

It needs the Discord desktop app running on the same computer (the app talks to
it there, nothing else), and a station that has set up Discord (it publishes
which Discord application to show as). Others see the buttons; Discord doesn't
show you your own. Under the switches, Settings says whether the station has set
up Discord, whether Discord is open on this computer, and whether your profile
is showing it right now.

## The tray

Click the tray icon to open the radio; right-click for the station, who's on
and the song, **Play/Pause**, **Reload**, **Live alerts**, **Start with the
computer**, updates, **Put the windows back on screen**, **Stations…** and
**Quit**. The icon carries the station's own picture with a dot: red when live,
blue for AutoDJ.

## Updates

The app checks this repository's releases a minute after it starts and every
six hours. A new version downloads quietly; a notification and the tray then
offer **Restart to update**, and On Air comes back on the new version by
itself. Quitting installs it too: the new version then opens with a short
note — **Open On Air** or **Close**. On a Linux `.deb`
the notification links to the download instead. Settings → Updates switches
this off.

## For stations: extras.json

The radio, chat, requests, call-in and the sign come from the station itself.
Albums, links, a board, a video channel and suggested board scripts come from
a small file published next to `station.json` (`onair/extras.json`). Its links
can be edited in the studio (**Settings → Links**): the first time, the studio
takes the file over from the site, and from then on the station keeps it and
publishes every change with the rest of `onair/`.

```json
{
  "chattable": "room",
  "albums": { "items": [
    { "title": "An album on archive.org", "archive": "its-identifier", "num": "12" },
    { "title": "Somewhere else", "tracks": [{ "title": "One", "url": "https://…/1.mp3" }], "download": "https://…/album.zip" },
    { "title": "On Bandcamp", "bandcamp": "https://…bandcamp.com/album/…", "bandcampAlbum": "123456789" },
    { "title": "A link only", "page": "https://…bandcamp.com/album/…" }
  ] },
  "links": [{ "title": "Frens", "items": [{ "title": "A site", "url": "https://…" }] }],
  "board": { "title": "[s4s]", "url": "https://boards.4chan.org/s4s/", "nsfw": true,
             "scripts": [{ "title": "A script", "about": "What it adds", "url": "https://greasyfork.org/scripts/…" }] },
  "tv": { "channel": "https://www.youtube.com/@…" }
}
```

`bandcampAlbum` is the number in the album's Share → Embed code; it plays in Bandcamp's player.
An album's `num` ("12", "EP 4") shows on its left in the Albums list.
`albums` may instead be `{ "url": "https://your-server/albums.json" }`, in the
same shape. Green threads are served by the station PC with nothing to add; a
station that runs them elsewhere names it as
`"board": { …, "interface": { "server": "https://…" } }`.

## Privacy and safety

- The app's own pages run sandboxed with no access to your computer; links to other sites open in your browser.
- Only the app's own pages may use the microphone — for calls and voicemail — and only for audio.
- The board keeps its own cookies, apart from the rest of the app.
- Your Interface level follows a private key the app makes for you. It goes only to the station's green threads, never into a page or a link.
- Discord mode talks only to the Discord app on your own computer, and only while it's switched on.

## Trouble?

| | |
|---|---|
| **No pop-ups for pings** | Windows: Settings → System → Notifications → **Get notifications from apps and other senders** on, **On Air** on, Focus assist / Do not disturb off ([details](#live-alerts-and-pings)). Check Settings → Alerts in the app. |
| **"Windows protected your PC"** | More info → Run anyway (the app isn't code-signed yet). |
| **A window is off-screen** | Tray → Put the windows back on screen. |
| **The board looks stuck** | ⟳ in its bar, or tray → Reload. |
| **4chan says my IP range is blocked** | Verify your e-mail in the board window itself: **🔗** → Start, then copy (don't click) the link in 4chan's e-mail ([details](#the-board-and-its-scripts)). |
| **Green threads say offline** | The station's PC is off; the board and its green posts still show. |
