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
// Yeni hesab üçün başlanğıc məlumat
function freshSave(name){
  return {money:300,cases:{},skins:{},useBy:{},totalKills:0,totalWins:0,name:name};
}
// Köhnə yaddaşı yeni quruluşa çevirir: hər silahın öz skinləri var
function fixSave(){
  if(!save.skins){
    save.skins={};
    for(let i=0;i<GUNS.length;i++){
      save.skins[i]=Array.isArray(save.own)?save.own.slice():[0];
    }
  }
  if(!save.useBy){
    save.useBy={};
    for(let i=0;i<GUNS.length;i++){
      save.useBy[i]=typeof save.use==="number"?save.use:0;
    }
  }
  if(!save.cases){
    save.cases={};
  }
  for(let i=0;i<GUNS.length;i++){
    if(!save.skins[i]||save.skins[i].length===0){
      save.skins[i]=[0];
    }
  }
  save.totalKills=save.totalKills||0;
  save.totalWins=save.totalWins||0;
}
// Lobbidəki pulu yeniləyir
function lobby(){
  el("money").textContent="Pul: "+save.money;
}
// Hər silahın qutusunun qiyməti silahın qiymətinə görə artır
function casePrice(w){
  return 300+Math.round(GUNS[w].p/10);
}
// Mağazanı açır: hər silah üçün ayrıca qutu satılır, alınan qutu envantara düşür
function openMarket(){
  const box=el("marketList");
  box.innerHTML="";
  el("marketMoney").textContent="Pul: "+save.money;
  GUNS.forEach((w,i)=>{
    const b=document.createElement("button");
    b.textContent=w.n+" qutusu: "+casePrice(i)+" pul (səndə: "+(save.cases[i]||0)+")";
    b.disabled=save.money<casePrice(i);
    b.onclick=()=>{
      save.money-=casePrice(i);
      save.cases[i]=(save.cases[i]||0)+1;
      store();
      lobby();
      openMarket();
    };
    box.appendChild(b);
  });
  el("market").style.display="flex";
}
// Envanteri açır
function openInv(){
  el("invBox").style.display="flex";
  renderInv();
}
// Envanterdə qutuları və hər silahın skinlərini göstərir
function renderInv(){
  const list=el("caseList");
  list.innerHTML="";
  let any=false;
  GUNS.forEach((w,i)=>{
    const n=save.cases[i]||0;
    if(n<=0){
      return;
    }
    any=true;
    for(const c of (n>=5?[1,5]:[1])){
      const b=document.createElement("button");
      b.textContent=w.n+" qutusu aç x"+c+" (səndə: "+n+")";
      b.disabled=spinning;
      b.onclick=()=>{
        openCase(i,c);
      };
      list.appendChild(b);
    }
  });
  if(!any){
    list.textContent="Qutun yoxdur. Mağazadan al.";
  }
  const skins=el("skinList");
  skins.innerHTML="";
  GUNS.forEach((w,i)=>{
    const row=document.createElement("div");
    row.className="row";
    const h=document.createElement("b");
    h.textContent=w.n;
    row.appendChild(h);
    for(const s of save.skins[i]){
      const b=document.createElement("button");
      b.className="silah";
      b.style.borderColor=SKINS[s].r;
      b.style.backgroundImage="url("+skinArt(s).toDataURL()+")";
      b.textContent=SKINS[s].n+((save.useBy[i]||0)===s?" ✓":"");
      b.onclick=()=>{
        save.useBy[i]=s;
        store();
        renderInv();
      };
      row.appendChild(b);
    }
    skins.appendChild(row);
  });
}
// Liderlər cədvəli: Firebase varsa hamını, yoxdursa yalnız səni göstərir
let boardLoader=null,onStats=null;
async function openBoard(){
  const box=el("boardList");
  box.textContent="Yüklənir...";
  el("board").style.display="flex";
  let rows=[{name:save.name||"Oyunçu",kills:save.totalKills||0,wins:save.totalWins||0}];
  if(boardLoader){
    try{
      rows=await boardLoader();
    }catch(e){
      box.textContent="Cədvəl yüklənmədi.";
      return;
    }
  }
  box.innerHTML="";
  rows.forEach((r,i)=>{
    const p=document.createElement("p");
    p.textContent=(i+1)+". "+r.name+" — kill: "+r.kills+", qələbə: "+r.wins;
    if(r.name===save.name){
      p.className="mine";
    }
    box.appendChild(p);
  });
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
// Envanterdəki bir silahın qutusunu açır, skin həmin silaha düşür
function openCase(w,count){
  if((save.cases[w]||0)<count||spinning){
    return;
  }
  spinning=true;
  save.cases[w]-=count;
  const got=[];
  let last=1;
  for(let n=0;n<count;n++){
    const win=roll();
    const dup=save.skins[w].includes(win);
    if(dup){
      save.money+=100;
    }else{
      save.skins[w].push(win);
    }
    got.push(GUNS[w].n+" | "+SKINS[win].n+(dup?" (təkrar +100)":" (yeni)"));
    last=win;
  }
  store();
  lobby();
  renderInv();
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
    renderInv();
  },4100);
}
// Yeşiklər və çəlləklər kimi keçilməz əşyaların xanaları
let solid=new Set();
// Verilən nöqtədə divar və ya əşya olub-olmadığını yoxlayır
function wall(x,y){
  return MAP[Math.floor(y)][Math.floor(x)]==="#"||solid.has(Math.floor(x)+","+Math.floor(y));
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
  return {name:NAMES[Math.floor(Math.random()*NAMES.length)]+(ally?" (bizim)":""),x:x,y:y,hp:3,wait:1.5,act:0,dir:Math.random()*7};
}
let wins=0,losses=0,round=1,freeze=0;
// Bomba sistemi: hansı komanda hücum edir, bomba vəziyyəti, sahələr
let attackers="us",bomb={planted:false,x:0,y:0,t:0},sites=[],plantSite=null,notice="",noticeT=0,using=false,jumpReq=false,verdict=null;

