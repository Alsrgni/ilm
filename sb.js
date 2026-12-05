(function(){
const SITE='https://alsrgni.github.io/ilm/',URL_='https://xxoerabjaawihgxihwnr.supabase.co',KEY='sb_publishable_sygKqPwIsH-qW96xTFL0JQ_QwlNPQTB',SK='ilm_session';
const norm=p=>String(p||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s-]/g,'').replace(/^\+2/,'');
const mail=e=>String(e||'').trim().toLowerCase();
const nname=x=>String(x||'').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
async function lid(f,l){const b=new TextEncoder().encode('ilm|'+nname(f)+'|'+nname(l));const h=await crypto.subtle.digest('SHA-256',b);return 'n'+Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)+'@ilm-students.example'}
const get=()=>{try{return JSON.parse(sessionStorage.getItem(SK)||localStorage.getItem(SK))}catch(e){return null}};
const dev=()=>{let d=localStorage.getItem('ilm_dev');if(!d||d.length<32){const b=new Uint8Array(32);crypto.getRandomValues(b);d=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('ilm_dev',d)}return d};
const put=(s,rem)=>{if(!s){localStorage.removeItem(SK);sessionStorage.removeItem(SK);return}const inS=sessionStorage.getItem(SK)!==null,useS=rem===undefined?inS:rem===false,v=JSON.stringify({a:s.access_token,r:s.refresh_token,e:Math.floor(Date.now()/1000)+(s.expires_in||3600)-60,id:s.user&&s.user.id||(get()||{}).id});(useS?sessionStorage:localStorage).setItem(SK,v);(useS?localStorage:sessionStorage).removeItem(SK)};
async function call(path,o){o=o||{};const h={apikey:KEY,'Content-Type':'application/json'};if(o.dev)h['x-ilm-device']=dev();if(o.token)h.Authorization='Bearer '+o.token;if(o.prefer)h.Prefer=o.prefer;
 const r=await fetch(URL_+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined});let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=new Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status));e.status=r.status;e.code=j&&(j.error_code||j.code);throw e}return j}
async function token(){let s=get();if(!s)return null;if(s.e>Date.now()/1000)return s.a;
 try{const j=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.r}});put(j);return j.access_token}catch(e){if(e.status&&e.status<500)put(null);return null}}
const isName=()=>{try{const t=get();const e=JSON.parse(atob(t.a.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email||'';return /@ilm-students\.example$/.test(e)}catch(x){return false}};
window.SB={norm,lid,isNameAcct:isName,has:()=>!!get(),id:()=>(get()||{}).id,
 async signUp(em,pw,meta){const j=await call('/auth/v1/signup?redirect_to='+encodeURIComponent(SITE),{method:'POST',body:{email:mail(em),password:pw,data:meta||{}}});
  if(j.access_token){put(j,true);return{session:true}}
  if(j.user&&j.user.identities&&!j.user.identities.length||j.identities&&!j.identities.length){const e=new Error('exists');e.code='user_already_exists';throw e}
  return{session:false}},
 async resend(em){await call('/auth/v1/resend?redirect_to='+encodeURIComponent(SITE),{method:'POST',body:{type:'signup',email:mail(em)}})},
 async recover(em){await call('/auth/v1/recover?redirect_to='+encodeURIComponent(SITE),{method:'POST',body:{email:mail(em)}})},
 adopt(p){const a=p.get('access_token'),r=p.get('refresh_token');if(!a||!r)return false;let id='';try{id=JSON.parse(atob(a.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch(e){}if(!id)return false;put({access_token:a,refresh_token:r,expires_in:+p.get('expires_in')||3600,user:{id}},true);return true},
 async setPassword(nw){const t=await token();if(!t)throw new Error('no_session');await call('/auth/v1/user',{method:'PUT',token:t,body:{password:nw}})},
 async signIn(em,pw,rem){const j=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail(em),password:pw}});put(j,rem!==false);return j},
 async rpc(n,b){const t=await token();if(!t)throw new Error('nosession');return call('/rest/v1/rpc/'+n,{method:'POST',token:t,dev:true,body:b||{}})},
 dev,tok:()=>token(),
 async signOut(){const t=await token();put(null);if(t)try{await call('/auth/v1/logout?scope=local',{method:'POST',token:t})}catch(e){}},
 async saveProfile(p){const t=await token();if(!t)throw new Error('no_session');const row={id:get().id,first_name:p.first,family_name:p.last,email:mail(p.email)||null,edu:p.edu,grade:p.grade,track:p.track||'',sub:p.sub||''};
  if(p.phone!==undefined)row.phone=p.phone||null;
  if(p.email===undefined)delete row.email;
  await call('/rest/v1/profiles?on_conflict=id',{method:'POST',token:t,prefer:'resolution=merge-duplicates,return=minimal',body:row})},
 async myProfile(){const t=await token();if(!t)return null;const r=await call('/rest/v1/profiles?select=*&id=eq.'+get().id,{token:t});const x=r&&r[0];return x?{first:x.first_name,last:x.family_name,phone:x.phone||'',email:x.email||'',edu:x.edu,grade:x.grade,track:x.track,sub:x.sub}:null},
 async allProfiles(){const t=await token();if(!t)throw new Error('no_session');return call('/rest/v1/profiles?select=*&order=created_at.desc&limit=1000',{token:t,dev:true})},
 async favList(){const t=await token();if(!t)return[];const r=await call('/rest/v1/favorites?select=item_key&order=created_at.desc&limit=1000',{token:t});return r.map(x=>x.item_key)},
 async favAdd(k){const t=await token();if(!t)throw new Error('no_session');await call('/rest/v1/favorites?on_conflict=user_id,item_key',{method:'POST',token:t,prefer:'resolution=ignore-duplicates,return=minimal',body:{item_key:k}})},
 async favDel(k){const t=await token();if(!t)throw new Error('no_session');await call('/rest/v1/favorites?item_key=eq.'+encodeURIComponent(k),{method:'DELETE',token:t})},
 async progGet(k){const t=await token();if(!t)return null;const r=await call('/rest/v1/progress?select=page,total&item_key=eq.'+encodeURIComponent(k),{token:t});return r[0]||null},
 async progSet(k,page,total){const t=await token();if(!t)return;await call('/rest/v1/progress?on_conflict=user_id,item_key',{method:'POST',token:t,prefer:'resolution=merge-duplicates,return=minimal',body:{item_key:k,page,total,updated_at:new Date().toISOString()}})},
 async progRecent(n){const t=await token();if(!t)return[];return call('/rest/v1/progress?select=item_key,page,total,updated_at&order=updated_at.desc&limit='+(n||3),{token:t})},
 async changeEmail(em,pw){const t=await token();if(!t)throw new Error('no_session');return call('/rest/v1/rpc/change_email',{method:'POST',token:t,body:{p_new:em,p_password:pw}})},
 async changePassword(cur,nw,em){await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail(em),password:cur}});const t=await token();if(!t)throw new Error('no_session');await call('/auth/v1/user',{method:'PUT',token:t,body:{password:nw}})},
 async deleteProfile(id){const t=await token();return call('/rest/v1/profiles?id=eq.'+id,{method:'DELETE',token:t,dev:true})}};
})();
