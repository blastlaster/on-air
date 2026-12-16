// Discord Rich Presence (app/discord-presence.js): what the profile says, and the local pipe's handshake and updates.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createPresence, activityFor, frame } = require('../discord-presence');

const APP = '123456789012345678';
const base = { live: false, playing: true, station: 'FunpostFM', show: '', dj: '', track: 'Boards of Canada — Roygbiv', listeners: 12, since: 0,
    discord: { appId: APP, tuneIn: 'https://esfores.neocities.org', callIn: '' } };

test('nothing shows without Discord mode, without playing, or without the station’s application', () => {
    assert.equal(activityFor(base, { mode: false, host: false }), null);
    assert.equal(activityFor({ ...base, playing: false }, { mode: true }), null);
    assert.equal(activityFor({ ...base, discord: null }, { mode: true }), null);
    assert.equal(activityFor({ ...base, discord: { appId: 'nope' } }, { mode: true }), null);
});

test('listening: the song, AutoDJ or the live DJ, and a Tune in button', () => {
    const a = activityFor(base, { mode: true });
    assert.equal(a.type, 2);
    assert.equal(a.details, 'Boards of Canada — Roygbiv');
    assert.equal(a.state, 'FunpostFM · AutoDJ');
    assert.deepEqual(a.buttons, [{ label: 'Tune in', url: 'https://esfores.neocities.org' }]);
    const live = activityFor({ ...base, live: true, dj: 'Le Radioman', show: 'Late Night', discord: { ...base.discord, callIn: 'https://esfores.neocities.org' } }, { mode: true });
    assert.equal(live.state, 'Live with Le Radioman · Late Night');
    assert.deepEqual(live.buttons.map(b => b.label), ['Tune in', 'Call in']);
});

test('hosting: while live, even when not playing; the show, track and listeners, and since when', () => {
    const st = { ...base, live: true, playing: false, show: 'Late Night', since: 1700000000000 };
    const a = activityFor(st, { mode: false, host: true });
    assert.equal(a.details, 'Hosting on FunpostFM · Late Night');
    assert.equal(a.state, 'Boards of Canada — Roygbiv · 12 listening');
    assert.deepEqual(a.timestamps, { start: 1700000000000 });
    assert.equal(activityFor({ ...st, live: false }, { mode: false, host: true }), null);
});

test('Discord’s limits: short text padded, long text cut, bad links left out', () => {
    const a = activityFor({ ...base, track: 'X', discord: { appId: APP, tuneIn: 'javascript:alert(1)' } }, { mode: true });
    assert.equal(a.details, 'X ');
    assert.equal(a.buttons, undefined);
    const b = activityFor({ ...base, track: 'y'.repeat(300) }, { mode: true });
    assert.equal(b.details.length, 128);
});

/* ---------- the pipe ---------- */
function fakePipe({ fail = 0 } = {}) {
    const tried = [], written = [];
    let sock = null;
    const connect = (p) => {
        tried.push(p);
        const s = new EventEmitter();
        s.write = (b) => { const op = b.readUInt32LE(0), len = b.readUInt32LE(4); written.push({ op, data: JSON.parse(b.slice(8, 8 + len).toString()) }); };
        s.destroy = () => { s.emit('close'); };
        setImmediate(() => { if (tried.length <= fail) s.emit('error', new Error('ENOENT')); else { sock = s; s.emit('connect'); } });
        return s;
    };
    const reply = (op, data) => sock.emit('data', frame(op, data));
    return { connect, tried, written, reply, get sock() { return sock; } };
}
const tick = () => new Promise(r => setImmediate(r));

test('the pipe: tries discord-ipc-0, 1…, says hello as the station’s application, then sets the activity', async () => {
    const p = fakePipe({ fail: 1 });
    let t = 100000;
    const pr = createPresence({ connect: p.connect, now: () => t });
    const a = activityFor(base, { mode: true });
    pr.set(a, APP);
    await tick(); await tick();
    assert.match(p.tried[0], /discord-ipc-0$/);
    assert.match(p.tried[1], /discord-ipc-1$/);
    assert.deepEqual(p.written[0], { op: 0, data: { v: 1, client_id: APP } });
    p.reply(1, { cmd: 'DISPATCH', evt: 'READY' });
    assert.equal(p.written[1].data.cmd, 'SET_ACTIVITY');
    assert.deepEqual(p.written[1].data.args.activity, a);
    assert.equal(pr.state().showing, true);

    // The same again: nothing sent. A change straight after waits its turn (rate limit), then goes.
    pr.set(a, APP);
    assert.equal(p.written.length, 2);
    pr.set(null);
    assert.equal(p.written.length, 2);
    t += 16000;
    await new Promise(r => setTimeout(r, 0));
    pr.set(null);
    assert.equal(p.written.length, 3);
    assert.equal(p.written[2].data.args.activity, null);

    // Discord's ping is answered.
    p.reply(3, { n: 1 });
    assert.equal(p.written[3].op, 4);
    pr.stop();
});

test('another station’s application: a new hello', async () => {
    const p = fakePipe();
    let t = 0;
    const pr = createPresence({ connect: p.connect, now: () => (t += 20000) });
    pr.set(activityFor(base, { mode: true }), APP);
    await tick();
    p.reply(1, { evt: 'READY' });
    const other = '999999999999999999';
    pr.set(activityFor({ ...base, discord: { appId: other } }, { mode: true }), other);
    await tick();
    assert.deepEqual(p.written.filter(w => w.op === 0).map(w => w.data.client_id), [APP, other]);
    pr.stop();
});
