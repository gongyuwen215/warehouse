window.__POS_AUTH_BOOT=(async function(){
  const timeout=(promise)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("連線逾時，請重新整理後再試")),12000)})]).finally(()=>clearTimeout(timer));};
  try {
  const cfg=window.POS_CLOUD_CONFIG||{};
  const panel=document.getElementById('cloudGate');
  const msg=document.getElementById('cloudGateMsg');
  const loginForm=document.getElementById('cloudLoginForm');
  const logoutBtn=document.getElementById('cloudLogoutBtn');
  const configured=cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&cfg.WORKSPACE_ID&&!/請填入/.test(cfg.SUPABASE_URL+cfg.SUPABASE_ANON_KEY+cfg.WORKSPACE_ID);
  window.__POS_CLOUD_READY=false;
  window.__POS_AUTH_USER=null;
  if(!configured){panel.hidden=false;msg.textContent='尚未設定雲端連線。請先依照「雲端設定指南」建立 Supabase 專案，並填寫 cloud-config.js。';return;}
  if(!window.supabase?.createClient){panel.hidden=false;msg.textContent='無法載入 Supabase SDK，請確認網路連線後重新整理。';return;}
  const client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  window.__POS_SUPABASE=client;
  window.__POS_WORKSPACE_ID=cfg.WORKSPACE_ID;
  let session=null;
  try{const {data,error}=await timeout(client.auth.getSession());if(error)throw error;session=data.session;}catch(e){panel.hidden=false;msg.textContent='登入狀態讀取失敗：'+e.message;return;}
  if(!session){panel.hidden=false;loginForm.hidden=false;msg.textContent='請使用已由管理員建立的個人帳號登入。';}
  else {window.__POS_AUTH_USER=session.user;window.__POS_CLOUD_READY=true;panel.hidden=true;logoutBtn.hidden=false;}
  loginForm.addEventListener('submit',async e=>{e.preventDefault();const email=document.getElementById('cloudEmail').value.trim(),password=document.getElementById('cloudPassword').value;const btn=loginForm.querySelector('button');btn.disabled=true;msg.textContent='登入中…';try{const {data,error}=await timeout(client.auth.signInWithPassword({email,password}));if(error)throw error;window.__POS_AUTH_USER=data.user;window.__POS_CLOUD_READY=true;location.reload();}catch(err){msg.textContent='登入失敗：'+err.message;}finally{btn.disabled=false;}});
  logoutBtn.addEventListener('click',async()=>{if(!confirm('確定登出庫房 POS？'))return;await client.auth.signOut();location.reload();});
  } catch(e) {
    window.__POS_CLOUD_READY=false;
    const panel=document.getElementById("cloudGate");
    if(panel)panel.hidden=false;
    document.getElementById("cloudGateMsg").textContent="初始化失敗："+(e.message||String(e));
  }
})();
