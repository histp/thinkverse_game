const vm=require('vm'),fs=require('fs'),assert=require('assert');const store=new Map(),els=new Map();
const canvasCtx=new Proxy({drawImage(){},save(){},restore(){}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
const obj=()=>({style:{},dataset:{},hidden:false,open:false,children:[],classList:{add(){},remove(){},toggle(){}},listeners:{},addEventListener(k,fn){this.listeners[k]=fn},querySelector(){return obj()},focus(){},appendChild(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false},getContext(){return canvasCtx},innerHTML:'',textContent:'',isConnected:true});
let ctx={console,performance:{now:()=>0},setTimeout:fn=>{fn();return 1},clearTimeout(){},setInterval:()=>1,window:{addEventListener(){},scrollTo(){},matchMedia(){return {matches:false}}},document:{body:obj(),querySelector(s){if(!els.has(s))els.set(s,obj());return els.get(s)},querySelectorAll(){return []},addEventListener(){},createElement(){return obj()}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},Image:class{constructor(){this.complete=true;this.naturalWidth=24}addEventListener(){}},cancelAnimationFrame(){},requestAnimationFrame(){return 1}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('script.js','utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const generated=run(`(()=>{let cnt=0,changed=0;for(let w=0;w<7;w++)for(let stage=1;stage<=3;stage++)for(let l=1;l<=5;l++){let prev='';for(let round=1;round<=12;round++){let p=replayPuzzle({world:w,node:stage,region:regions[w].id},l,round),sig=JSON.stringify(p,(_k,v)=>v instanceof Set?[...v]:v);if(sig!==prev)changed++;prev=sig;let id=regions[w].id;
if(id==='detective'){if(!p.rows[p.answer])throw Error('detective');let fields=['color','item','place',...(p.rows[0].badge?['badge']:[])],answer=p.rows[p.answer];if(p.rows.some((r,i)=>i!==p.answer&&fields.every(k=>r[k]===answer[k])))throw Error('detective duplicate');}
if(id==='number'&&(sum(p.solution.map(i=>p.values[i]))!==p.target||(p.even!==null&&p.solution.filter(i=>p.values[i]%2===0).length!==p.even)))throw Error('number');
if(id==='cube'&&(p.opts.length<(l>=4?6:5)||p.opts.filter(x=>canonical(x)===canonical(p.base)).length!==1))throw Error('cube');
if(id==='robot'&&(!bfs(p.n,p.walls,p.start,p.goal)||p.path.length>p.limit||p.walls.has(p.start)||p.walls.has(p.goal)))throw Error('robot');
if(id==='invent'&&(pipeTrace(p).ok||!pipeTrace({...p,masks:p.solution}).ok))throw Error('pipe');
if(id==='island'&&(!p.solution.includes(p.required)||sum(p.solution.map(i=>p.items[i].weight))>p.cap||sum(p.solution.map(i=>p.items[i].energy))<p.target||!bfs(p.board.n,p.board.walls,p.board.start,p.board.goal)||p.keys.some(i=>p.board.walls.has(i))||p.gates.some(g=>p.board.walls.has(g.cell)||!/^[0-9]+$/.test(g.answer)||p.keys.includes(g.cell))))throw Error('island');
if(id==='island'){for(let g of p.gates){let v=g.clues.map(t=>(t.match(/[0-9]+/g)||[]).map(Number));let a;if(g.title==='숫자 석판'){let x=v[0],ds=x.slice(1).map((z,i)=>z-x[i]);let next=ds[1]===ds[0]*2&&ds[2]===ds[1]*2&&ds[3]===ds[2]*2?ds[3]*2:ds[3]+ds[1]-ds[0];a=String(x.at(-1)+next);}else if(g.title==='세 자리 암호 자물쇠'){let h=(v[0][0]-v[2][0])/4;a=''+h+(2*h)+(h+v[2][0]);}else{let x=v[0][0]-v[1][0],y=v[1][0]-x,z=v[2][0]-y;a=String(x*z+y);}if(a!==g.answer)throw Error('gate math');}}
if(id==='time'&&(p.ordered.length!==p.opts.length||p.opts.some(x=>!p.ordered.includes(x))))throw Error('time');cnt++;
}}return [cnt,changed]})()`);
console.log('Generated and validated',generated[0],'puzzles; distinct consecutive samples:',generated[1]);
assert.equal(generated[0],1260);assert(generated[1]>1250);
assert.equal(run('mapArt.length'),7);
for(let w=0;w<7;w++){
  assert(fs.statSync(`assets/city-map-${w}.webp`).size>10000);
  run(`mapState.world=${w};mapState.node=0;mapState.cleared[${w}]=3;makeBase()`);
  assert.equal(run('base.width'),960);assert.equal(run('base.height'),544);
  for(let n=1;n<=3;n++) {
    const dirs=run(`[direction(${n},${n-1}),direction(${n},${n+1})]`);
    assert.notEqual(dirs[0],dirs[1],`direction ambiguity ${w}-${n}`);
  }
  for(let n=0;n<4;n++) {
    run(`mapState.node=${n};screen="home";scene=document.querySelector("#worldCanvas");moveKey(direction(${n},${n+1}));tick(99999)`);
    assert.equal(run('mapState.node'),n+1);
  }
  for(let n=4;n>0;n--){
    run(`mapState.node=${n};screen="home";moveKey(direction(${n},${n-1}));tick(99999)`);
    assert.equal(run('mapState.node'),n-1);
  }
}
run('mapState.world=5;mapState.node=3;activeStage={world:5,node:3,region:"island"};start("island");current.chosen=[...current.p.solution];submit()');
assert(els.get('#app').innerHTML.includes('gate-marker'));assert(els.get('#app').innerHTML.includes('island-sprite'));
run(`{let p=current.p,b=p.board,pos=b.start;for(let d of b.path){pos=neighbor(pos,d,b.n);islandStep(pos);if(current.activeGate!==null)break;}}`);
assert.notEqual(run('current.activeGate'),null);
assert(els.get('#app').innerHTML.includes('gate-keypad'));
run('let priorWrong=current.wrong;current.gateInput="00000";gateKey("OK")');
assert.equal(run('current.wrong'),run('priorWrong+1'));assert.notEqual(run('current.activeGate'),null);
run('let g=current.p.gates.find(g=>g.cell===current.activeGate);for(let d of g.answer)gateKey(d);gateKey("OK")');
assert.equal(run('current.solvedGates.length'),1);assert.equal(run('current.activeGate'),null);
run('mapState.world=3;mapState.node=1;activeStage={world:3,node:1,region:"robot"};start("robot")');
assert(els.get('#app').innerHTML.includes('flag-mark'));assert(els.get('#app').innerHTML.includes('robot-barrier'));
run('mapState.world=4;mapState.node=1;activeStage={world:4,node:1,region:"invent"};start("invent")');
assert(els.get('#app').innerHTML.includes('pipe-port inlet'));assert(els.get('#app').innerHTML.includes('pipe-port outlet'));
console.log('PASS: player reaches logic gate, wrong code rejected, correct code unlocks gate, robot flag/barriers and pipe endpoints rendered.');
run('state=blank();save();current=null;');
run('mapState=freshMap();screen="home";motion=null;titleActive=true');
console.log('PASS: seven 960×544 map canvases, 56 directional forward/back movements, all image assets.');
assert.equal(els.get('.title-fireflies').children.length,19);
assert.equal(els.get('.title-leaves').children.length,8);
run('openSettings()');assert(els.get('#settingsDialog').open);assert(els.get('#returnTitle').hidden);els.get('#settingsClose').listeners.click();assert(!els.get('#settingsDialog').open);
els.get('#motionToggle').checked=false;els.get('#motionToggle').listeners.change();assert.equal(store.get('thinkverse.motion'),'off');assert.equal(run('effectiveMotion()'),false);
run('beginAdventure()');assert.equal(els.get('#console').hidden,false);assert(els.get('#app').innerHTML.includes('worldCanvas'));assert.equal(run('selectedCharacter().id'),'normal');
run('moveTo(1);tick(2)');assert.equal(run('mapState.node'),1);
for(let w=0;w<7;w++){for(let n=1;n<=3;n++){
  run(`mapState.world=${w};mapState.node=${n};activeStage={world:${w},node:${n},region:regions[${w}].id};start(regions[${w}].id)`);
  assert(els.get('#app').innerHTML.includes(w===5&&n>1?'assets/island-'+(n===2?'swamp':'shrine')+'.webp':'assets/scene-'+w+'.webp'));
  assert(els.get('#app').innerHTML.includes('mission-puzzle'));assert(els.get('#app').innerHTML.includes('elapsedTime'));
  run(`{let p=current.p,id=current.region.id;if(id==='detective'||id==='cube')choose(p.answer);else if(id==='robot'){current.queue=[...p.path];submit()}else if(id==='invent'){p.masks=[...p.solution];submit()}else if(id==='time'){current.chosen=p.ordered.map(x=>p.opts.indexOf(x));submit()}else if(id==='island'){current.chosen=[...p.solution];submit();if(current.islandPhase!=='route')throw Error('island preparation');let b=p.board,pos=b.start;for(let d of b.path){pos=neighbor(pos,d,b.n);islandStep(pos);if(current.activeGate!==null){let g=p.gates.find(x=>x.cell===current.activeGate);if(!g)throw Error('gate missing');for(let digit of g.answer)gateKey(digit);gateKey('OK');}}}else {current.chosen=[...p.solution];submit()}}`);
  assert(run('current.done'),`Failed ${w}-${n}`);assert(els.get('#app').innerHTML.includes('STAGE CLEAR!'));assert(els.get('#app').innerHTML.includes('완료 시간'));if(w===5)assert.equal(run('current.solvedGates.length'),run('current.p.gates.length'));assert.equal(run(`stageCount(${w},${n})`),1);
}}
assert.equal(run('state.xp'),420);assert.equal(run('availableCharacters().length'),5);
run('mapState.world=0;mapState.node=1;activeStage={world:0,node:1,region:"detective"};start("detective");choose(current.p.answer)');assert.equal(run('current.replayBadge.name'),'Bronze Explorer');
run('go("characters")');assert.equal((els.get('#app').innerHTML.match(/data-character=/g)||[]).length,12);
run('go("badges")');assert(els.get('#app').innerHTML.includes('반복 탐험 배지'));
run('go("report")');assert(els.get('#app').innerHTML.includes('성장 리포트'));
run('openSettings()');assert(!els.get('#returnTitle').hidden);els.get('#returnTitle').listeners.click();assert(els.get('#console').hidden);assert(!els.get('#titleScreen').hidden);assert.equal(run('state.xp'),440);
run('beginAdventure("characters")');assert.equal(run('screen'),'characters');
for(let i=0;i<7;i++)assert(fs.statSync(`assets/scene-${i}.webp`).size>1000);
assert(fs.statSync('assets/forest-observatory.webp').size>1000);
console.log('PASS: title+settings, animation switch, map movement, 21/21 missions, timer, XP, character unlocks, replay badge, collection and report, return title and assets.');
