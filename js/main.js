// Xəritələr: divar planı və rəngləri
const MAPS=[
  {rows:["####################","#........#.........#","#........#...##....#","#..##....#...##....#","#..##..............#","#........#.........#","####..####....###..#","#.........#...#....#","#..#......#........#","#..#..##......#....#","#.....##..#...###..#","###.......#........#","#....##...####..####","#....##............#","#.........##.......#","####################"],ground:"#c7a066",wall:"#b9774a",top:"#e0c9a0",sky:"#9cc4e4",fog:"#d9c3a0"},
  {rows:["####################","#..................#","#..####..##..####..#","#..####..##..####..#","#........##........#","#........##........#","#..................#","#..............##..#","#.##...######..##..#","#.##...######..##..#","#.##...........##..#","#.##...............#","#.....###..###.....#","#.....###..###.....#","#..................#","####################"],ground:"#7d848a",wall:"#3f7d86",top:"#d9a441",sky:"#7fa8c9",fog:"#9fb4c0"},
  {rows:["####################","#..................#","#..................#","#...####....####...#","#...#..........#...#","#...#..........#...#","#...#....##....#...#","#......#.##........#","#........##.#......#","#...#....##....#...#","#...#..........#...#","#...#..........#...#","#...####....####...#","#..................#","#..................#","####################"],ground:"#e8f0f5",wall:"#7b8794",top:"#ffffff",sky:"#b8cbe0",fog:"#dbe6f0"}
];
let MAP=MAPS[0].rows;
const SKINS=[{n:"Adi boz",c:"#8d939a",p:0,r:"#b0b8c4"},{n:"Meşə",c:"#4f8a4b",p:34,r:"#5e98d9"},{n:"Dəniz",c:"#2f8fc4",p:26,r:"#4b69ff"},{n:"Lava",c:"#d9482f",p:12,r:"#d32ce6"},{n:"Qızıl",c:"#ffcc33",p:3,r:"#ffd700"},{n:"Gecə",c:"#2a2f5c",p:15,r:"#8847ff"},{n:"Qan izi",c:"#9b1030",p:10,r:"#eb4b4b"}];
const cv=document.getElementById("c");
const el=id=>document.getElementById(id);
let save={money:300,own:[0],use:0};
try{const s=JSON.parse(localStorage.getItem("qum1"));if(s){save=s;}}catch(e){}
let me,bots,time,kills,running=false,last=0,flash=0,hurt=0,keys={},move=null,look=null;

