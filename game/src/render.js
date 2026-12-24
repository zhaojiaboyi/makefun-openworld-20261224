// Rendering: terrain, roads, landmarks, characters, HUD, minimap and big map.
import { WORLD, LANDMARKS, ROAD, ROAD2, terrainAt } from './world.js';
const TERRAIN = { grass:'#5da85f', forest:'#3e7d4e', sand:'#e8d29a', sea:'#2e7fb8', desert:'#dfb26a', snow:'#eef4f8' };
export function drawWorld(ctx, cam, view, state){
  const { scenery, player, cart, npcs, slimes, quest, time } = state;
  ctx.fillStyle = '#2e7fb8'; ctx.fillRect(0, 0, view.w, view.h);
  const step = 120;
  for (let wx = Math.floor(cam.x / step) * step; wx < cam.x + view.w / cam.zoom + step; wx += step)
    for (let wy = Math.floor(cam.y / step) * step; wy < cam.y + view.h / cam.zoom + step; wy += step){
      ctx.fillStyle = TERRAIN[terrainAt(wx + 60, wy + 60)];
      ctx.fillRect((wx - cam.x) * cam.zoom, (wy - cam.y) * cam.zoom, step * cam.zoom + 1, step * cam.zoom + 1);
    }
  const X = x => (x - cam.x) * cam.zoom, Y = y => (y - cam.y) * cam.zoom, Z = cam.zoom;
  // river from Mist Falls to the sea
  ctx.strokeStyle = '#4aa8d8'; ctx.lineWidth = 46 * Z; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(X(650), Y(520)); ctx.bezierCurveTo(X(760), Y(1000), X(520), Y(1500), X(700), Y(2100)); ctx.lineTo(X(760), Y(2600)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6 * Z; ctx.stroke();
  // roads: the gold route the courier follows
  for (const road of [ROAD, ROAD2]){
    ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 30 * Z; ctx.beginPath();
    road.forEach((p, i) => i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))); ctx.stroke();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4 * Z; ctx.setLineDash([18 * Z, 14 * Z]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const f of scenery.flowers){ if (Math.abs(f.x - player.x) > 900) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), 3 * Z, 0, 7); ctx.fill(); }
  for (const h of scenery.houses){
    ctx.fillStyle = '#f2e3c6'; ctx.fillRect(X(h.x - h.w/2), Y(h.y - 24), h.w * Z, 48 * Z);
    ctx.fillStyle = h.roof; ctx.beginPath(); ctx.moveTo(X(h.x - h.w/2 - 8), Y(h.y - 24));
    ctx.lineTo(X(h.x), Y(h.y - 62)); ctx.lineTo(X(h.x + h.w/2 + 8), Y(h.y - 24)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(X(h.x - 8), Y(h.y + 2), 16 * Z, 22 * Z);
  }
  for (const r of scenery.rocks){ ctx.fillStyle = '#8d99ae'; ctx.beginPath();
    ctx.ellipse(X(r.x), Y(r.y), r.r * Z, r.r * .7 * Z, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#aebacd'; ctx.beginPath(); ctx.ellipse(X(r.x - r.r*.3), Y(r.y - r.r*.25), r.r*.45*Z, r.r*.3*Z, 0, 0, 7); ctx.fill(); }
  for (const s of scenery.shards){ if (s.taken) continue; const bob = Math.sin(time * 3 + s.bob) * 5;
    ctx.fillStyle = '#ffb703'; ctx.save(); ctx.translate(X(s.x), Y(s.y + bob)); ctx.rotate(.78);
    ctx.fillRect(-8 * Z, -8 * Z, 16 * Z, 16 * Z); ctx.restore();
    ctx.strokeStyle = 'rgba(255,183,3,.6)'; ctx.beginPath(); ctx.arc(X(s.x), Y(s.y + bob), 18 * Z, 0, 7); ctx.stroke(); }
  drawLandmarks(ctx, X, Y, Z, time);
  const sortedTrees = scenery.trees.filter(t => Math.abs(t.x - player.x) < 1100 && Math.abs(t.y - player.y) < 800)
    .sort((a, b) => a.y - b.y);
  for (const t of sortedTrees){
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(X(t.x + 8), Y(t.y + 10), t.r * Z, t.r * .35 * Z, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(X(t.x - 4), Y(t.y), 8 * Z, 18 * Z);
    ctx.fillStyle = t.pine ? '#1f5c3d' : (t.hue < .2 ? '#d98e4a' : '#2e7d4f');
    if (t.pine){ for (let i = 0; i < 3; i++){ ctx.beginPath();
      ctx.moveTo(X(t.x - t.r + i * 6), Y(t.y - i * 22)); ctx.lineTo(X(t.x), Y(t.y - 58 - i * 20));
      ctx.lineTo(X(t.x + t.r - i * 6), Y(t.y - i * 22)); ctx.closePath(); ctx.fill(); } }
    else { ctx.beginPath(); ctx.arc(X(t.x), Y(t.y - 26), t.r * Z, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(X(t.x - t.r*.35), Y(t.y - 26 - t.r*.35), t.r*.45*Z, 0, 7); ctx.fill(); }
  }
  drawCart(ctx, X, Y, Z, cart);
  for (const n of npcs) drawPerson(ctx, X(n.x), Y(n.y), Z, n.color, n.name, Math.sin(time * 2 + n.x) * 2);
  for (const s of slimes){ ctx.fillStyle = '#7bc96f'; ctx.beginPath();
    ctx.ellipse(X(s.x), Y(s.y), 20 * Z, 15 * Z, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#123'; ctx.beginPath(); ctx.arc(X(s.x - 6), Y(s.y - 4), 3 * Z, 0, 7); ctx.arc(X(s.x + 6), Y(s.y - 4), 3 * Z, 0, 7); ctx.fill(); }
  if (!player.riding) drawPerson(ctx, X(player.x), Y(player.y), Z * 1.15, '#c62828', 'You · Courier', player.walk);
  if (player.swing > 0){ ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5 * Z; ctx.beginPath();
    ctx.arc(X(player.x), Y(player.y - 10), 52 * Z, player.face - 1, player.face + 1); ctx.stroke(); }
  // quest marker beacon
  if (quest){ const t = LANDMARKS.find(l => l.id === quest.to);
    ctx.fillStyle = '#ffd54f'; ctx.font = `bold ${34 * Z}px Georgia`; ctx.textAlign = 'center';
    ctx.fillText('▼', X(t.x), Y(t.y - 110 + Math.sin(time * 4) * 8));
    ctx.strokeStyle = 'rgba(255,213,79,.8)'; ctx.lineWidth = 4 * Z; ctx.beginPath();
    ctx.arc(X(t.x), Y(t.y), (54 + Math.sin(time * 4) * 8) * Z, 0, 7); ctx.stroke(); }
}
function drawLandmarks(ctx, X, Y, Z, time){
  for (const l of LANDMARKS){
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(X(l.x + 10), Y(l.y + 16), 58 * Z, 18 * Z, 0, 0, 7); ctx.fill();
    if (l.id === 'lighthouse'){ for (let i = 0; i < 5; i++){ ctx.fillStyle = i % 2 ? '#e63946' : '#fff';
        ctx.fillRect(X(l.x - 22 + i * 2), Y(l.y - i * 34), (44 - i * 4) * Z, 34 * Z); }
      ctx.fillStyle = 'rgba(255,240,150,.45)'; ctx.beginPath(); ctx.moveTo(X(l.x), Y(l.y - 175));
      ctx.lineTo(X(l.x + 320), Y(l.y - 120 + Math.sin(time) * 40)); ctx.lineTo(X(l.x + 320), Y(l.y - 230 + Math.sin(time) * 40)); ctx.closePath(); ctx.fill(); }
    else if (l.id === 'castle'){ ctx.fillStyle = '#9aa5b1'; ctx.fillRect(X(l.x - 70), Y(l.y - 110), 140 * Z, 110 * Z);
      for (const dx of [-70, 38]){ ctx.fillRect(X(l.x + dx), Y(l.y - 170), 34 * Z, 170 * Z);
        ctx.fillStyle = '#5b7f95'; ctx.beginPath(); ctx.moveTo(X(l.x + dx - 6), Y(l.y - 170));
        ctx.lineTo(X(l.x + dx + 17), Y(l.y - 215)); ctx.lineTo(X(l.x + dx + 40), Y(l.y - 170)); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9aa5b1'; }
      ctx.fillStyle = '#33404f'; ctx.fillRect(X(l.x - 18), Y(l.y - 56), 36 * Z, 56 * Z); }
    else if (l.id === 'windmill'){ ctx.fillStyle = '#f2e3c6'; ctx.beginPath();
      ctx.moveTo(X(l.x - 34), Y(l.y)); ctx.lineTo(X(l.x - 18), Y(l.y - 130)); ctx.lineTo(X(l.x + 18), Y(l.y - 130));
      ctx.lineTo(X(l.x + 34), Y(l.y)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 10 * Z;
      for (let i = 0; i < 4; i++){ const a = time * .7 + i * Math.PI / 2; ctx.beginPath();
        ctx.moveTo(X(l.x), Y(l.y - 130)); ctx.lineTo(X(l.x + Math.cos(a) * 86), Y(l.y - 130 + Math.sin(a) * 86)); ctx.stroke(); } }
    else if (l.id === 'dragon'){ ctx.font = `${120 * Z}px serif`; ctx.textAlign = 'center'; ctx.fillText('🐉', X(l.x), Y(l.y)); }
    else if (l.id === 'cave'){ ctx.fillStyle = '#5d4a68'; ctx.beginPath();
      ctx.moveTo(X(l.x - 90), Y(l.y + 10)); ctx.lineTo(X(l.x), Y(l.y - 150)); ctx.lineTo(X(l.x + 90), Y(l.y + 10)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d1428'; ctx.beginPath(); ctx.ellipse(X(l.x), Y(l.y - 18), 34 * Z, 46 * Z, 0, 0, 7); ctx.fill();
      ctx.font = `${44 * Z}px serif`; ctx.textAlign = 'center'; ctx.fillText('💎', X(l.x + 60), Y(l.y - 60)); }
    else { ctx.font = `${76 * Z}px serif`; ctx.textAlign = 'center'; ctx.fillText(l.icon, X(l.x), Y(l.y)); }
    ctx.font = `bold ${19 * Z}px Georgia`; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,32,24,.75)'; const w = ctx.measureText(l.name).width + 18 * Z;
    ctx.fillRect(X(l.x) - w / 2, Y(l.y + 22), w, 27 * Z);
    ctx.fillStyle = '#fff8e1'; ctx.fillText(l.name, X(l.x), Y(l.y + 42));
  }
}
function drawPerson(ctx, x, y, Z, color, name, bob){
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 22 * Z, 16 * Z, 6 * Z, 0, 0, 7); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(x - 11 * Z, y - 16 * Z + bob * Z * .3, 22 * Z, 34 * Z);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 28 * Z + bob * Z * .3, 12 * Z, 0, 7); ctx.fill();
  ctx.fillStyle = '#5b3a1e'; ctx.beginPath(); ctx.arc(x, y - 34 * Z + bob * Z * .3, 12 * Z, Math.PI, 7); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ctx.fillRect(x + 10 * Z, y - 8 * Z, 14 * Z, 11 * Z); // parcel
  ctx.font = `bold ${14 * Z}px Georgia`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3; ctx.strokeText(name, x, y - 48 * Z); ctx.fillText(name, x, y - 48 * Z);
}
function drawCart(ctx, X, Y, Z, cart){
  ctx.save(); ctx.translate(X(cart.x), Y(cart.y)); ctx.rotate(cart.angle);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 18 * Z, 62 * Z, 14 * Z, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(-46 * Z, -24 * Z, 74 * Z, 48 * Z);
  ctx.fillStyle = '#e8b04b'; ctx.fillRect(-40 * Z, -18 * Z, 62 * Z, 36 * Z);
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(-8 * Z, 0, 20 * Z, Math.PI * .5, Math.PI * 1.5); ctx.fill();
  for (const [dx, dy] of [[-34,-28],[-34,28],[16,-28],[16,28]]){ ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.arc(dx * Z, dy * Z, 11 * Z, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.ellipse(52 * Z, 0, 26 * Z, 14 * Z, 0, 0, 7); ctx.fill(); // horse
  ctx.beginPath(); ctx.ellipse(76 * Z, -6 * Z, 13 * Z, 9 * Z, -.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5 * Z;
  for (const dy of [-9, 9]){ ctx.beginPath(); ctx.moveTo(42 * Z, dy * Z); ctx.lineTo(38 * Z, dy * 1.7 * Z); ctx.stroke(); }
  ctx.restore();
  ctx.font = `bold ${15 * Z}px Georgia`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3;
  ctx.strokeText('Courier Cart · E to ride', X(cart.x), Y(cart.y - 52)); ctx.fillText('Courier Cart · E to ride', X(cart.x), Y(cart.y - 52));
}
export function drawHUD(ctx, view, state){
  const { player, quest, coins, shards, message, bigMap, time } = state;
  ctx.fillStyle = 'rgba(16,32,24,.82)'; ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2;
  roundRect(ctx, 14, 14, 430, 96, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('🗺 Emberfall Vale — Open World', 28, 46);
  ctx.fillStyle = '#fff8e1'; ctx.font = '17px Georgia';
  ctx.fillText(quest ? `Quest: ${quest.text}` : 'All routes complete — free roam the vale!', 28, 74);
  ctx.fillText(`🪙 ${coins}   ◆ shards ${shards}/24   ❤ ${Math.ceil(player.hp)}   ${player.riding ? '🐴 riding cart' : '🚶 on foot'}`, 28, 98);
  if (quest){ const t = LANDMARKS.find(l => l.id === quest.to);
    const d = Math.round(Math.hypot(t.x - player.x, t.y - player.y));
    const ang = Math.atan2(t.y - player.y, t.x - player.x);
    ctx.save(); ctx.translate(view.w / 2, 52); ctx.rotate(ang);
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -13); ctx.lineTo(-6, 0); ctx.lineTo(-14, 13); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(`${t.name} · ${d}m`, view.w / 2, 92); }
  if (message){ ctx.fillStyle = 'rgba(16,32,24,.88)'; roundRect(ctx, view.w/2 - 330, view.h - 118, 660, 52, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e1'; ctx.font = '19px Georgia'; ctx.textAlign = 'center'; ctx.fillText(message, view.w / 2, view.h - 85); }
  drawMinimap(ctx, view, state, bigMap);
  // soft day tint
  ctx.fillStyle = `rgba(255,150,60,${0.05 + 0.04 * Math.sin(time * .05)})`; ctx.fillRect(0, 0, view.w, view.h);
}
function drawMinimap(ctx, view, state, big){
  const w = big ? Math.min(view.w * .78, 980) : 300, h = w * WORLD.h / WORLD.w;
  const x0 = big ? (view.w - w) / 2 : view.w - w - 16, y0 = big ? (view.h - h) / 2 : 16;
  ctx.fillStyle = 'rgba(16,32,24,.9)'; ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3;
  roundRect(ctx, x0 - 8, y0 - 8, w + 16, h + 16, 14); ctx.fill(); ctx.stroke();
  const mx = x => x0 + x / WORLD.w * w, my = y => y0 + y / WORLD.h * h;
  for (let gx = 0; gx < 24; gx++) for (let gy = 0; gy < 18; gy++){
    ctx.fillStyle = TERRAIN[terrainAt(gx / 24 * WORLD.w, gy / 18 * WORLD.h)];
    ctx.fillRect(mx(gx / 24 * WORLD.w), my(gy / 18 * WORLD.h), w / 24 + 1, h / 18 + 1); }
  for (const road of [ROAD, ROAD2]){ ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = big ? 4 : 2;
    ctx.setLineDash([7, 5]); ctx.beginPath();
    road.forEach((p, i) => i ? ctx.lineTo(mx(p.x), my(p.y)) : ctx.moveTo(mx(p.x), my(p.y))); ctx.stroke(); ctx.setLineDash([]); }
  for (const l of LANDMARKS){ ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(mx(l.x), my(l.y), big ? 7 : 4, 0, 7); ctx.fill();
    if (big){ ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left'; ctx.fillText(`${l.icon} ${l.name}`, mx(l.x) + 10, my(l.y) + 5); } }
  if (state.quest){ const t = LANDMARKS.find(l => l.id === state.quest.to);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.arc(mx(t.x), my(t.y), 12 + Math.sin(state.time * 4) * 3, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.arc(mx(state.player.x), my(state.player.y), big ? 9 : 6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff8e1'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(big ? '🗺 Map of Emberfall Vale — gold dashed route, red dot is you (M to close)' : '🗺 Vale map · M', x0 + 4, y0 + h + 2 > view.h ? y0 - 14 : y0 + 18);
}
function roundRect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
