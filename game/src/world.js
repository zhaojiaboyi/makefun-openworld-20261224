// Emberfall Vale: the world data — terrain zones, landmarks, roads, quests.
export const WORLD = { w: 3600, h: 2600 };
export const LANDMARKS = [
  { id:'village', name:'Emberfall Village', x:900, y:1500, icon:'🏠', color:'#e8b04b' },
  { id:'lighthouse', name:'Lighthouse Point', x:420, y:2280, icon:'🗼', color:'#f4f1de' },
  { id:'windmill', name:'Windmill Hill', x:1650, y:1050, icon:'🌾', color:'#e9c46a' },
  { id:'castle', name:'Castle Ruin', x:2750, y:620, icon:'🏰', color:'#b8b8d1' },
  { id:'harbor', name:'Harbor of Gulls', x:1500, y:2350, icon:'⚓', color:'#7fd1e8' },
  { id:'cave', name:'Crystal Cave', x:3150, y:1500, icon:'💎', color:'#c39bd3' },
  { id:'observatory', name:'Star Observatory', x:2350, y:350, icon:'🔭', color:'#a8dadc' },
  { id:'dragon', name:'Dragon Statue', x:2050, y:1850, icon:'🐉', color:'#e76f51' },
  { id:'falls', name:'Mist Falls', x:650, y:520, icon:'🌊', color:'#90e0ef' },
  { id:'market', name:'Sun Market', x:2500, y:2150, icon:'⛺', color:'#f4a261' },
];
export const ROAD = ['lighthouse','village','windmill','dragon','market','harbor']
  .map(id => LANDMARKS.find(l => l.id === id));
export const ROAD2 = ['village','falls','observatory','castle','cave','market']
  .map(id => LANDMARKS.find(l => l.id === id));
export const QUESTS = [
  { from:'village', to:'windmill', text:'Deliver the miller’s parcel to Windmill Hill', reward:40 },
  { from:'windmill', to:'lighthouse', text:'Carry lamp oil to Lighthouse Point', reward:55 },
  { from:'lighthouse', to:'harbor', text:'Take the tide chart to the Harbor of Gulls', reward:60 },
  { from:'harbor', to:'dragon', text:'Bring a brass key to the Dragon Statue', reward:75 },
  { from:'dragon', to:'castle', text:'Deliver the sealed letter to Castle Ruin', reward:90 },
  { from:'castle', to:'cave', text:'Carry the crystal lens into Crystal Cave', reward:120 },
  { from:'cave', to:'market', text:'Sell the star gem at Sun Market', reward:150 },
  { from:'market', to:'observatory', text:'Final route: the comet map to the Observatory', reward:200 },
];
function seeded(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export function buildScenery(){
  const rnd = seeded(20261224), trees = [], rocks = [], houses = [], shards = [], flowers = [];
  for (let i = 0; i < 520; i++){
    const x = 80 + rnd() * (WORLD.w - 160), y = 80 + rnd() * (WORLD.h - 160);
    if (y > 2380 || (x > 2600 && y > 1900)) continue; // keep coast and desert clear
    trees.push({ x, y, r: 16 + rnd() * 20, pine: y < 800 || rnd() < .4, hue: rnd() });
  }
  for (let i = 0; i < 130; i++) rocks.push({ x: 60 + rnd() * (WORLD.w - 120), y: 60 + rnd() * (WORLD.h - 200), r: 10 + rnd() * 26 });
  for (let i = 0; i < 26; i++){ const a = rnd() * 6.28, d = 90 + rnd() * 260;
    houses.push({ x: 900 + Math.cos(a) * d, y: 1500 + Math.sin(a) * d * .7, w: 54 + rnd() * 30, roof: ['#b5523c','#8d5a2b','#5b7f95'][i % 3] }); }
  for (let i = 0; i < 24; i++) shards.push({ x: 150 + rnd() * (WORLD.w - 300), y: 150 + rnd() * (WORLD.h - 420), taken:false, bob:rnd()*6.28 });
  for (let i = 0; i < 700; i++) flowers.push({ x: rnd() * WORLD.w, y: rnd() * (WORLD.h - 220), c: ['#ffd54f','#ff8fa3','#ffffff','#c39bd3'][i % 4] });
  return { trees, rocks, houses, shards, flowers };
}
export const NPCS = [
  { name:'Mira the baker', x:980, y:1430, line:'Fresh rolls! The windmill road is safe today.', color:'#e76f51' },
  { name:'Old Tam', x:840, y:1580, line:'Cart’s faster on the gold road, courier.', color:'#457b9d' },
  { name:'Sailor June', x:1560, y:2290, line:'Gulls stole my hat again. Worth it for this view.', color:'#2a9d8f' },
  { name:'Warden Ash', x:2690, y:700, line:'Slimes nest by the ruin. Swing with Space.', color:'#6d6875' },
];
export function terrainAt(x, y){
  if (y > 2420) return 'sea';
  if (y > 2320) return 'sand';
  if (x > 2700 && y > 1850) return 'desert';
  if (y < 430 && x > 1500) return 'snow';
  if (x < 1100 && y < 900) return 'forest';
  return 'grass';
}