// Pulu və silahları yadda saxlayır
function store(){
  try{localStorage.setItem("qum1",JSON.stringify(save));}catch(e){}
}
// Lobbidəki pul və silah siyahısını yeniləyir
function lobby(){
  el("money").textContent="Pul: "+save.money;
  el("case").disabled=save.money<300;
  el("case5").disabled=save.money<1500;
  el("inv").innerHTML="";
  for(const i of save.own){
    const b=document.createElement("button");
    b.className="silah";
    b.style.borderColor=SKINS[i].r;
    b.style.backgroundImage="url("+skinArt(i).toDataURL()+")";
    b.textContent=SKINS[i].n+(save.use===i?" ✓":"");
    b.onclick=()=>{save.use=i;store();lobby();};
    el("inv").appendChild(b);
  }
}
let spinning=false;
const art=[];
// Hər skin üçün naxışlı şəkil çəkir
function skinArt(i){
  if(art[i]){
    return art[i];
  }
  const c=document.createElement("canvas");
  c.width=c.height=128;
  const t=c.getContext("2d");
  t.fillStyle=SKINS[i].c;
  t.fillRect(0,0,128,128);
  const second=["","#27421f","#d8f3ff","#ffb02e","#9a6a00","#c58bff","#111111"][i];
  if(i===1||i===5){
    // Kamuflyaj ləkələri və ulduzlar
    for(let n=0;n<45;n++){
      t.fillStyle=n%2?second:"rgba(0,0,0,.35)";
      t.beginPath();
      t.ellipse((n*47)%128,(n*29)%128,i===1?14:2,i===1?7:2,n,0,7);
      t.fill();
    }
  }else if(i>0){
    // Dalğalı zolaqlar
    t.strokeStyle=second;
    t.lineWidth=i===4?4:11;
    for(let y=-10;y<150;y+=32){
      t.beginPath();
      t.moveTo(0,y);
      t.bezierCurveTo(40,y-30,80,y+30,128,y);
      t.stroke();
    }
  }
  art[i]=c;
  return c;
}
// Şansa görə bir skin nömrəsi seçir
function roll(){
  let r=Math.random()*100,i=1;
  while(i<SKINS.length-1&&r>=SKINS[i].p){
    r-=SKINS[i].p;
    i++;
  }
  return i;
}
// Bir və ya bir neçə qutu açır, sonda hamısının nəticəsini göstərir
function openCase(count){
  if(save.money<300*count||spinning){
    return;
  }
  spinning=true;
  save.money-=300*count;
  const got=[];
  for(let n=0;n<count;n++){
    const win=roll();
    const dup=save.own.includes(win);
    if(dup){
      save.money+=100;
    }else{
      save.own.push(win);
    }
    got.push(SKINS[win].n+(dup?" (təkrar +100)":" (yeni)"));
    var last=win;
  }
  store();
  lobby();
  el("drop").textContent="Açılır...";
  const reel=el("reel");
  reel.innerHTML="";
  for(let n=0;n<35;n++){
    const k=n===30?last:roll();
    const d=document.createElement("div");
    d.className="card";
    d.style.borderColor=SKINS[k].r;
    d.style.backgroundImage="url("+skinArt(k).toDataURL()+")";
    d.textContent=SKINS[k].n;
    reel.appendChild(d);
  }
  reel.style.transition="none";
  reel.style.transform="translateX(0)";
  reel.getBoundingClientRect();
  reel.style.transition="transform 4s cubic-bezier(.1,.8,.2,1)";
  reel.style.transform="translateX("+(-(30*90+42))+"px)";
  setTimeout(()=>{
    spinning=false;
    el("drop").textContent=got.join(", ");
  },4100);
}
// Verilən nöqtədə divar olub-olmadığını yoxlayır
function wall(x,y){
  return MAP[Math.floor(y)][Math.floor(x)]==="#";
}
// İki nöqtə arasında divar olmadığını yoxlayır
function sees(a,b){
  const d=Math.hypot(b.x-a.x,b.y-a.y);
  for(let t=0;t<d;t+=0.1){
    if(wall(a.x+(b.x-a.x)*t/d,a.y+(b.y-a.y)*t/d)){return false;}
  }
  return true;
}
// Oyunçunu və ya botu divara girmədən hərəkət etdirir
function step(o,dx,dy){
  if(!wall(o.x+dx+Math.sign(dx)*0.2,o.y)){o.x+=dx;}
  if(!wall(o.x,o.y+dy+Math.sign(dy)*0.2)){o.y+=dy;}
}
// Silahların siyahısı: qiymət, atəşlər arası vaxt, zərər və uzunluq
const GUNS=[{n:"Tapança",cat:"Tapançalar",p:0,wait:0.25,dmg:1.5,wide:1,range:99,mag:12,res:48,auto:false,zoom:1},{n:"Ağır tapança",cat:"Tapançalar",p:700,wait:0.5,dmg:3,wide:1,range:99,mag:7,res:35,auto:false,zoom:1},{n:"Qısa avtomat",cat:"Qısa avtomatlar",p:1200,wait:0.08,dmg:1,wide:1,range:99,mag:30,res:120,auto:true,zoom:1},{n:"Pompalı tüfəng",cat:"Ağır silahlar",p:1800,wait:0.8,dmg:3,wide:3,range:4,mag:6,res:24,auto:false,zoom:1},{n:"Avtomat",cat:"Avtomatlar",p:2700,wait:0.11,dmg:1.5,wide:1,range:99,mag:30,res:90,auto:true,zoom:1.6},{n:"Pulemyot",cat:"Ağır silahlar",p:4000,wait:0.07,dmg:1.5,wide:1.5,range:99,mag:100,res:200,auto:true,zoom:1},{n:"Snayper",cat:"Avtomatlar",p:4700,wait:1.2,dmg:3,wide:1,range:99,mag:5,res:20,auto:false,zoom:4}];
let ammo=12,reserve=48,reloading=0,scoped=false,firing=false,was=false;
let allies=[],cash=0,weapon=0,teamKills=0,sizeX=2,sizeY=3;

const NAMES=["Aslan","Qartal","Kölgə","Şimşək","Tufan","Pələng","Ildırım","Canavar"];
let corpses=[],marker=0;

// Öldürmə xəbərini sağ tərəfdə göstərir
function feed(killer,victim){
  const d=document.createElement("div");
  d.textContent=killer+" ➤ "+victim;
  if(killer===save.name){
    d.className="mine";
  }
  el("feed").appendChild(d);
  setTimeout(()=>{
    d.remove();
  },4000);
}
// Ölən botun yerində yıxılan bədən yaradır
function die(b,color){
  const m=botModel(color);
  m.position.set(b.x,0,b.y);
  m.lookAt(me.x,0,me.y);
  corpses.push({m:m,t:0,a:m.quaternion.clone()});
}
// Yıxılma animasiyasını oynadır və köhnə bədənləri silir
function fall(){
  const now=performance.now();
  for(const c of corpses){
    if(!c.start){
      c.start=now;
    }
    c.t=(now-c.start)/1000;
    c.m.quaternion.copy(c.a);
    c.m.rotateX(-Math.min(1,c.t*3)*Math.PI/2);
    if(c.t>2){
      scene.remove(c.m);
    }
  }
  corpses=corpses.filter(c=>c.t<=2);
}
// Botu boş yerdə yaradır: yoldaş sənin yanında, düşmən uzaqda
function spawn(ally){
  let x,y,d;
  do{
    x=1.5+Math.floor(Math.random()*(MAP[0].length-2));
    y=1.5+Math.floor(Math.random()*(MAP.length-2));
    d=Math.hypot(x-me.x,y-me.y);
  }while(wall(x,y)||(ally?d>4:d<7));
  return {name:NAMES[Math.floor(Math.random()*NAMES.length)]+(ally?" (bizim)":""),x:x,y:y,hp:3,wait:1.5,dir:Math.random()*7};
}
let wins=0,losses=0,round=1,freeze=0;

