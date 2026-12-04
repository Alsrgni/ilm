(function(){
const URL_='https://xxoerabjaawihgxihwnr.supabase.co',KEY='sb_publishable_sygKqPwIsH-qW96xTFL0JQ_QwlNPQTB',SK='ilm_session';
const norm=p=>String(p||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s-]/g,'').replace(/^\+2/,'');
const mail=p=>'p'+norm(p)+'@ilm-students.example.com';
const get=()=>{try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}};
const put=s=>{if(s)localStorage.setItem(SK,JSON.stringify({a:s.access_token,r:s.refresh_token,e:Math.floor(Date.now()/1000)+(s.expires_in||3600)-60,id:s.user&&s.user.id||(get()||{}).id}));else localStorage.removeItem(SK)};
async function call(path,o){o=o||{};const h={apikey:KEY,'Content-Type':'application/json'};if(o.token)h.Authorization='Bearer '+o.token;if(o.prefer)h.Prefer=o.prefer;
 const r=await fetch(URL_+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined});let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=new Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status));e.status=r.status;e.code=j&&(j.error_code||j.code);throw e}return j}
async function token(){let s=get();if(!s)return null;if(s.e>Date.now()/1000)return s.a;
 try{const j=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.r}});put(j);return j.access_token}catch(e){if(e.status&&e.status<500)put(null);return null}}
window.SB={norm,has:()=>!!get(),id:()=>(get()||{}).id,
 async signUp(phone,pw){const j=await call('/auth/v1/signup',{method:'POST',body:{email:mail(phone),password:pw}});if(!j.access_token)throw new Error('signup_no_session');put(j);return j},
 async signIn(phone,pw){const j=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail(phone),password:pw}});put(j);return j},
 async signOut(){const t=await token();put(null);if(t)try{await call('/auth/v1/logout?scope=local',{method:'POST',token:t})}catch(e){}},
 async saveProfile(p){const t=await token();if(!t)throw new Error('no_session');const row={id:get().id,first_name:p.first,family_name:p.last,phone:p.phone,email:p.email||null,edu:p.edu,grade:p.grade,track:p.track||'',sub:p.sub||''};
  await call('/rest/v1/profiles?on_conflict=id',{method:'POST',token:t,prefer:'resolution=merge-duplicates,return=minimal',body:row})},
 async myProfile(){const t=await token();if(!t)return null;const r=await call('/rest/v1/profiles?select=*&id=eq.'+get().id,{token:t});const x=r&&r[0];return x?{first:x.first_name,last:x.family_name,phone:x.phone,email:x.email||'',edu:x.edu,grade:x.grade,track:x.track,sub:x.sub}:null},
 async allProfiles(){const t=await token();if(!t)throw new Error('no_session');return call('/rest/v1/profiles?select=*&order=created_at.desc&limit=1000',{token:t})},
 async deleteProfile(id){const t=await token();return call('/rest/v1/profiles?id=eq.'+id,{method:'DELETE',token:t})}};
})();
