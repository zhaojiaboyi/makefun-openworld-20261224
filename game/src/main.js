// Emberfall Vale main loop: movement on foot and by cart, quests, combat, camera.
import { WORLD, LANDMARKS, QUESTS, NPCS, buildScenery, terrainAt } from './world.js';
import { drawWorld, drawHUD } from './render.js';
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search), shot = params.get('shot');
const scenery = buildScenery();
const state = {
  scenery, time: 0, coins: 25, shards: 0, questIndex: 0, message: '', messageUntil: 0,
  bigMap: shot === 'map',
  player: { x: 900, y: 1560, hp: 100, face: 0, walk: 0, riding: false, swing: 0 },
  cart: { x: 1010, y: 1600, angle: -.4 },
  npcs: NPCS.map(n => ({ ...n })),
  slimes: [{x:2620,y:760},{x:2820,y:540},{x:3050,y:1380},{x:1900,y:1250},{x:700,y:900}],
};
Object.defineProperty(state, 'quest', { get: () => QUESTS[state.questIndex] || null });
if (shot === 'cart'){ state.player.x = 620; state.player.y = 2150; state.player.riding = true;
  state.cart.x = 620; state.cart.y = 2150; state.cart.angle = 2.6; state.questIndex = 1; state.coins = 65; }
if (shot === 'quest'){ state.player.x = 1080; state.player.y = 1460; state.message = 'Mira the baker: “Fresh rolls! The windmill road is safe today.”'; state.messageUntil = 1e9; }
if (shot === 'map'){ state.player.x = 1650; state.player.y = 1300; state.questIndex = 3; state.coins = 240; state.shards = 9; }
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'm') state.bigMap = !state.bigMap;
  if (e.key.toLowerCase() === 'e') toggleCart();
  if (e.key === ' ') swing();
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault(); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
let zoom = shot === 'map' ? .42 : .78;
addEventListener('wheel', e => zoom = Math.max(.35, Math.min(1.4, zoom - Math.sign(e.deltaY) * .07)));
canvas.addEventListener('click', swing);
function toggleCart(){
  const p = state.player, c = state.cart;
  if (p.riding){ p.riding = false; p.x = c.x + 50; p.y = c.y + 30; say('You hop off the cart.'); }
  else if (Math.hypot(p.x - c.x, p.y - c.y) < 110){ p.riding = true; say('Riding the courier cart — fast on the gold road!'); }
  else say('The cart is too far. Walk to it and press E.');
}
function swing(){ if (state.player.swing <= 0) state.player.swing = .28; }
function say(text){ state.message = text; state.messageUntil = state.time + 4; }
function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();
let last = performance.now();
function frame(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now; state.time += dt;
  update(dt);
  const view = { w: canvas.width, h: canvas.height };
  const cam = { zoom, x: state.player.x - view.w / zoom / 2, y: state.player.y - view.h / zoom / 2 };
  cam.x = Math.max(-80, Math.min(WORLD.w - view.w / zoom + 80, cam.x));
  cam.y = Math.max(-80, Math.min(WORLD.h - view.h / zoom + 80, cam.y));
  drawWorld(ctx, cam, view, state);
  drawHUD(ctx, view, state);
  requestAnimationFrame(frame);
}
function update(dt){
  const p = state.player;
  let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  let dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
  const terrain = terrainAt(p.x, p.y);
  let speed = p.riding ? 430 : (keys.shift ? 330 : 215);
  if (terrain === 'sea' && !p.riding) speed = 95;
  if (terrain === 'snow' || terrain === 'desert') speed *= .82;
  if (dx || dy){ p.face = Math.atan2(dy, dx); p.walk = Math.sin(state.time * 11) * 3;
    p.x = Math.max(40, Math.min(WORLD.w - 40, p.x + dx * speed * dt));
    p.y = Math.max(40, Math.min(WORLD.h - 40, p.y + dy * speed * dt));
    if (p.riding){ state.cart.x = p.x; state.cart.y = p.y; state.cart.angle = p.face; } }
  if (p.swing > 0){ p.swing -= dt;
    for (const s of state.slimes) if (Math.hypot(s.x - p.x, s.y - p.y) < 78){ s.x += 9000; state.coins += 8; say('Slime bonked! +8 coins.'); } }
  for (const s of state.slimes){ const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < 340 && d > 44){ s.x += (p.x - s.x) / d * 62 * dt; s.y += (p.y - s.y) / d * 62 * dt; }
    if (d <= 44 && !p.riding){ p.hp = Math.max(20, p.hp - 7 * dt); } }
  for (const sh of scenery.shards) if (!sh.taken && Math.hypot(sh.x - p.x, sh.y - p.y) < 46){
    sh.taken = true; state.shards++; state.coins += 15; say(`Ember shard ${state.shards}/24 collected! +15 coins.`); }
  for (const n of state.npcs) if (Math.hypot(n.x - p.x, n.y - p.y) < 80 && state.time > state.messageUntil)
    say(`${n.name}: “${n.line}”`);
  const q = state.quest;
  if (q){ const t = LANDMARKS.find(l => l.id === q.to);
    if (Math.hypot(t.x - p.x, t.y - p.y) < 95){ state.coins += q.reward; state.questIndex++;
      say(state.quest ? `Delivered to ${t.name}! +${q.reward} coins. Next: ${state.quest.text}`
                       : `Final delivery complete! +${q.reward} coins. The vale is yours.`); } }
  if (state.time > state.messageUntil && shot !== 'quest') state.message = '';
}
requestAnimationFrame(frame);