// Yeni raundu hazırlayır: hamı sağ olur
function newRound(){
  const alive=me&&me.hp>0;
  if(!alive){
    weapon=0;
  }
  me={x:1.5,y:1.5,a:0.7,hp:100,cool:0};
  allies=[];
  bots=[];
  for(let i=1;i<sizeX;i++){
    allies.push(spawn(true));
  }
  for(let i=0;i<sizeY;i++){
    bots.push(spawn(false));
  }
  corpses.forEach(c=>{
    scene.remove(c.m);
  });
  corpses=[];
  time=75;
  freeze=5;
  refill();
  firing=false;
}
// Seçilmiş komanda ölçüsü ilə yeni matçı başladır
function start(){
  loadMap(Number(el("map").value));
  sizeX=Number(el("sizeX").value);
  sizeY=Number(el("sizeY").value);
  me=null;
  kills=0;
  wins=0;
  losses=0;
  round=1;
  cash=800;
  weapon=0;
  marker=0;
  el("feed").innerHTML="";
  newRound();
  running=true;
  el("lobby").style.display="none";
  el("shop").style.display="none";
  document.body.classList.add("match");
}
// Raundu bitirir, matç içi pul verir
function endRound(won){
  if(won){
    wins++;
    cash+=2000;
  }else{
    losses++;
    cash+=1400;
  }
  if(wins>=5||losses>=5){
    end();
    return;
  }
  round++;
  newRound();
  el("shop").style.display="none";
}
// Matçı bitirir: hər kill üçün qutu pulu verilir
function end(){
  running=false;
  keys={};
  move=null;
  look=null;
  el("joy").style.display="none";
  el("shop").style.display="none";
  el("banner").textContent="";
  document.body.classList.remove("match");
  if(document.pointerLockElement){
    document.exitPointerLock();
  }
  const won=wins>=5;
  const prize=kills*100+(won?300:0);
  save.money+=prize;
  store();
  el("result").textContent=(won?"Qələbə! ":"Məğlubiyyət. ")+wins+" : "+losses+". Kill: "+kills+", qutu pulu: "+prize;
  el("drop").textContent="";
  el("lobby").style.display="";
  lobby();
}
// Silahı doldurulmuş vəziyyətə gətirir
function refill(){
  ammo=GUNS[weapon].mag;
  reserve=GUNS[weapon].res;
  reloading=0;
  scoped=false;
}
// Darağı dəyişməyə başlayır
function reload(){
  if(!running||reloading>0||reserve<=0||ammo>=GUNS[weapon].mag){
    return;
  }
  reloading=weapon===5?3.5:2;
  scoped=false;
}
// Durbinli silahda yaxınlaşdırmanı açıb bağlayır
function toggleScope(){
  if(running&&GUNS[weapon].zoom>1&&reloading<=0){
    scoped=!scoped;
  }
}
// CS üslubunda, bölmələrə ayrılmış silah panelini yeniləyir
function shop(){
  const box=el("shop");
  box.innerHTML="<h2>Silah mağazası $"+cash+"</h2>";
  const cols={};
  // Panelə bir sütun və ya düymə əlavə edir
  function item(cat,text,off,buy){
    if(!cols[cat]){
      cols[cat]=document.createElement("div");
      cols[cat].innerHTML="<b>"+cat+"</b>";
      box.appendChild(cols[cat]);
    }
    const b=document.createElement("button");
    b.textContent=text;
    b.disabled=off;
    b.onclick=()=>{
      buy();
      shop();
    };
    cols[cat].appendChild(b);
  }
  GUNS.forEach((w,i)=>{
    item(w.cat,w.n+" $"+w.p+(weapon===i?" ✓":""),weapon===i||cash<w.p,()=>{
      cash-=w.p;
      weapon=i;
      refill();
    });
  });
  item("Ləvazimat","Can doldur $600",cash<600||me.hp>=100,()=>{
    cash-=600;
    me.hp=100;
  });
  item("Ləvazimat","Güllə al $300",cash<300||reserve>=GUNS[weapon].res,()=>{
    cash-=300;
    reserve=GUNS[weapon].res;
  });
}
// Silah panelini açır və ya bağlayır
function toggleShop(){
  if(!running){
    return;
  }
  const open=el("shop").style.display!=="flex";
  el("shop").style.display=open?"flex":"none";
  if(open){
    shop();
    if(document.pointerLockElement){
      document.exitPointerLock();
    }
  }
}
// Atəş açır və nişandakı ən yaxın düşməni vurur
function shoot(){
  if(!running||me.cool>0||me.hp<=0||freeze>0||reloading>0){
    return;
  }
  if(ammo<=0){
    reload();
    return;
  }
  ammo--;
  const w=GUNS[weapon];
  me.cool=w.wait;
  flash=0.07;
  let best=-1,bd=99;
  bots.forEach((b,i)=>{
    const d=Math.hypot(b.x-me.x,b.y-me.y);
    let a=Math.atan2(b.y-me.y,b.x-me.x)-me.a;
    a=Math.atan2(Math.sin(a),Math.cos(a));
    if(Math.abs(a)<(0.2/d+0.02)*w.wide&&d<w.range&&d<bd&&sees(me,b)){
      best=i;
      bd=d;
    }
  });
  if(best>=0){
    bots[best].hp-=w.dmg;
    marker=0.15;
    if(bots[best].hp<=0){
      marker=0.5;
      feed(save.name,bots[best].name);
      die(bots[best],"#8c3030");
      kills++;
      cash+=500;
      bots.splice(best,1);
    }
  }
}
// Botun gördüyü ən yaxın rəqibi tapır
function nearest(b,list){
  let best=null,bd=99;
  for(const t of list){
    const d=Math.hypot(t.x-b.x,t.y-b.y);
    if(d<bd&&sees(b,t)){
      best=t;
      bd=d;
    }
  }
  return best;
}
// Divarlardan yan keçərək hədəfə gedən yolun ilk xanasını tapır
function nextCell(from,to){
  const start=[Math.floor(to.x),Math.floor(to.y)];
  const fx=Math.floor(from.x),fy=Math.floor(from.y);
  const seen=new Set([start.join()]);
  const queue=[start];
  for(let i=0;i<queue.length;i++){
    const [x,y]=queue[i];
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      if(nx===fx&&ny===fy){
        return {x:x+0.5,y:y+0.5};
      }
      if(!wall(nx,ny)&&!seen.has(nx+","+ny)){
        seen.add(nx+","+ny);
        queue.push([nx,ny]);
      }
    }
  }
  return to;
}
// Bot rəqibi görürsə atəş açır, görmürsə axtarıb tapır
function think(b,list,dt,speed,chance,hit){
  let target=null,visible=false,bd=999;
  for(const t of list){
    const s=sees(b,t);
    const d=Math.hypot(t.x-b.x,t.y-b.y)-(s?100:0);
    if(d<bd){
      bd=d;
      target=t;
      visible=s;
    }
  }
  if(!target){
    return;
  }
  if(!visible||Math.hypot(target.x-b.x,target.y-b.y)>3){
    const p=nextCell(b,target);
    const d=Math.hypot(p.x-b.x,p.y-b.y)||1;
    step(b,(p.x-b.x)/d*speed*dt,(p.y-b.y)/d*speed*dt);
  }
  if(visible){
    b.wait-=dt;
    if(b.wait<=0){
      b.wait=0.9;
      if(Math.random()<chance){
        hit(target);
      }
    }
  }else{
    b.wait=0.6;
  }
}
// Oyunçunun idarəsini hesablayır
function control(dt){
  let f=(keys.w?1:0)-(keys.s?1:0);
  let s=(keys.d?1:0)-(keys.a?1:0);
  if(move){
    f=Math.max(-1,Math.min(1,(move.sy-move.y)/50));
    s=Math.max(-1,Math.min(1,(move.x-move.sx)/50));
  }
  me.a+=((keys.arrowright?1:0)-(keys.arrowleft?1:0))*2.5*dt;
  if(freeze>0){
    return;
  }
  step(me,(Math.cos(me.a)*f-Math.sin(me.a)*s)*2.4*dt,(Math.sin(me.a)*f+Math.cos(me.a)*s)*2.4*dt);
  const hold=keys[" "]||firing;
  if(hold&&(GUNS[weapon].auto||!was)){
    shoot();
  }
  was=hold;
}
// Hər kadrda raundu irəli aparır
function update(dt){
  me.cool-=dt;
  if(reloading>0){
    reloading-=dt;
    if(reloading<=0){
      const n=Math.min(GUNS[weapon].mag-ammo,reserve);
      ammo+=n;
      reserve-=n;
    }
  }
  flash-=dt;
  hurt-=dt;
  marker-=dt;
  if(me.hp>0){
    control(dt);
  }
  if(freeze>0){
    freeze-=dt;
    if(freeze<=0){
      el("shop").style.display="none";
    }
    return;
  }
  time-=dt;
  for(const b of [...bots]){
    const targets=me.hp>0?[me,...allies]:[...allies];
    think(b,targets,dt,0.9,0.45,t=>{
      if(t===me){
        me.hp-=12;
        hurt=0.2;
        if(me.hp<=0){
          feed(b.name,save.name);
        }
        return;
      }
      t.hp--;
      if(t.hp<=0){
        feed(b.name,t.name);
        die(t,"#2f5f9e");
        allies.splice(allies.indexOf(t),1);
      }
    });
  }
  for(const a of allies){
    think(a,bots,dt,1.4,0.75,t=>{
      t.hp--;
      if(t.hp<=0){
        feed(a.name,t.name);
        die(t,"#8c3030");
        bots.splice(bots.indexOf(t),1);
      }
    });
  }
  const dead=me.hp<=0&&allies.length===0;
  if(bots.length===0){
    endRound(true);
  }else if(dead){
    endRound(false);
  }else if(time<=0){
    endRound(allies.length+(me.hp>0?1:0)>bots.length);
  }
}
// 3D səhnə, kamera və ekran kartı ilə çəkən hissə
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color("#9cc4e4");
scene.fog=new THREE.Fog("#d9c3a0",6,22);
const cam=new THREE.PerspectiveCamera(70,1,0.05,60);
cam.rotation.order="YXZ";
scene.add(cam);
scene.add(new THREE.HemisphereLight("#cfe6ff","#8a6a40",0.75));
const sun=new THREE.DirectionalLight("#ffe0b0",0.9);
sun.position.set(5,14,4);
sun.target.position.set(10,0,8);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-14;
sun.shadow.camera.right=14;
sun.shadow.camera.top=14;
sun.shadow.camera.bottom=-14;
scene.add(sun,sun.target);

