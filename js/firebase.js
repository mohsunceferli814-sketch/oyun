// Sənin Firebase layihənin ayarları
const firebaseConfig={
  apiKey:"AIzaSyBF_IcU_IEJuL-UZkAKXgTd5VFQMX6p6SM",
  authDomain:"cs-2-ec275.firebaseapp.com",
  databaseURL:"https://cs-2-ec275-default-rtdb.firebaseio.com",
  projectId:"cs-2-ec275",
  appId:"1:1038049923111:web:09097111a73876860ebe02"
};
startFirebase();

// Giriş, buludda yaddaş və admin panelini qoşur
function startFirebase(){
  firebase.initializeApp(firebaseConfig);
  const auth=firebase.auth(),db=firebase.firestore();
  const localStore=store;
  let user=null;
  el("account").style.display="flex";
  el("pass").style.display="block";
  el("register").style.display="block";
  el("create").textContent="Daxil ol";

  // Oyunçu adını Firebase üçün e-poçt formasına salır
  function mail(name){
    return name.toLowerCase()+"@qum.game";
  }
  // Ad və şifrəni yoxlayıb daxil olur və ya yeni hesab açır
  function enter(isNew){
    const name=el("name").value.trim(),pass=el("pass").value;
    if(!/^[A-Za-z0-9_]{3,14}$/.test(name)){
      el("nameError").textContent="Ad 3-14 işarə olsun: ingilis hərfləri, rəqəm və ya _";
      return;
    }
    if(pass.length<6){
      el("nameError").textContent="Şifrə ən azı 6 işarə olmalıdır.";
      return;
    }
    el("nameError").textContent="Gözlə...";
    const job=isNew?auth.createUserWithEmailAndPassword(mail(name),pass):auth.signInWithEmailAndPassword(mail(name),pass);
    job.catch(e=>{
      el("nameError").textContent=isNew?"Hesab açılmadı: "+e.code:"Ad və ya şifrə səhvdir.";
    });
  }
  el("create").onclick=()=>{
    enter(false);
  };
  el("register").onclick=()=>{
    enter(true);
  };
  el("logout").onclick=()=>{
    auth.signOut().then(()=>{
      location.reload();
    });
  };

  // Pul və skinləri həm brauzerdə, həm hesabda saxlayır
  store=function(){
    localStore();
    if(user){
      db.collection("users").doc(user.uid).set(save).catch(()=>{});
    }
  };

  // Matç bitəndə kill və qələbə sayını liderlər cədvəlinə yazır
  onStats=function(){
    if(!user){
      return;
    }
    db.collection("leaderboard").doc(user.uid).set({
      name:save.name,
      kills:save.totalKills||0,
      wins:save.totalWins||0
    }).catch(()=>{});
  };
  // Liderlər cədvəli üçün ən çox kill edən 20 oyunçunu gətirir
  boardLoader=async function(){
    const list=await db.collection("leaderboard").orderBy("kills","desc").limit(20).get();
    const rows=[];
    list.forEach(d=>{
      rows.push(d.data());
    });
    return rows;
  };

  // Daxil olanda hesabın məlumatlarını yükləyir
  auth.onAuthStateChanged(async u=>{
    user=null;
    if(!u){
      el("account").style.display="flex";
      return;
    }
    try{
      const doc=await db.collection("users").doc(u.uid).get();
      save=doc.exists?doc.data():freshSave(u.email.split("@")[0]);
      fixSave();
    }catch(e){
      el("nameError").textContent="Məlumat yüklənmədi. Səhifəni yenilə.";
      return;
    }
    user=u;
    store();
    lobby();
    el("who").textContent=save.name;
    el("account").style.display="none";
    el("logout").style.display="block";
    // Siyahını yalnız admin oxuya bilir, ona görə düymə yalnız onda görünür
    db.collection("ideas").limit(1).get().then(()=>{
      el("admin").style.display="block";
      adminTools();
    }).catch(()=>{});
  });

  // Admin üçün pul və skin düymələri əlavə edir
  function adminTools(){
    // Menyuda bir admin düyməsi yaradır
    function add(text,action){
      const b=document.createElement("button");
      b.textContent=text;
      b.onclick=()=>{
        action();
        store();
        lobby();
      };
      el("logout").parentNode.insertBefore(b,el("logout"));
    }
    add("Admin: +10000 pul",()=>{
      save.money+=10000;
    });
    add("Admin: hər silahdan 3 qutu",()=>{
      GUNS.forEach((w,i)=>{
        save.cases[i]=(save.cases[i]||0)+3;
      });
    });
    add("Admin: bütün skinlər",()=>{
      GUNS.forEach((w,i)=>{
        save.skins[i]=SKINS.map((k,j)=>j);
      });
    });
  }

  // Təklifi bazaya və e-poçta göndərir (gündə bir dəfə)
  el("send").onclick=()=>{
    const text=el("idea").value.trim();
    if(!user||!text){
      return;
    }
    db.collection("ideas").doc(user.uid).set({
      name:save.name,
      text:text,
      at:firebase.firestore.FieldValue.serverTimestamp()
    }).then(()=>{
      save.lastIdea="";
      sendIdea();
    }).catch(()=>{
      el("ideaState").textContent="Göndərilmədi. Gündə yalnız bir təklif olar.";
    });
  };

  // Admin üçün təkliflərin siyahısını göstərir
  el("admin").onclick=async()=>{
    const list=await db.collection("ideas").orderBy("at","desc").limit(50).get();
    const box=el("adminList");
    box.innerHTML="";
    list.forEach(d=>{
      const p=document.createElement("p");
      p.textContent=d.data().name+": "+d.data().text;
      box.appendChild(p);
    });
    el("adminBox").style.display="flex";
  };
  el("adminClose").onclick=()=>{
    el("adminBox").style.display="none";
  };
}
