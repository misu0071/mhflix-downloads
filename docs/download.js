'use strict';
(()=>{
 const repository='misu0071/mhflix-downloads',button=document.getElementById('download'),version=document.getElementById('version'),error=document.getElementById('error');
 let ready=false;
 button.addEventListener('click',event=>{if(!ready||button.dataset.clicked==='true'){event.preventDefault();return;}button.dataset.clicked='true';setTimeout(()=>delete button.dataset.clicked,3000);});
 async function refresh(){
  try{
   const r=await fetch('https://api.github.com/repos/'+repository+'/releases?per_page=10',{cache:'no-cache',headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(12000)});
   if(!r.ok)throw Error('release');const rows=await r.json();if(!Array.isArray(rows)||rows.length>10)throw Error('schema');
   let chosen=null;
   for(const row of rows){
    const match=/^mhflix-([1-9][0-9]*)$/.exec(row.tag_name||'');if(row.draft!==false||!match||!Number.isSafeInteger(Number(match[1])))continue;
    const code=Number(match[1]),assets=Array.isArray(row.assets)?row.assets.filter(x=>String(x.name).endsWith('.apk')):[];
    if(assets.length!==1)continue;const a=assets[0],hash=/^sha256:([a-f0-9]{64})$/.exec(a.digest||'');
    if(!hash||a.state!=='uploaded'||!Number.isSafeInteger(a.size)||a.size<=0||a.size>512*1048576||a.name!=='MHFlix-'+hash[1]+'.apk')continue;
    const expected='https://github.com/'+repository+'/releases/download/'+row.tag_name+'/'+a.name;
    if(a.browser_download_url!==expected)continue;
    if(!chosen||code>chosen.code)chosen={code,url:expected,bytes:a.size};
   }
   if(!chosen)throw Error('unverified');button.href=chosen.url;button.download='MHFlix-v'+chosen.code+'.apk';button.textContent='↓  Download APK';button.removeAttribute('aria-disabled');ready=true;
   version.textContent='Version +'+chosen.code+' · '+(chosen.bytes/1048576).toFixed(2)+' MB · Android 8.0+';
   document.getElementById('release-note').textContent='Latest release · +'+chosen.code;
  }catch{button.textContent='Download unavailable';error.hidden=false;error.textContent='সর্বশেষ APK যাচাই করা যায়নি। Internet connection দেখে page আবার খুলুন।';}
 }
 refresh();
})();
