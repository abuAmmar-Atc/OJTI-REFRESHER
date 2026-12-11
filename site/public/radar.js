// Exercise 6 radar clips: short replays that stop at the moment the OJTI must decide.
// Units: positions in NM (x east, y north of the field), speed in kt, levels in hundreds of feet, time in scene seconds.
(function () {
  const RWY33 = { x1: 0.6, y1: -1.0, x2: -0.6, y2: 1.0, label: '33R' };
  const CLIPS = [
    { range: 30, speed: 4, end: 70, rwy: RWY33, fixes: [['KIRAN', 14, 16]],
      ac: [['SVA402', 18, -14, 315, 230, 90, 70], ['SVA405', 26, -20, 315, 250, 110, 90]],
      ev: [[8, 'say', 'Trainee', 'SVA405, turn left heading 290 for spacing.'], [12, 'say', 'SVA405', 'Left heading 290, SVA405.'], [12, 'set', 'SVA405', { hdg: 290 }]],
      note: 'Spacing 8 NM and increasing. Separation is assured.' },
    { range: 40, speed: 6, end: 120, fixes: [],
      ac: [['SVA201', -30, 4, 90, 280, 180, 180], ['TRN330', 10, 4, 270, 280, 130, 130]],
      ev: [[4, 'say', 'Trainee', 'SVA201, descend FL140.'], [8, 'say', 'SVA201', 'Descend FL120, SVA201.'], [8, 'set', 'SVA201', { clr: 120, rate: 2000 }], [14, 'say', 'Trainee', 'TRN330, maintain FL130, expect lower in 5 miles.']],
      note: 'SVA201 descending to FL120 as read back. TRN330 at FL130, opposite direction.' },
    { range: 40, speed: 5, end: 60, boundary: [[22, -40], [22, 40]], fixes: [],
      ac: [['SVA330', 2, 2, 90, 300, 240, 240, 'APP']],
      ev: [[58, 'show', 'SVA330 · 15 NM to the sector boundary · still on your frequency']],
      note: 'No transfer has been given.' },
    { range: 14, speed: 3, end: 40, rwy: RWY33, fixes: [],
      ac: [['SVA801', -1.2, 2.2, 330, 200, 30, 100, 'DEP', 4000], ['SVA150', -7.5, 9.5, 150, 210, 80, 60, 'ARR', -1500]],
      ev: [[2, 'say', 'Trainee', 'SVA801, climb FL100.'], [6, 'say', 'SVA801', 'Climb FL100, SVA801.'], [10, 'say', 'Trainee', 'SVA150, descend 6000 feet.']],
      note: 'SVA801 climbing through 5700 ft to FL100; SVA150 descending to 6000 ft; 5 NM, closing.' },
    { range: 40, speed: 5, end: 40, rwy: RWY33, fixes: [['KIRAN', 14, 16]],
      ac: [['SVA120', 20, -20, 315, 250, 120, 100], ['SVA125', -14, 22, 150, 230, 110, 110], ['TRN300', 30, 8, 250, 250, 150, 150], ['SVA128', 10, 13, 90, 210, 130, 130], ['TRN304', -26, -8, 60, 250, 140, 140], ['SVA131', 2, 32, 180, 250, 160, 160]],
      ev: [[6, 'show', 'Strip bay: last update 4 minutes ago · six aircraft on frequency'], [20, 'say', 'TRN300', 'Approach, TRN300, request descent.'], [28, 'say', 'Trainee', '…TRN300, standby.']],
      note: 'The trainee has stopped updating the strips.' },
    { range: 30, speed: 4, end: 60, rwy: RWY33, fixes: [],
      ac: [['SVA140', 12, -18, 330, 210, 60, 50], ['SVA142', 20, -8, 330, 230, 70, 60]],
      ev: [[4, 'say', 'Trainee', 'SVA142, continue on heading 330, I will call your base turn.'], [30, 'set', 'SVA142', { hdg: 250 }], [30, 'say', 'Trainee', 'SVA142, turn left heading 250.']],
      note: 'The extended downwind adds about 4 NM to SVA142. No conflict.' },
    { range: 30, speed: 4, end: 44, rwy: RWY33, fixes: [],
      ac: [['SVA402', 10, -16, 330, 200, 50, 30], ['SVA405', 20, -22, 315, 230, 80, 60]],
      ev: [[4, 'say', 'Tower', 'Approach, Tower. Runway change to 15L in 10 minutes.'], [10, 'say', 'Trainee', 'Copied.'], [22, 'show', 'Both arrivals still set up for runway 33R. Nothing passed to the pilots.']],
      note: 'Runway change in 10 minutes; no action taken.' },
    { range: 40, speed: 1, end: 12, fixes: [['KIRAN', 14, 16]],
      ac: [['SVA318', 24, 18, 225, 250, 150, 150], ['TRN228', -20, 22, 140, 250, 150, 150]],
      ev: [[1, 'say', 'SVA318 + TRN228', '(both together) "Approach, SVA318, request desc—" / "—TRN228, request direct KIR—" · BLOCKED'], [4, 'show', 'Trainee silent… 2 s'], [6, 'show', 'Trainee silent… 4 s'], [8, 'show', 'Trainee silent… 6 s']],
      note: 'Two aircraft called together and the trainee is silent.' },
    { range: 3.2, speed: 2, end: 42, tower: true, fixes: [],
      ac: [['SVA771', -0.9, -0.2, 90, 40, 0, 0, 'B777 heavy', 0, 'gnd'], ['SVA214', -1.3, -0.55, 0, 0, 0, 0, 'A320', 0, 'gnd']],
      ev: [[0, 'say', 'Trainee', 'SVA771, runway 09, cleared for take-off.'], [1, 'set', 'SVA771', { acc: 4 }], [14, 'show', 'SVA771 airborne'], [16, 'set', 'SVA214', { x: -1.3, y: -0.2, hdg: 90 }],
           [30, 'say', 'Trainee', 'SVA214, runway 09, cleared for take-off.'], [32, 'say', 'SVA214', 'Cleared for take-off, SVA214, rolling.']],
      note: 'SVA214 cleared 30 seconds behind a heavy.' },
    { range: 30, speed: 3, end: 30, rwy: RWY33, fixes: [],
      ac: [['SVA315', 8, 14, 200, 230, 100, 100], ['TRN226', 2, 22, 180, 210, 90, 90]],
      ev: [[0, 'show', 'After your takeover: SVA315 at 10000 ft, TRN226 at 9000 ft. Conflict resolved.'], [10, 'say', 'Trainee', 'Can I have it back?']],
      note: 'The trainee asks to take the position back.' },
  ];

  const css = getComputedStyle(document.documentElement);
  function Player(box, idx, onEnd) {
    const c = CLIPS[idx];
    box.innerHTML = `<div class="rclip"><canvas aria-label="Radar replay for situation ${idx + 1}"></canvas><div class="rclk">00:00</div></div><ol class="rlog" aria-live="polite"></ol><div class="row" style="margin-top:8px"><button class="btn alt" type="button" data-r="replay">Replay</button><button class="btn alt" type="button" data-r="skip">Skip to the decision</button></div>`;
    const cv = box.querySelector('canvas'), log = box.querySelector('.rlog'), clk = box.querySelector('.rclk');
    let ac, t, last, raf, done, evi;
    function reset() {
      ac = c.ac.map(a => ({ cs: a[0], x: a[1], y: a[2], hdg: a[3], gs: a[4], alt: a[5], clr: a[6], tag: a[7] || '', rate: a[8] ? Math.abs(a[8]) : 1500, gnd: a[9] === 'gnd', acc: 0, hist: [] }));
      t = 0; last = null; done = false; evi = 0; log.innerHTML = '';
    }
    function step(dt) {
      for (const a of ac) {
        if (a.acc) { a.gs = Math.min(a.gs + a.acc * dt, 170); if (a.gs > 150 && a.gnd) { a.gnd = false; a.clr = 30; a.rate = 2500 } }
        const r = a.hdg * Math.PI / 180, d = a.gs / 3600 * dt;
        a.x += Math.sin(r) * d; a.y += Math.cos(r) * d;
        if (!a.gnd && a.alt !== a.clr) { const s = a.rate / 100 / 60 * dt; a.alt = a.alt < a.clr ? Math.min(a.clr, a.alt + s) : Math.max(a.clr, a.alt - s) }
      }
      while (evi < c.ev.length && c.ev[evi][0] <= t) {
        const e = c.ev[evi++];
        if (e[1] === 'set') { const a = ac.find(z => z.cs === e[2]); Object.assign(a, e[3]) }
        else if (e[1] === 'say') addLog(e[2], e[3]);
        else if (e[1] === 'show') addLog('', e[2], true);
      }
    }
    function addLog(who, txt, info) { const li = document.createElement('li'); if (info) li.className = 'info'; li.innerHTML = (who ? `<b>${who}</b> ` : '') + txt.replace(/[<>&]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[ch])); log.appendChild(li) }
    function draw() {
      const W = cv.clientWidth, H = cv.clientHeight, dpr = window.devicePixelRatio || 1;
      if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#0f1b2b'; g.fillRect(0, 0, W, H);
      const sc = Math.min(W, H) / 2 / c.range, cx = W / 2, cy = H / 2;
      const P = (x, y) => [cx + x * sc, cy - y * sc];
      g.strokeStyle = 'rgba(140,170,210,.18)'; g.lineWidth = 1;
      const ring = c.range > 10 ? 10 : 1;
      for (let rr = ring; rr <= c.range * 1.5; rr += ring) { g.beginPath(); g.arc(cx, cy, rr * sc, 0, 7); g.stroke() }
      if (c.tower) {
        g.fillStyle = '#3a4a5c'; const [a1, b1] = P(-1.4, -0.2), [a2] = P(1.4, -0.2); g.fillRect(a1, b1 - 6, a2 - a1, 12);
        g.fillStyle = '#9fb3c8'; g.font = '12px Inter,sans-serif'; g.fillText('RWY 09', a2 - 46, b1 + 22);
        g.strokeStyle = '#3a4a5c'; g.lineWidth = 6; g.beginPath(); g.moveTo(...P(-1.3, -0.55)); g.lineTo(...P(-1.3, -0.2)); g.stroke();
        g.fillText('Holding point A', ...P(-1.25, -0.7));
      }
      if (c.rwy) { const r = c.rwy; g.strokeStyle = '#cfd8e3'; g.lineWidth = 3; g.beginPath(); g.moveTo(...P(r.x1, r.y1)); g.lineTo(...P(r.x2, r.y2)); g.stroke() }
      if (c.boundary) { g.strokeStyle = 'rgba(255,170,90,.7)'; g.setLineDash([6, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P(...c.boundary[0])); g.lineTo(...P(...c.boundary[1])); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,170,90,.9)'; g.font = '12px Inter,sans-serif'; g.fillText('Sector boundary', P(...c.boundary[0])[0] + 6, 18) }
      g.fillStyle = '#7f95ad'; g.font = '11px Inter,sans-serif';
      for (const f of c.fixes || []) { const [x, y] = P(f[1], f[2]); g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y + 4); g.lineTo(x - 5, y + 4); g.closePath(); g.stroke(); g.fillText(f[0], x + 7, y + 4) }
      for (const a of ac) {
        const [x, y] = P(a.x, a.y);
        g.fillStyle = 'rgba(232,241,245,.35)'; for (const h of a.hist) { const [hx, hy] = P(h[0], h[1]); g.fillRect(hx - 1.5, hy - 1.5, 3, 3) }
        g.fillStyle = '#e8f1f5'; g.fillRect(x - 4, y - 4, 8, 8);
        g.strokeStyle = '#e8f1f5'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 4, y - 4); g.lineTo(x + 16, y - 16); g.stroke();
        g.font = '600 12px "IBM Plex Mono",Consolas,monospace'; g.fillStyle = '#ffffff'; g.fillText(a.cs, x + 18, y - 22);
        g.font = '12px "IBM Plex Mono",Consolas,monospace'; g.fillStyle = '#a9e3f0';
        const lvl = a.gnd ? 'GND' : String(Math.round(a.alt)).padStart(3, '0'), arrow = a.gnd || Math.round(a.alt) === Math.round(a.clr) ? ' ' : (a.alt < a.clr ? '↑' : '↓');
        g.fillText(`${lvl}${arrow}${a.gnd ? '' : String(Math.round(a.clr)).padStart(3, '0')} ${Math.round(a.gs)}`, x + 18, y - 8);
        if (a.tag) { g.fillStyle = '#ffb27a'; g.fillText(a.tag, x + 18, y + 6) }
      }
      const mm = Math.floor(t / 60), ss = Math.floor(t % 60); clk.textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    }
    let histT = 0;
    function frame(ts) {
      if (last == null) last = ts;
      const dt = Math.min(0.1, (ts - last) / 1000) * c.speed; last = ts;
      t += dt; histT += dt; if (histT > 4) { histT = 0; for (const a of ac) { a.hist.push([a.x, a.y]); if (a.hist.length > 5) a.hist.shift() } }
      step(dt); draw();
      if (t >= c.end) return finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() { if (done) return; done = true; cancelAnimationFrame(raf); draw(); addLog('', '▶ Replay stopped. ' + c.note, true); onEnd && onEnd() }
    function play() { cancelAnimationFrame(raf); reset(); step(0); draw(); raf = requestAnimationFrame(frame) }
    box.querySelector('[data-r=replay]').onclick = () => { if (!done) return; play() };
    box.querySelector('[data-r=skip]').onclick = () => { while (t < c.end) { step(0.5); t += 0.5 } finish() };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    play(); if (reduce) box.querySelector('[data-r=skip]').click();
    return { stop() { cancelAnimationFrame(raf) } };
  }
  window.RadarClips = { count: CLIPS.length, play: (box, i, onEnd) => Player(box, i, onEnd) };
})();
