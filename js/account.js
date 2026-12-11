// Hesablar indilik bu brauzerin yaddaşında saxlanır (sonra Firebase olacaq)
let users={},current="";
try{
  users=JSON.parse(localStorage.getItem("qum_users"))||{};
  current=localStorage.getItem("qum_current")||"";
}catch(e){}

// Bütün hesabları yadda saxlayır
function saveUsers(){
  try{
    localStorage.setItem("qum_users",JSON.stringify(users));
    localStorage.setItem("qum_current",current);
  }catch(e){}
}
// Pul və skinləri daxil olmuş hesaba yazır
store=function(){
  if(!users[current]){
    return;
  }
  users[current].data=save;
  if(save.lastIdea){
    try{
      localStorage.setItem("qum_idea",save.lastIdea);
    }catch(e){}
  }
  saveUsers();
};
// Şifrəni olduğu kimi saxlamamaq üçün koda çevirir
async function hash(text){
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes)).join("-");
}
// Hesabı açır: pulunu və skinlərini yükləyir
function open_(key){
  current=key;
  save=users[key].data;
  try{
    save.lastIdea=localStorage.getItem("qum_idea")||"";
  }catch(e){}
  saveUsers();
  adminTools();
  lobby();
  el("who").textContent=save.name;
  el("pass").value="";
  el("nameError").textContent="";
  el("account").style.display="none";
}
// Ad və şifrəni yoxlayıb daxil olur və ya yeni hesab açır
async function enter(isNew){
  const name=el("name").value.trim(),pass=el("pass").value;
  const key="u_"+name.toLowerCase();
  if(name.length<3||pass.length<4){
    el("nameError").textContent="Ad ən azı 3, şifrə ən azı 4 işarə olmalıdır.";
    return;
  }
  const code=await hash(pass);
  if(isNew){
    if(users[key]){
      el("nameError").textContent="Bu ad artıq var.";
      return;
    }
    // İlk hesab əvvəlki pulu və skinləri götürür
    const first=Object.keys(users).filter(k=>k!=="u_admin").length===0;
    const data=first?save:{money:300,own:[0],use:0};
    data.name=name;
    users[key]={pass:code,data:data};
  }else if(!users[key]||users[key].pass!==code){
    el("nameError").textContent="Ad və ya şifrə səhvdir.";
    return;
  }
  open_(key);
}
// Admin üçün menyuya xüsusi düymələr əlavə edir
function adminTools(){
  if(current!=="u_admin"){
    return;
  }
  const menu=el("logout").parentNode;
  // Menyuda yeni admin düyməsi yaradır
  function add(text,action){
    const b=document.createElement("button");
    b.textContent=text;
    b.onclick=()=>{
      action();
      store();
      lobby();
    };
    menu.insertBefore(b,el("logout"));
  }
  add("Admin: +10000 pul",()=>{
    save.money+=10000;
  });
  add("Admin: bütün skinlər",()=>{
    save.own=SKINS.map((s,i)=>i);
  });
  add("Admin: təklif limitini sıfırla",()=>{
    save.lastIdea="";
    localStorage.removeItem("qum_idea");
  });
}
el("create").onclick=()=>{
  enter(false);
};
el("register").onclick=()=>{
  enter(true);
};
el("logout").onclick=()=>{
  current="";
  saveUsers();
  location.reload();
};
// Admin hesabı yoxdursa yaradır, sonra yadda qalan hesabı açır
async function boot(){
  if(!users.u_admin){
    users.u_admin={pass:await hash("QumAdmin2026"),data:{money:5000,own:[0],use:0,name:"admin"}};
    saveUsers();
  }
  if(users[current]){
    open_(current);
  }else{
    el("account").style.display="flex";
  }
}
boot();