// Kod ilə kərpic və ya qum şəkli (tekstura) yaradır
function texture(base,bricks){
  const c=document.createElement("canvas");
  c.width=c.height=256;
  const t=c.getContext("2d");
  t.fillStyle=base;
  t.fillRect(0,0,256,256);
  for(let i=0;i<4000;i++){
    t.fillStyle=Math.random()<0.5?"rgba(0,0,0,.12)":"rgba(255,255,255,.1)";
    t.fillRect(Math.random()*256,Math.random()*256,3,3);
  }
  if(bricks){
    t.fillStyle="rgba(60,35,20,.6)";
    for(let r=0;r<4;r++){
      t.fillRect(0,r*64,256,5);
      for(let k=0;k<2;k++){
        t.fillRect(k*128+(r%2)*64,r*64,5,64);
      }
    }
  }
  const tx=new THREE.CanvasTexture(c);
  tx.anisotropy=4;
  return tx;
}
// Verilən ölçüdə qutu yaradıb səhnəyə və ya modelə əlavə edir
function block(parent,w,h,d,mat,x,y,z){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);
  m.castShadow=true;
  m.receiveShadow=true;
  parent.add(m);
  return m;
}
// Rəngli material yaradır
function paint(c){
  return new THREE.MeshLambertMaterial({color:c});
}
const level=new THREE.Group();
scene.add(level);
// Seçilmiş xəritəni qurur: döşəmə, divarlar və göy
function loadMap(i){
  const t=MAPS[i];
  MAP=t.rows;
  while(level.children.length>0){
    level.remove(level.children[0]);
  }
  scene.background=new THREE.Color(t.sky);
  scene.fog=new THREE.Fog(t.fog,6,22);
  const ground=texture(t.ground,false);
  ground.wrapS=ground.wrapT=THREE.RepeatWrapping;
  ground.repeat.set(MAP[0].length,MAP.length);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(MAP[0].length,MAP.length),new THREE.MeshLambertMaterial({map:ground}));
  floor.rotation.x=-Math.PI/2;
  floor.position.set(MAP[0].length/2,0,MAP.length/2);
  floor.receiveShadow=true;
  level.add(floor);
  const brick=new THREE.MeshLambertMaterial({map:texture(t.wall,true)});
  const stone=paint(t.top);
  for(let y=0;y<MAP.length;y++){
    for(let x=0;x<MAP[y].length;x++){
      if(MAP[y][x]==="#"){
        block(level,1,1.2,1,brick,x+0.5,0.6,y+0.5);
        block(level,1.04,0.1,1.04,stone,x+0.5,1.25,y+0.5);
      }
    }
  }
}
loadMap(0);
el("map").onchange=()=>{
  loadMap(Number(el("map").value));
};
// Silindr (dəyirmi hissə) yaradır
function tube(parent,r1,r2,len,mat,x,y,z){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,12),mat);
  m.position.set(x,y,z);
  m.castShadow=true;
  parent.add(m);
  return m;
}
// Yan profil nöqtələrindən qalınlığı olan silah hissəsi düzəldir
function shape(parent,points,thick,mat){
  const s=new THREE.Shape();
  s.moveTo(points[0][0],points[0][1]);
  for(const p of points.slice(1)){
    s.lineTo(p[0],p[1]);
  }
  const geo=new THREE.ExtrudeGeometry(s,{depth:thick,bevelThickness:0.006,bevelSize:0.005,bevelSegments:2});
  geo.translate(0,0,-thick/2);
  geo.rotateY(Math.PI/2);
  const m=new THREE.Mesh(geo,mat);
  m.castShadow=true;
  parent.add(m);
  return m;
}
// Parlaq (metal görünüşlü) material yaradır
function shiny(c){
  return new THREE.MeshPhongMaterial({color:c,shininess:70,specular:"#777777"});
}
// Avtomat modeli: gövdə, qundaq, darağ, lülə və nişangah
function rifle(body){
  const o=new THREE.Group();
  const metal=shiny("#25282e"),wood=shiny("#6b4226");
  shape(o,[[-0.1,-0.025],[0.16,-0.025],[0.16,0.035],[-0.1,0.04]],0.045,body);
  shape(o,[[-0.1,0.03],[-0.27,0.015],[-0.28,-0.075],[-0.23,-0.08],[-0.1,-0.02]],0.032,wood);
  shape(o,[[0.16,-0.022],[0.3,-0.018],[0.3,0.025],[0.16,0.03]],0.042,wood);
  shape(o,[[0.04,-0.025],[0.095,-0.025],[0.14,-0.15],[0.085,-0.165]],0.028,metal);
  shape(o,[[-0.06,-0.025],[-0.02,-0.025],[-0.055,-0.12],[-0.095,-0.11]],0.03,metal);
  const barrel=tube(o,0.011,0.011,0.22,metal,0,0.008,-0.4);
  barrel.rotation.x=Math.PI/2;
  const top=tube(o,0.008,0.008,0.16,metal,0,0.03,-0.34);
  top.rotation.x=Math.PI/2;
  block(o,0.008,0.045,0.012,metal,0,0.035,-0.49);
  block(o,0.03,0.02,0.03,metal,0,0.05,0.02);
  return o;
}
// Düşmən əsgər modeli: ayaqlar, jilet, əllər, maska, dəbilqə və silah
function botModel(color){
  const o=new THREE.Group();
  const pants=paint("#4a4a3a"),boot=paint("#1c1c1c"),shirt=paint(color),vest=paint("#2b2f36"),skin=paint("#d9a679"),helmet=shiny("#3d4a2f");
  o.userData.legs=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group();
    leg.position.set(s*0.065,0.34,0);
    tube(leg,0.055,0.042,0.3,pants,0,-0.15,0);
    block(leg,0.09,0.06,0.14,boot,0,-0.31,0.02);
    o.add(leg);
    o.userData.legs.push(leg);
    const arm=tube(o,0.04,0.03,0.24,shirt,s*0.16,0.49,0.07);
    arm.rotation.set(-0.9,0,s*0.25);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(0.032,10,8),skin);
    hand.position.set(s*0.08,0.43,0.17);
    o.add(hand);
  }
  tube(o,0.13,0.095,0.28,shirt,0,0.48,0).scale.z=0.65;
  block(o,0.2,0.18,0.18,vest,0,0.49,0);
  for(const x of [-0.06,0,0.06]){
    block(o,0.045,0.06,0.03,boot,x,0.43,0.1);
  }
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.075,16,12),skin);
  head.position.set(0,0.69,0);
  o.add(head);
  tube(o,0.078,0.065,0.05,vest,0,0.655,0);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(0.09,16,8,0,Math.PI*2,0,Math.PI/2),helmet);
  cap.position.set(0,0.705,0);
  o.add(cap);
  block(o,0.11,0.025,0.02,boot,0,0.7,0.07);
  const weapon=rifle(vest);
  weapon.scale.setScalar(0.8);
  weapon.rotation.y=Math.PI;
  weapon.position.set(0.04,0.45,0.15);
  o.add(weapon);
  scene.add(o);
  return o;
}
const models=[0,1,2,3,4].map(()=>botModel("#8c3030"));
const friends=[0,1,2,3].map(()=>botModel("#2f5f9e"));
const gunPaint=shiny("#ffffff");
const gun=new THREE.Group();
const hands=shiny("#d9a679"),sleeve=paint("#35492f"),black=shiny("#25282e"),brown=shiny("#6b4226");
// Silah modelinə əli və qolu əlavə edir
function hand(o,x,y,z,left){
  block(o,0.055,0.055,0.07,hands,x,y,z);
  const arm=tube(o,0.032,0.05,0.28,sleeve,x+(left?-0.09:0.05),y-0.09,z+0.11);
  arm.rotation.set(-1,0,left?-0.6:0.35);
}
// İrəli uzanan lülə əlavə edir
function pipe(o,r,len,x,y,z){
  tube(o,r,r,len,black,x,y,z).rotation.x=Math.PI/2;
}
// Hər silah üçün ayrıca görünüş yaradır
function gunModel(i){
  const o=i===4?rifle(gunPaint):new THREE.Group();
  if(i<2){
    const s=i===1?1.35:1;
    block(o,0.045*s,0.055*s,0.18*s,gunPaint,0,0,-0.02);
    block(o,0.038,0.11,0.055,black,0,-0.07,0.04);
    pipe(o,0.012*s,0.06,0,0.008,-0.13*s);
    hand(o,0.005,-0.08,0.06,false);
  }else{
    hand(o,0.005,-0.075,0.065,false);
    hand(o,-0.012,-0.04,-0.2,true);
  }
  if(i===2){
    block(o,0.06,0.08,0.22,gunPaint,0,0,-0.03);
    block(o,0.03,0.17,0.045,black,0,-0.11,-0.06);
    pipe(o,0.022,0.14,0,0.005,-0.2);
  }
  if(i===3){
    block(o,0.06,0.075,0.22,gunPaint,0,0,0);
    pipe(o,0.02,0.4,0,0.018,-0.3);
    pipe(o,0.017,0.3,0,-0.022,-0.25);
    block(o,0.055,0.045,0.12,brown,0,-0.025,-0.24);
    block(o,0.04,0.07,0.17,brown,0,-0.04,0.17);
  }
  if(i===5){
    block(o,0.1,0.11,0.34,gunPaint,0,0,-0.02);
    block(o,0.12,0.12,0.12,paint("#3d4a2f"),-0.04,-0.11,-0.04);
    pipe(o,0.025,0.32,0,0.01,-0.34);
    block(o,0.02,0.02,0.18,black,0,0.095,-0.02);
  }
  if(i===6){
    block(o,0.055,0.075,0.36,gunPaint,0,0,0);
    pipe(o,0.014,0.45,0,0.01,-0.4);
    pipe(o,0.035,0.22,0,0.085,-0.02);
    block(o,0.04,0.09,0.16,brown,0,-0.035,0.22);
    block(o,0.03,0.09,0.05,black,0,-0.08,-0.04);
  }
  gun.add(o);
  return o;
}
const gunModels=GUNS.map((w,i)=>gunModel(i));
const fireBall=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,8),new THREE.MeshBasicMaterial({color:"#ffe27a"}));
gun.add(fireBall);
cam.add(gun);
// Skini silahın bütün gövdə hissələrinə çəkir
gunModels.forEach(m=>{
  m.traverse(part=>{
    if(part.isMesh&&part.material!==hands&&part.material!==sleeve&&part.geometry.type!=="CylinderGeometry"){
      part.material=gunPaint;
    }
  });
});
const skinMaps=[];
let shownSkin=-1;
// Seçilmiş skin dəyişəndə silahın şəklini yeniləyir
function applySkin(){
  if(shownSkin===save.use){
    return;
  }
  shownSkin=save.use;
  if(!skinMaps[shownSkin]){
    const tx=new THREE.CanvasTexture(skinArt(shownSkin));
    tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
    tx.repeat.set(3,3);
    skinMaps[shownSkin]=tx;
  }
  gunPaint.map=skinMaps[shownSkin];
  gunPaint.needsUpdate=true;
}
const ov=document.createElement("canvas");
ov.style.cssText="position:fixed;inset:0;pointer-events:none";
cv.after(ov);
const g=ov.getContext("2d");