// Yeni raundu hazırlayır: hamı sağ olur
function newRound(){
  const alive=me&&me.hp>0;
  if(!alive){
    weapon=0;
  }
  me={x:1.5,y:1.5,a:0.7,hp:100,cool:0,z:0,vz:0,act:0};
  // Hər 3 raunddan sonra hücum və müdafiə tərəfləri dəyişir
  attackers=Math.floor((round-1)/3)%2===0?"us":"them";
  bomb={planted:false,x:0,y:0,t:0};
  plantSite=sites[Math.floor(Math.random()*sites.length)];
  bombMesh.visible=false;
  notice="";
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
  using=false;
  bombMesh.visible=false;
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
  save.totalKills=(save.totalKills||0)+kills;
  if(won){
    save.totalWins=(save.totalWins||0)+1;
  }
  store();
  if(onStats){
    onStats();
  }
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
// Komandanın bu an getməli olduğu nöqtəni seçir: sahə və ya bomba
function goalFor(isUs,i){
  const att=(attackers==="us")===isUs;
  if(bomb.planted){
    return {x:bomb.x,y:bomb.y};
  }
  if(att){
    return plantSite;
  }
  return sites[i%sites.length];
}
// Bomba qurulur: sayğac başlayır və bomba şəkli görünür
function plantBomb(s){
  bomb={planted:true,x:s.x,y:s.y,t:25};
  bombMesh.position.set(s.x,0,s.y);
  bombMesh.visible=true;
  notice="Bomba quruldu! 25 saniyə";
  noticeT=3;
}
// Bot sahədə dayanıb bomba qurur və ya zərərsizləşdirir
function bombWork(u,isUs,dt,seen){
  const att=(attackers==="us")===isUs;
  if(seen){
    u.act=0;
    return;
  }
  if(att&&!bomb.planted){
    if(Math.hypot(u.x-plantSite.x,u.y-plantSite.y)<1){
      u.act+=dt;
      if(u.act>=3){
        plantBomb(plantSite);
      }
    }else{
      u.act=0;
    }
  }else if(!att&&bomb.planted){
    if(Math.hypot(u.x-bomb.x,u.y-bomb.y)<0.9){
      u.act+=dt;
      if(u.act>=5.5&&verdict===null){
        verdict=attackers==="them";
      }
    }else{
      u.act=0;
    }
  }
}
// Bot rəqibi görürsə atəş açır, görmürsə hədəf nöqtəyə və ya rəqibə gedir
function think(b,list,dt,speed,chance,hit,goal,hold){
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
  let dest=null;
  if(!target||!visible){
    dest=goal||target;
  }else if(!hold&&Math.hypot(target.x-b.x,target.y-b.y)>3){
    dest=target;
  }
  if(dest&&(dest===target||Math.hypot(dest.x-b.x,dest.y-b.y)>0.7)){
    const p=nextCell(b,dest);
    const d=Math.hypot(p.x-b.x,p.y-b.y)||1;
    step(b,(p.x-b.x)/d*speed*dt,(p.y-b.y)/d*speed*dt);
  }
  if(target&&visible){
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
  return target&&visible;
}
// Oyunçuya ən yaxın bomba sahəsini tapır (uzaqdırsa boş qaytarır)
function nearSite(){
  for(const s of sites){
    if(Math.hypot(me.x-s.x,me.y-s.y)<1.3){
      return s;
    }
  }
  return null;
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
  // Tullanma: boşluq düyməsi və ya Tullan düyməsi
  if((keys[" "]||jumpReq)&&me.z===0){
    me.vz=3;
  }
  jumpReq=false;
  me.z+=me.vz*dt;
  me.vz-=14*dt;
  if(me.z<=0){
    me.z=0;
    me.vz=0;
  }
  // E basılı saxlananda bomba qurulur və ya zərərsizləşdirilir
  const moving=Math.abs(f)>0.1||Math.abs(s)>0.1;
  const site=nearSite();
  if((keys.e||using)&&!moving){
    if(attackers==="us"&&!bomb.planted&&site){
      me.act+=dt;
      if(me.act>=3){
        plantBomb(site);
        me.act=0;
      }
    }else if(attackers==="them"&&bomb.planted&&Math.hypot(me.x-bomb.x,me.y-bomb.y)<1.2){
      me.act+=dt;
      if(me.act>=5&&verdict===null){
        verdict=true;
      }
    }else{
      me.act=0;
    }
  }else{
    me.act=0;
  }
  const hold=firing;
  if(hold&&(GUNS[weapon].auto||!was)){
    shoot();
  }
  was=hold;
}
// Hər kadrda raundu irəli aparır
function update(dt){
  verdict=null;
  noticeT-=dt;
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
  if(bomb.planted){
    bomb.t-=dt;
  }else{
    time-=dt;
  }
  const botAtt=attackers==="them";
  for(const b of [...bots]){
    const targets=me.hp>0?[me,...allies]:[...allies];
    const seen=think(b,targets,dt,0.9,0.45,t=>{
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
    },goalFor(false,bots.indexOf(b)),botAtt?bomb.planted:!bomb.planted);
    bombWork(b,false,dt,seen);
  }
  for(const a of [...allies]){
    const seen=think(a,bots,dt,1.4,0.75,t=>{
      t.hp--;
      if(t.hp<=0){
        feed(a.name,t.name);
        die(t,"#8c3030");
        bots.splice(bots.indexOf(t),1);
      }
    },goalFor(true,allies.indexOf(a)),botAtt?!bomb.planted:bomb.planted);
    bombWork(a,true,dt,seen);
  }
  if(bomb.planted&&bomb.t<=0&&verdict===null){
    verdict=attackers==="us";
  }
  const usAlive=allies.length+(me.hp>0?1:0);
  if(verdict===null){
    if(bots.length===0&&!(bomb.planted&&attackers==="them")){
      verdict=true;
    }else if(usAlive===0&&!(bomb.planted&&attackers==="us")){
      verdict=false;
    }else if(!bomb.planted&&time<=0){
      verdict=attackers==="them";
    }
  }
  if(verdict!==null){
    endRound(verdict);
  }
}
// 3D səhnə, kamera və ekran kartı ilə çəkən hissə
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color("#9cc4e4");
scene.fog=new THREE.Fog("#d9c3a0",6,34);
const cam=new THREE.PerspectiveCamera(70,1,0.05,60);
cam.rotation.order="YXZ";
scene.add(cam);
scene.add(new THREE.HemisphereLight("#cfe6ff","#8a6a40",0.75));
const sun=new THREE.DirectionalLight("#ffe0b0",0.9);
sun.position.set(5,14,4);
sun.target.position.set(10,0,8);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-14;
sun.shadow.camera.right=14;
sun.shadow.camera.top=14;
sun.shadow.camera.bottom=-14;
scene.add(sun,sun.target);

// Kod ilə kərpic, qum və ya beton şəkli (tekstura) yaradır
function texture(base,bricks){
  const c=document.createElement("canvas");
  c.width=c.height=256;
  const t=c.getContext("2d");
  t.fillStyle=base;
  t.fillRect(0,0,256,256);
  if(!bricks){
    // Böyük yumşaq ləkələr və küləyin qum dalğaları
    for(let i=0;i<70;i++){
      t.fillStyle=Math.random()<0.5?"rgba(0,0,0,.05)":"rgba(255,255,255,.06)";
      t.beginPath();
      t.ellipse(Math.random()*256,Math.random()*256,10+Math.random()*30,5+Math.random()*12,Math.random()*3,0,7);
      t.fill();
    }
    t.strokeStyle="rgba(0,0,0,.07)";
    for(let y=10;y<256;y+=22){
      t.beginPath();
      t.moveTo(0,y);
      t.bezierCurveTo(70,y-8,150,y+8,256,y);
      t.stroke();
    }
  }
  for(let i=0;i<5000;i++){
    t.fillStyle=Math.random()<0.5?"rgba(0,0,0,.12)":"rgba(255,255,255,.1)";
    t.fillRect(Math.random()*256,Math.random()*256,2,2);
  }
  if(bricks){
    // Hər kərpic bir az fərqli rəngdə olur
    for(let r=0;r<4;r++){
      for(let k=0;k<3;k++){
        t.fillStyle=Math.random()<0.5?"rgba(0,0,0,"+Math.random()*0.18+")":"rgba(255,255,255,"+Math.random()*0.12+")";
        t.fillRect(k*128+(r%2)*64-64,r*64,128,64);
      }
    }
    t.fillStyle="rgba(60,35,20,.65)";
    for(let r=0;r<4;r++){
      t.fillRect(0,r*64,256,5);
      for(let k=0;k<2;k++){
        t.fillRect(k*128+(r%2)*64,r*64,5,64);
      }
    }
    // Divarın dibi toz və kirlə tündləşir
    const dirt=t.createLinearGradient(0,150,0,256);
    dirt.addColorStop(0,"rgba(0,0,0,0)");
    dirt.addColorStop(1,"rgba(40,25,10,.4)");
    t.fillStyle=dirt;
    t.fillRect(0,150,256,106);
  }
  const tx=new THREE.CanvasTexture(c);
  tx.anisotropy=4;
  return tx;
}
// Taxta yeşik şəkli yaradır: taxtalar və çarpaz dayaqlar
function crateTexture(base,frame){
  const c=document.createElement("canvas");
  c.width=c.height=128;
  const t=c.getContext("2d");
  t.fillStyle=base;
  t.fillRect(0,0,128,128);
  t.fillStyle="rgba(0,0,0,.25)";
  for(let y=0;y<128;y+=32){
    t.fillRect(0,y,128,3);
  }
  t.strokeStyle=frame;
  t.lineWidth=10;
  t.strokeRect(5,5,118,118);
  t.beginPath();
  t.moveTo(8,8);
  t.lineTo(120,120);
  t.moveTo(120,8);
  t.lineTo(8,120);
  t.stroke();
  return new THREE.CanvasTexture(c);
}
// Göy üçün yuxarıdan üfüqə doğru rəng keçidi şəkli yaradır
function skyTexture(top,bottom){
  const c=document.createElement("canvas");
  c.width=4;
  c.height=128;
  const t=c.getContext("2d");
  const gr=t.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,top);
  gr.addColorStop(0.55,bottom);
  gr.addColorStop(1,bottom);
  t.fillStyle=gr;
  t.fillRect(0,0,4,128);
  return new THREE.CanvasTexture(c);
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
// Silindr (dəyirmi hissə) yaradır
function tube(parent,r1,r2,len,mat,x,y,z){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,12),mat);
  m.position.set(x,y,z);
  m.castShadow=true;
  parent.add(m);
  return m;
}
const level=new THREE.Group();
scene.add(level);
// Boş xanaların hamısı başlanğıc nöqtəsindən çatıla bilirmi yoxlayır
function connected(){
  const seen=new Set(["1,1"]);
  const queue=[[1,1]];
  let open=0;
  for(let y=0;y<MAP.length;y++){
    for(let x=0;x<MAP[y].length;x++){
      if(!wall(x,y)){
        open++;
      }
    }
  }
  for(let i=0;i<queue.length;i++){
    const [x,y]=queue[i];
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      if(!wall(nx,ny)&&!seen.has(nx+","+ny)){
        seen.add(nx+","+ny);
        queue.push([nx,ny]);
      }
    }
  }
  return seen.size===open;
}
// Xəritədə iki bomba sahəsi (A və B) üçün uyğun boş xanalar seçir
function findSites(){
  const W=MAP[0].length,H=MAP.length;
  sites=[];
  for(const [fx,fy,n] of [[0.78,0.22,"A"],[0.78,0.78,"B"]]){
    let best=null,bd=999;
    for(let y=1;y<H-1;y++){
      for(let x=1;x<W-1;x++){
        const sides=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>MAP[y+d[1]][x+d[0]]==="#").length;
        const d=Math.hypot(x+0.5-W*fx,y+0.5-H*fy);
        if(MAP[y][x]==="."&&sides<=1&&d<bd){
          bd=d;
          best={x:x+0.5,y:y+0.5,n:n};
        }
      }
    }
    sites.push(best);
  }
}
// Bomba sahələrini yerdə halqa, hərf və sarı işıq sütunu ilə göstərir
function placeSites(){
  for(const s of sites){
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.95,1.15,32),new THREE.MeshBasicMaterial({color:"#ffd54a",side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2;
    ring.position.set(s.x,0.02,s.y);
    level.add(ring);
    const c=document.createElement("canvas");
    c.width=c.height=64;
    const t=c.getContext("2d");
    t.fillStyle="#ffd54a";
    t.font="bold 52px sans-serif";
    t.textAlign="center";
    t.fillText(s.n,32,52);
    const letter=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));
    letter.rotation.x=-Math.PI/2;
    letter.position.set(s.x,0.025,s.y);
    level.add(letter);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,2.4,16,1,true),new THREE.MeshBasicMaterial({color:"#ffd54a",transparent:true,opacity:0.16,side:THREE.DoubleSide,depthWrite:false}));
    beam.position.set(s.x,1.2,s.y);
    level.add(beam);
  }
}
// Divar dibində keçilməz yeşik, çəllək və konteynerlər yerləşdirir
function placeProps(i){
  solid=new Set();
  const spots=[];
  for(let y=1;y<MAP.length-1;y++){
    for(let x=1;x<MAP[y].length-1;x++){
      const near=Math.hypot(x+0.5-1.5,y+0.5-1.5)<3||(x>=4&&x<=7&&y>=4&&y<=8)||sites.some(s=>Math.hypot(x+0.5-s.x,y+0.5-s.y)<2);
      const sides=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>MAP[y+d[1]][x+d[0]]==="#").length;
      if(MAP[y][x]==="."&&sides>=2&&!near){
        spots.push([x,y]);
      }
    }
  }
  spots.sort(()=>Math.random()-0.5);
  const crate=new THREE.MeshLambertMaterial({map:crateTexture(i===1?"#3f6f8a":"#a9763c",i===1?"#2b4f63":"#6e4a22")});
  const barrel=paint(i===1?"#c4572f":"#4d6a45");
  const ring=paint("#222222");
  let count=0;
  for(const [x,y] of spots){
    if(count>=16){
      break;
    }
    solid.add(x+","+y);
    if(!connected()){
      solid.delete(x+","+y);
      continue;
    }
    count++;
    const type=Math.floor(Math.random()*3);
    const cx=x+0.5,cy=y+0.5;
    if(type===0){
      const b=tube(level,0.32,0.32,0.85,barrel,cx,0.425,cy);
      b.receiveShadow=true;
      tube(level,0.335,0.335,0.06,ring,cx,0.25,cy);
      tube(level,0.335,0.335,0.06,ring,cx,0.6,cy);
    }else if(i===1){
      const k=block(level,0.95,1.1,0.95,crate,cx,0.55,cy);
      k.rotation.y=(Math.random()-0.5)*0.1;
    }else{
      const k=block(level,0.8,0.8,0.8,crate,cx,0.4,cy);
      k.rotation.y=Math.random()*0.6;
      if(type===2){
        const k2=block(level,0.55,0.55,0.55,crate,cx,1.075,cy);
        k2.rotation.y=Math.random();
      }
      if(i===2){
        block(level,0.86,0.1,0.86,paint("#ffffff"),cx,0.82,cy).rotation.y=k.rotation.y;
      }
    }
  }
}
// Yerdə xırda daşlar, boya xətləri və ya qar topaları qoyur
function placeGround(t,i){
  for(let n=0;n<45;n++){
    const x=1+Math.random()*(MAP[0].length-2),y=1+Math.random()*(MAP.length-2);
    if(wall(x,y)){
      continue;
    }
    if(i===1&&n%3===0){
      const s=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.01,0.07),paint("#e8c43a"));
      s.position.set(x,0.01,y);
      s.rotation.y=Math.floor(Math.random()*2)*Math.PI/2;
      level.add(s);
    }else{
      const p=new THREE.Mesh(new THREE.SphereGeometry(0.05+Math.random()*(i===2?0.2:0.1),8,6),paint(i===2?"#ffffff":t.ground));
      p.scale.y=i===2?0.35:0.6;
      p.position.set(x,0.02,y);
      p.material.color.offsetHSL(0,0,i===2?0:-0.12);
      p.receiveShadow=true;
      level.add(p);
    }
  }
}
// Xəritənin kənarında uzaq təpələr və göy günbəzi qurur
function placeHorizon(t){
  const sky=new THREE.Mesh(new THREE.SphereGeometry(45,24,12),new THREE.MeshBasicMaterial({map:skyTexture(t.sky,t.fog),side:THREE.BackSide,fog:false}));
  sky.position.set(MAP[0].length/2,0,MAP.length/2);
  level.add(sky);
  const hill=new THREE.MeshLambertMaterial({color:t.top});
  hill.color.offsetHSL(0,-0.05,-0.12);
  for(let n=0;n<30;n++){
    const a=n/30*Math.PI*2,r=19+Math.random()*5,h=1.5+Math.random()*3.5;
    const m=new THREE.Mesh(new THREE.ConeGeometry(2.5+Math.random()*3,h,5),hill);
    m.position.set(MAP[0].length/2+Math.cos(a)*r*1.1,h/2-0.3,MAP.length/2+Math.sin(a)*r);
    level.add(m);
  }
}
// Seçilmiş xəritəni qurur: döşəmə, divarlar, əşyalar və göy
function loadMap(i){
  const t=MAPS[i];
  MAP=t.rows;
  while(level.children.length>0){
    level.remove(level.children[0]);
  }
  scene.background=new THREE.Color(t.sky);
  scene.fog=new THREE.Fog(t.fog,8,34);
  const ground=texture(t.ground,false);
  ground.wrapS=ground.wrapT=THREE.RepeatWrapping;
  ground.repeat.set(MAP[0].length/2,MAP.length/2);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(MAP[0].length,MAP.length),new THREE.MeshLambertMaterial({map:ground}));
  floor.rotation.x=-Math.PI/2;
  floor.position.set(MAP[0].length/2,0,MAP.length/2);
  floor.receiveShadow=true;
  level.add(floor);
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(120,120),paint(t.ground));
  outer.rotation.x=-Math.PI/2;
  outer.position.set(MAP[0].length/2,-0.02,MAP.length/2);
  level.add(outer);
  const brick=new THREE.MeshLambertMaterial({map:texture(t.wall,true)});
  const stone=paint(t.top);
  for(let y=0;y<MAP.length;y++){
    for(let x=0;x<MAP[y].length;x++){
      if(MAP[y][x]==="#"){
        const h=1.2+((x*7+y*13)%5)*0.06;
        block(level,1,h,1,brick,x+0.5,h/2,y+0.5);
        block(level,1.06,0.1,1.06,stone,x+0.5,h+0.05,y+0.5);
      }
    }
  }
  findSites();
  placeProps(i);
  placeSites();
  placeGround(t,i);
  placeHorizon(t);
}
loadMap(0);
el("map").onchange=()=>{
  loadMap(Number(el("map").value));
};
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
// İki nöqtə arasında silindr (qol) çəkir
function limb(parent,a,b,r1,r2,mat){
  const from=new THREE.Vector3(a[0],a[1],a[2]),to=new THREE.Vector3(b[0],b[1],b[2]);
  const dir=to.clone().sub(from);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,dir.length(),10),mat);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());
  m.castShadow=true;
  parent.add(m);
  return m;
}
// Düşmən əsgər modeli: ayaqlar, jilet, qollar silahı tutur, maska, eynək, dəbilqə
function botModel(color){
  const o=new THREE.Group();
  const pants=paint("#464a3b"),boot=paint("#1b1b1b"),shirt=paint(color),vest=paint("#2b2f36"),plate=paint("#3a4048"),skin=paint("#d9a679"),helmet=shiny("#3d4a2f"),glove=paint("#171717"),goggle=shiny("#1b3a52");
  o.userData.legs=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group();
    leg.position.set(s*0.065,0.34,0);
    tube(leg,0.058,0.046,0.3,pants,0,-0.15,0);
    block(leg,0.075,0.06,0.07,plate,0,-0.1,0.035);
    block(leg,0.095,0.07,0.15,boot,0,-0.305,0.025);
    block(leg,0.1,0.03,0.16,paint("#0d0d0d"),0,-0.335,0.025);
    o.add(leg);
    o.userData.legs.push(leg);
  }
  block(o,0.21,0.07,0.13,pants,0,0.36,0);
  block(o,0.22,0.03,0.14,paint("#222222"),0,0.385,0);
  tube(o,0.12,0.1,0.26,shirt,0,0.5,0).scale.z=0.65;
  block(o,0.23,0.2,0.15,vest,0,0.5,0.005);
  block(o,0.14,0.11,0.03,plate,0,0.52,0.085);
  for(const x of [-0.07,0,0.07]){
    block(o,0.045,0.06,0.03,boot,x,0.42,0.1);
  }
  for(const s of [-1,1]){
    const pad=new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),vest);
    pad.position.set(s*0.14,0.6,0);
    o.add(pad);
    block(o,0.05,0.07,0.06,vest,s*0.13,0.43,0);
  }
  // Sağ qol (x mənfi) tətiyin yanında, sol qol silahın qabağında
  const arms=[
    [[-0.14,0.6,0],[-0.16,0.47,0.09],[-0.03,0.385,0.1]],
    [[0.14,0.6,0],[0.13,0.52,0.2],[-0.03,0.46,0.34]]
  ];
  for(const a of arms){
    limb(o,a[0],a[1],0.048,0.04,shirt);
    limb(o,a[1],a[2],0.04,0.032,shirt);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(0.038,10,8),glove);
    hand.position.set(a[2][0],a[2][1],a[2][2]);
    o.add(hand);
  }
  tube(o,0.035,0.04,0.05,skin,0,0.65,0);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.072,16,12),skin);
  head.position.set(0,0.705,0);
  o.add(head);
  block(o,0.1,0.045,0.07,vest,0,0.675,0.045);
  block(o,0.135,0.035,0.045,goggle,0,0.722,0.06);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(0.088,16,8,0,Math.PI*2,0,Math.PI/2),helmet);
  cap.position.set(0,0.715,0);
  o.add(cap);
  tube(o,0.098,0.098,0.015,helmet,0,0.718,0);
  block(o,0.035,0.03,0.04,vest,0,0.79,0.06);
  const weapon=rifle(vest);
  weapon.scale.setScalar(0.85);
  weapon.rotation.y=Math.PI;
  weapon.position.set(-0.03,0.47,0.16);
  o.add(weapon);
  scene.add(o);
  return o;
}
// Qurulan bombanın şəkli: gövdə, sarı zolaq və yanıb-sönən qırmızı işıq
const bombMesh=new THREE.Group();
block(bombMesh,0.34,0.12,0.22,paint("#2b2f36"),0,0.06,0);
block(bombMesh,0.06,0.125,0.225,paint("#d9a441"),-0.09,0.06,0);
block(bombMesh,0.06,0.125,0.225,paint("#d9a441"),0.09,0.06,0);
const bombLed=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),new THREE.MeshBasicMaterial({color:"#ff2a2a"}));
bombLed.position.set(0,0.15,0);
bombMesh.add(bombLed);
bombMesh.visible=false;
scene.add(bombMesh);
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
  const k=save.useBy[weapon]||0;
  if(shownSkin===k){
    return;
  }
  shownSkin=k;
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
  // Kiçik xəritədə bomba sahələri və qurulan bomba
  g.font="bold 10px system-ui";
  g.textAlign="center";
  for(const s of sites){
    g.fillStyle="#ffd54a";
    g.fillRect(8+(s.x-0.5)*8,48+(s.y-0.5)*8,8,8);
    g.fillStyle="#000";
    g.fillText(s.n,12+(s.x-0.5)*8,56+(s.y-0.5)*8);
  }
  if(bomb.planted){
    g.fillStyle="#ff2a2a";
    g.fillRect(5+bomb.x*8,45+bomb.y*8,6,6);
  }
  const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*0.45,W/2,H/2,Math.max(W,H)*0.75);
  vg.addColorStop(0,"rgba(0,0,0,0)");
  vg.addColorStop(1,"rgba(0,0,0,.35)");
  g.fillStyle=vg;
  g.fillRect(0,0,W,H);
  if(me.act>0){
    const need=attackers==="us"?3:5;
    g.fillStyle="rgba(0,0,0,.6)";
    g.fillRect(W/2-100,H*0.7,200,12);
    g.fillStyle="#ffd54a";
    g.fillRect(W/2-100,H*0.7,200*Math.min(1,me.act/need),12);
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
  cam.position.set(me.x,0.65+me.z,me.y);
  cam.rotation.y=-me.a-Math.PI/2;
  bombLed.visible=bomb.planted&&Math.floor(performance.now()/(bomb.t<8?150:400))%2===0;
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
  el("hud").textContent="Raund "+round+" | Biz "+wins+" : "+losses+" Onlar | "+(bomb.planted?"BOMBA "+Math.ceil(bomb.t)+" s":Math.ceil(time)+" s")+" | "+(attackers==="us"?"Hücum":"Müdafiə")+" | $"+cash;
  let text="";
  const site=nearSite();
  if(noticeT>0){
    text=notice;
  }else if(freeze>0){
    text="Hazırlaş: "+Math.ceil(freeze)+" (silah al: B). "+(attackers==="us"?"Bombanı A və ya B sahəsində qur (E)":"A və B sahələrini qoru");
  }else if(me.hp<=0){
    text="Sən öldün. Komandanı izləyirsən";
  }else if(attackers==="us"&&!bomb.planted&&site){
    text="E basılı saxla (dayan): bombanı qur "+Math.min(3,me.act).toFixed(1)+"/3";
  }else if(attackers==="them"&&bomb.planted&&Math.hypot(me.x-bomb.x,me.y-bomb.y)<1.2){
    text="E basılı saxla (dayan): zərərsizləşdir "+Math.min(5,me.act).toFixed(1)+"/5";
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
  bombMesh.visible=false;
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
// Telefonda Tullan və Bomba düymələri
el("jump").addEventListener("pointerdown",()=>{
  jumpReq=true;
});
el("use").addEventListener("pointerdown",()=>{
  using=true;
});
addEventListener("pointerup",()=>{
  using=false;
});
addEventListener("pointercancel",()=>{
  using=false;
});
el("reload").onclick=reload;
el("scope").onclick=toggleScope;
el("play").onclick=start;
el("buy").onclick=toggleShop;
el("navMarket").onclick=openMarket;
el("navInv").onclick=openInv;
el("navBoard").onclick=openBoard;
el("closeMarket").onclick=()=>{
  el("market").style.display="none";
};
el("closeInv").onclick=()=>{
  el("invBox").style.display="none";
};
el("closeBoard").onclick=()=>{
  el("board").style.display="none";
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
fixSave();
lobby();
requestAnimationFrame(loop);
