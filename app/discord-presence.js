/* =============================================================
   DISCORD RICH PRESENCE — what your Discord profile says while
   you listen (Discord mode) or host (Hosting).

   Talks to the Discord app on this computer through its local
   pipe (discord-ipc-0…9), the way every game's "Playing …" does:
   no login, no token, nothing leaves the PC except through
   Discord itself. If Discord isn't running it tries again now and
   then, quietly.

   The station says which Discord application to show as (its
   status: station.discord.appId, plus the Tune in / Call in links);
   the activity reads "Listening to <that application's name>".
   A station with no appId: nothing is shown.

   (The plan's long-term route is Discord's Social SDK, shared with
   the call-in helper; this pipe is the agreed stopgap.)
   ============================================================= */
'use strict';
const net = require('net');
const path = require('path');
const crypto = require('crypto');

const OP = { HANDSHAKE: 0, FRAME: 1, CLOSE: 2, PING: 3, PONG: 4 };
const RETRY_MS = 30e3;          // Discord not running: look again this often (only while something should show)
const MIN_GAP_MS = 15e3;        // Discord allows about 5 updates in 20 s; one per 15 s is plenty

function pipePath(i) {
    if (process.platform === 'win32') return `\\\\?\\pipe\\discord-ipc-${i}`;
    const dir = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || process.env.TMP || process.env.TEMP || '/tmp';
    return path.join(dir, `discord-ipc-${i}`);
}

function frame(op, data) {
    const json = Buffer.from(JSON.stringify(data), 'utf8');
    const head = Buffer.alloc(8);
    head.writeUInt32LE(op, 0);
    head.writeUInt32LE(json.length, 4);
    return Buffer.concat([head, json]);
}

/* Discord's limits: text 2–128 characters, button labels up to 32, links http(s) up to 512. */
const text = (s) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length > 128) s = s.slice(0, 127) + '…'; return s.length >= 2 ? s : s ? s + ' ' : ''; };
const link = (u) => (/^https?:\/\/\S+$/.test(String(u || '')) && String(u).length <= 512 ? String(u) : '');

/**
 * The activity for what the app knows now, or null for nothing.
 *   st    the radio's status: { live, playing, station, show, dj, track, listeners, since, discord: { appId, tuneIn, callIn } }
 *   mode  Discord mode (listening) on; host  "I host this station" on
 */
function activityFor(st, { mode, host }) {
    const d = st && st.discord;
    if (!d || !/^\d{15,25}$/.test(String(d.appId || ''))) return null;
    const n = typeof st.listeners === 'number' ? st.listeners : null;
    const buttons = [];
    if (link(d.tuneIn)) buttons.push({ label: 'Tune in', url: link(d.tuneIn) });
    if (link(d.callIn)) buttons.push({ label: 'Call in', url: link(d.callIn) });
    let a = null;
    if (host && st.live) {
        a = {
            details: text(`Hosting on ${st.station || 'the radio'}${st.show ? ' · ' + st.show : ''}`),
            state: text([st.track, n != null ? `${n} listening` : ''].filter(Boolean).join(' · ') || 'On the air'),
            timestamps: st.since ? { start: Number(st.since) } : undefined
        };
    } else if (mode && st.playing) {
        a = {
            details: text(st.track || st.show || st.station || 'The radio'),
            state: text(st.live ? `Live with ${st.dj || 'the DJ'}${st.show && st.track ? ' · ' + st.show : ''}` : `${st.station || 'The radio'} · AutoDJ`)
        };
    }
    if (!a) return null;
    a.type = 2;                                 // "Listening to …"
    if (buttons.length) a.buttons = buttons;
    if (st.station) a.assets = { large_text: text(st.station) };
    if (!a.timestamps) delete a.timestamps;
    return a;
}

function createPresence({ log = () => {}, connect = (p) => net.createConnection(p), now = Date.now, timers = { setTimeout, clearTimeout } } = {}) {
    let sock = null, ready = false, appId = '', want = null, wantApp = '', sent = 'none', lastSend = 0;
    let retryT = null, sendT = null, buf = Buffer.alloc(0), closing = false;

    function close() {
        closing = true;
        if (sock) { try { sock.destroy(); } catch { /* gone */ } }
        sock = null; ready = false; appId = ''; sent = 'none'; buf = Buffer.alloc(0);
        closing = false;
    }

    function open(i = 0) {
        if (i > 9) { schedule(); return; }
        const s = connect(pipePath(i));
        let opened = false;
        s.once('connect', () => {
            opened = true;
            sock = s; appId = wantApp;
            s.write(frame(OP.HANDSHAKE, { v: 1, client_id: appId }));
        });
        s.on('data', (d) => onData(s, d));
        s.on('error', () => { if (!opened) open(i + 1); });
        s.on('close', () => {
            if (s !== sock) return;
            sock = null; ready = false; appId = ''; sent = 'none';
            if (!closing) schedule();
        });
    }

    function onData(s, d) {
        buf = Buffer.concat([buf, d]);
        while (buf.length >= 8) {
            const op = buf.readUInt32LE(0), len = buf.readUInt32LE(4);
            if (buf.length < 8 + len) return;
            let msg = null;
            try { msg = JSON.parse(buf.slice(8, 8 + len).toString('utf8')); } catch { /* skip it */ }
            buf = buf.slice(8 + len);
            if (op === OP.PING) { s.write(frame(OP.PONG, msg || {})); continue; }
            if (op === OP.CLOSE) { log('Discord closed the connection: ' + ((msg && msg.message) || '')); s.destroy(); return; }
            if (op === OP.FRAME && msg && msg.evt === 'READY') { ready = true; push(); }
            else if (op === OP.FRAME && msg && msg.evt === 'ERROR') log('Discord: ' + ((msg.data && msg.data.message) || 'error'));
        }
    }

    function schedule() {
        timers.clearTimeout(retryT);
        if (!want) return;                          // nothing to show: don't keep knocking
        retryT = timers.setTimeout(() => { retryT = null; if (want && !sock) open(); }, RETRY_MS);
        if (retryT.unref) retryT.unref();
    }

    /* Send what's wanted, at most once per MIN_GAP_MS (the latest wins). */
    function push() {
        if (!sock || !ready) return;
        const key = JSON.stringify(want);
        if (key === sent) return;
        const wait = lastSend + MIN_GAP_MS - now();
        if (wait > 0) {
            if (!sendT) { sendT = timers.setTimeout(() => { sendT = null; push(); }, wait); if (sendT.unref) sendT.unref(); }
            return;
        }
        sock.write(frame(OP.FRAME, { cmd: 'SET_ACTIVITY', args: { pid: process.pid, activity: want }, nonce: crypto.randomUUID() }));
        sent = key; lastSend = now();
    }

    return {
        /** What should show now (an activity from activityFor, or null) and as which Discord application. */
        set(activity, id) {
            want = activity || null;
            wantApp = want ? String(id || '') : wantApp;
            if (want && sock && appId !== wantApp) close();         // another station's application: start over
            if (!sock) { if (want) { timers.clearTimeout(retryT); retryT = null; open(); } return; }
            push();
        },
        stop() { want = null; timers.clearTimeout(retryT); timers.clearTimeout(sendT); close(); },
        state: () => ({ connected: !!sock && ready, showing: sent !== 'none' && sent !== 'null' })
    };
}

module.exports = { createPresence, activityFor, frame, pipePath };