// Nişangahı, kiçik xəritəni və zədə effektini çəkir
function drawOverlay(){
  const W=ov.width=innerWidth,H=ov.height=innerHeight;
  if(scoped&&weapon===6){
    g.fillStyle="#000";
    g.beginPath();
    g.rect(0,0,W,H);
    g.arc(W/2,H/2,Math.min(W,H)*0.45,0,Math.PI*2,true);
    g.fill();
    g.fillRect(0,H/2,W,1);
    g.fillRect(W/2,0,1,H);
  }
  g.fillStyle="#fff";
  g.fillRect(W/2-10,H/2-1,7,2);
  g.fillRect(W/2+3,H/2-1,7,2);
  g.fillRect(W/2-1,H/2-10,2,7);
  g.fillRect(W/2-1,H/2+3,2,7);
  for(let y=0;y<MAP.length;y++){
    for(let x=0;x<MAP[y].length;x++){
      g.fillStyle=MAP[y][x]==="#"?"rgba(0,0,0,.7)":"rgba(0,0,0,.3)";
      g.fillRect(8+x*8,48+y*8,8,8);
    }
  }
  g.fillStyle="#ff5040";
  for(const b of bots){
    g.fillRect(5+b.x*8,45+b.y*8,6,6);
  }
  g.fillStyle="#3af";
  for(const a of allies){
    g.fillRect(5+a.x*8,45+a.y*8,6,6);
  }
  g.fillStyle="#fff";
  g.fillRect(5+me.x*8,45+me.y*8,6,6);
  if(marker>0){
    g.strokeStyle=marker>0.15?"#ff4030":"#ffffff";
    g.lineWidth=3;
    g.beginPath();
    for(const x of [-1,1]){
      for(const y of [-1,1]){
        g.moveTo(W/2+x*8,H/2+y*8);
        g.lineTo(W/2+x*18,H/2+y*18);
      }
    }
    g.stroke();
    if(marker>0.15){
      g.fillStyle="#ffc857";
      g.font="bold 24px system-ui";
      g.textAlign="center";
      g.fillText("Öldürdün! +$500",W/2,H/2+60);
    }
  }
  if(hurt>0){
    g.fillStyle="rgba(200,0,0,.35)";
    g.fillRect(0,0,W,H);
  }
}
// Botların modellərini yerinə qoyur, artıq modelləri gizlədir
function place(pool,list){
  pool.forEach((m,i)=>{
    const b=list[i];
    m.visible=!!b;
    if(!b){
      return;
    }
    const swing=Math.sin(performance.now()/130+i)*0.35;
    m.userData.legs[0].rotation.x=swing;
    m.userData.legs[1].rotation.x=-swing;
    m.position.set(b.x,0,b.y);
    m.lookAt(me.x,0,me.y);
  });
}
// Modelləri oyundakı yerlərə qoyub ekranı çəkir
function draw(){
  renderer.setSize(innerWidth,innerHeight,false);
  cam.aspect=innerWidth/innerHeight;
  cam.updateProjectionMatrix();
  cam.position.set(me.x,0.65,me.y);
  cam.rotation.y=-me.a-Math.PI/2;
  place(models,bots);
  place(friends,allies);
  fall();
  applySkin();
  gunModels.forEach((m,i)=>{
    m.visible=i===weapon;
  });
  fireBall.position.set(0,0.01,[-0.18,-0.22,-0.3,-0.48,-0.54,-0.52,-0.65][weapon]);
  cam.fov=scoped?70/GUNS[weapon].zoom:70;
  cam.updateProjectionMatrix();
  const kick=flash>0?0.04:0;
  gun.position.set(Math.min(0.17,cam.aspect*0.18),reloading>0?-0.3:-0.15,-0.4+kick);
  gun.rotation.x=reloading>0?-0.6:0;
  fireBall.visible=flash>0;
  cam.rotation.x=0;
  if(me.hp<=0&&allies[0]){
    cam.position.set(allies[0].x,6,allies[0].y);
    cam.rotation.x=-Math.PI/2;
  }
  gun.visible=me.hp>0&&!(scoped&&weapon===6);
  renderer.render(scene,cam);
  drawOverlay();
  el("hud").textContent="Raund "+round+" | Biz "+wins+" : "+losses+" Onlar | "+Math.ceil(time)+" s | $"+cash;
  let text="";
  if(freeze>0){
    text="Hazırlaş: "+Math.ceil(freeze)+" (silah al: B)";
  }else if(me.hp<=0){
    text="Sən öldün. Komandanı izləyirsən";
  }
  el("banner").textContent=text;
  el("hp").textContent="Can: "+Math.max(0,me.hp)+" | "+GUNS[weapon].n+": "+(reloading>0?"doldurulur...":ammo+" / "+reserve);
  el("hpfill").style.width=Math.max(0,me.hp)+"%";
}
// Menyunun arxasında fırlanan əsgəri göstərir
function drawMenu(t){
  renderer.setSize(innerWidth,innerHeight,false);
  cam.aspect=innerWidth/innerHeight;
  cam.updateProjectionMatrix();
  cam.position.set(5.5,0.65,6.6);
  cam.rotation.x=0;
  cam.rotation.y=0;
  gun.visible=false;
  friends.forEach(m=>{
    m.visible=false;
  });
  models.forEach((m,i)=>{
    m.visible=i===0;
  });
  models[0].position.set(5.5,0.1,5.4);
  models[0].rotation.y=Math.sin(t/1500)*0.6;
  g.clearRect(0,0,ov.width,ov.height);
  renderer.render(scene,cam);
}
// Oyunun əsas dövrü
function loop(t){
  const dt=Math.min(0.05,(t-last)/1000);
  last=t;
  if(running){
    update(dt);
    draw();
  }else{
    drawMenu(t);
  }
  requestAnimationFrame(loop);
}
// Klaviatura: düyməni dilin düzülüşündən asılı olmadan oxuyur
function keyName(e){
  if(e.code==="Space"){
    return " ";
  }
  return e.code.replace("Key","").toLowerCase();
}
addEventListener("keydown",e=>{
  keys[keyName(e)]=true;
  if(e.code==="KeyR"){
    reload();
  }
  if(e.code==="KeyB"&&!e.repeat){
    toggleShop();
  }
});
addEventListener("keyup",e=>{
  keys[keyName(e)]=false;
});
// Telefonda barmaqla, kompüterdə siçanla idarəni başladır
cv.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"){
    if(document.pointerLockElement!==cv){
      cv.requestPointerLock();
    }else if(e.button===2){
      toggleScope();
    }else{
      firing=true;
      shoot();
      was=true;
    }
    return;
  }
  const p={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY};
  if(e.clientX<innerWidth/2){
    move=p;
    el("joy").style.display="block";
    el("joy").style.left=p.x+"px";
    el("joy").style.top=p.y+"px";
  }else{
    look=p;
  }
});
// Siçan hərəkəti ilə ətrafa baxır
addEventListener("mousemove",e=>{
  if(running&&document.pointerLockElement===cv){
    me.a+=e.movementX*0.0025/(scoped?GUNS[weapon].zoom:1);
  }
});
addEventListener("pointermove",e=>{
  if(move&&move.id===e.pointerId){
    move.x=e.clientX;
    move.y=e.clientY;
  }
  if(look&&look.id===e.pointerId){
    me.a+=(e.clientX-look.x)*0.008;
    look.x=e.clientX;
  }
});
// Barmaq ekrandan qalxanda idarəni dayandırır
function release(e){
  if(move&&move.id===e.pointerId){
    move=null;
    el("joy").style.display="none";
  }
  if(look&&look.id===e.pointerId){
    look=null;
  }
}
addEventListener("pointerup",release);
addEventListener("pointercancel",release);
el("fire").addEventListener("pointerdown",()=>{
  firing=true;
  shoot();
  was=true;
});
// Barmaq və ya siçan buraxılanda atəşi dayandırır
function stopFire(e){
  if(e.pointerType==="mouse"||e.target===el("fire")){
    firing=false;
  }
}
addEventListener("pointerup",stopFire);
addEventListener("pointercancel",stopFire);
addEventListener("contextmenu",e=>{
  e.preventDefault();
});
el("reload").onclick=reload;
el("scope").onclick=toggleScope;
el("play").onclick=start;
el("buy").onclick=toggleShop;
el("case").onclick=()=>{
  openCase(1);
};
el("case5").onclick=()=>{
  openCase(5);
};
// İlk girişdə oyunçudan ad istəyir
function account(){
  const n=el("name").value.trim();
  if(n.length<3){
    el("nameError").textContent="Ad ən azı 3 hərf olmalıdır.";
    return;
  }
  save.name=n;
  store();
  el("account").style.display="none";
  el("who").textContent=save.name;
}
el("create").onclick=account;
if(save.name){
  el("account").style.display="none";
  el("who").textContent=save.name;
}
// Təklifi Web3Forms vasitəsilə sənin e-poçtuna göndərir
const FORM_KEY="c7c08257-333c-42ff-a389-ec9d2f2c117f";
function sendIdea(){
  const today=new Date().toDateString();
  if(save.lastIdea===today){
    el("ideaState").textContent="Bu gün artıq təklif göndərmisən. Sabah yenə yaza bilərsən.";
    return;
  }
  const text=el("idea").value.trim();
  if(!text){
    el("ideaState").textContent="Əvvəlcə təklifini yaz.";
    return;
  }
  el("ideaState").textContent="Göndərilir...";
  const body=new URLSearchParams({access_key:FORM_KEY,subject:"Qum Meydanı təklifi",name:save.name||"Oyunçu",message:text});
  fetch("https://api.web3forms.com/submit",{method:"POST",body:body}).then(r=>{
    if(!r.ok){
      throw new Error();
    }
    save.lastIdea=today;
    store();
    el("idea").value="";
    el("ideaState").textContent="Göndərildi, təşəkkürlər!";
  }).catch(()=>{
    el("ideaState").textContent="Göndərilmədi. İnterneti və açarı yoxla.";
  });
}
el("send").onclick=sendIdea;
el("openIdea").onclick=()=>{
  el("ideaBox").style.display="flex";
};
el("closeIdea").onclick=()=>{
  el("ideaBox").style.display="none";
};
lobby();
requestAnimationFrame(loop);
