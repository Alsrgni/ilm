const m=document.getElementById('m'),live=document.getElementById('live');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const say=t=>{live.textContent='';setTimeout(()=>live.textContent=t,50)};
const rpc=(n,b)=>SB.rpc(n,b);const SBU='https://xxoerabjaawihgxihwnr.supabase.co',SBK='sb_publishable_sygKqPwIsH-qW96xTFL0JQ_QwlNPQTB';
function loginView(msg){m.innerHTML=`<h1>إدارة الموقع</h1><form class="form" id="f"><label>الجيميل<input name="email" type="email" dir="ltr" autocomplete="email" required></label><label>كلمة السر<input name="pw" type="password" dir="ltr" autocomplete="current-password" required></label><div class="err" role="alert">${esc(msg||'')}</div><button class="btn full">دخول</button></form>`;
 const f=document.getElementById('f');f.email.focus();f.onsubmit=async e=>{e.preventDefault();try{await SB.signIn(f.email.value,f.pw.value);start()}catch(x){loginView('الجيميل أو كلمة السر غلط.')}}}
async function start(){m.innerHTML='<p role="status">جاري التحميل...</p>';let st;
 try{st=await rpc('admin_state')}catch(e){return loginView('تعذر التحميل، سجّل الدخول تاني.')}
 if(st==='none'){m.innerHTML='<h1>مش مسموح</h1><p>الحساب ده مش حساب إدارة.</p><button class="btn alt" id="o">تسجيل الخروج</button>';document.getElementById('o').onclick=async()=>{await SB.signOut();loginView()};return}
 if(st==='need_code')return codeView();
 panel()}
async function codeView(msg){m.innerHTML=`<h1>كود التحقق</h1><p id="info" role="status" aria-live="polite">${esc(msg||'جاري إرسال كود التحقق على جيميل الإدارة...')}</p><form class="form" id="cf"><label>الكود (6 أرقام)<input name="c" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="6" required></label><div class="err" id="ce" role="alert"></div><button class="btn full">تأكيد</button><p><button type="button" class="btn alt" id="rs">ابعت كود جديد</button> <button type="button" class="btn alt" id="o">تسجيل الخروج</button></p></form>`;
 const f=document.getElementById('cf'),info=document.getElementById('info');f.c.focus();
 const send=async()=>{try{await rpc('admin_request_code');info.textContent='اتبعت كود على جيميل الإدارة. الكود صالح 10 دقايق.'}catch(e){info.textContent=/wait/.test(e.message)?'استنى حوالي دقيقة قبل ما تطلب كود جديد.':/too many/.test(e.message)?'طلبات كتير، جرّب بعد ساعة.':'تعذر إرسال الكود.'}};
 document.getElementById('rs').onclick=send;document.getElementById('o').onclick=async()=>{await SB.signOut();loginView()};
 f.onsubmit=async e=>{e.preventDefault();const ce=document.getElementById('ce');try{const ok=await rpc('admin_verify_code',{p_code:f.c.value.trim(),p_device:SB.dev()});if(ok)return panel();ce.textContent='الكود غلط أو منتهي. اطلب كود جديد لو احتجت.'}catch(x){ce.textContent='تعذر التحقق.'}};send()}
let USERS=[],SITE={on:false,msg:''},SEL=new Set(),Q='';
const nm=u=>((u.fname||'')+' '+(u.lname||'')).trim()||'(من غير اسم)';
async function panel(keepFocus){
 try{[USERS,SITE]=await Promise.all([rpc('admin_list_users'),rpc('site_status')])}catch(e){if(/not allowed/.test(e.message))return start();return loginView('تعذر التحميل، سجّل الدخول تاني.')}
 draw(keepFocus)}
function draw(focusId){
 const L=USERS.filter(u=>!Q||[nm(u),u.mail||''].join(' ').toLowerCase().includes(Q.toLowerCase()));
 const noMail=USERS.filter(u=>SEL.has(u.uid)&&!u.mail).length;
 m.innerHTML=`<h1>إدارة الموقع</h1>
 <p><button class="btn alt" id="o">تسجيل الخروج</button> <a class="btn alt" href="admin.html">صفحة بيانات الطلاب</a></p>
 <div id="msg" role="status" aria-live="polite" class="note"></div>
 <section aria-labelledby="h-mt"><h2 id="h-mt">وضع الصيانة</h2>
  <p id="mtst">الحالة دلوقتي: <b>${SITE.on?'الموقع مقفول (في صيانة)':'الموقع شغال'}</b></p>
  <label>رسالة الصيانة <small>(اختياري، بتظهر للزوار)</small><input id="mmsg" maxlength="500" value="${esc(SITE.msg)}"></label>
  <p><button class="btn" id="mtb" aria-pressed="${SITE.on}">${SITE.on?'شغّل الموقع تاني':'اقفل الموقع للصيانة'}</button></p>
  <p class="note">الزوار هيشوفوا صفحة الصيانة وإيميلك ونموذج رسالة توصلك على cbbbbbbbbb111@gmail.com. صفحات الإدارة بتفضل شغالة.</p></section>
 <section aria-labelledby="h-us"><h2 id="h-us">المستخدمين</h2>
  <p role="status" aria-live="polite" id="cnt">العدد: ${L.length} من ${USERS.length}. المحدد: ${SEL.size}</p>
  <p><label>بحث <input id="q" value="${esc(Q)}"></label> <button class="btn alt" id="sa">حدد كل الظاهرين اللي ليهم إيميل</button> <button class="btn alt" id="sn">إلغاء التحديد</button></p>
  <div class="wrap"><table><caption>المستخدمين المسجلين</caption><thead><tr><th scope="col">تحديد</th><th scope="col">الاسم</th><th scope="col">الإيميل</th><th scope="col">طريقة الدخول</th><th scope="col">تاريخ التسجيل</th><th scope="col">آخر دخول</th><th scope="col">الحالة</th><th scope="col">إجراء</th></tr></thead><tbody>${L.map(u=>`<tr><td><input type="checkbox" class="pk" data-id="${esc(u.uid)}" ${SEL.has(u.uid)?'checked':''} aria-label="تحديد ${esc(nm(u))}"></td><th scope="row">${esc(nm(u))}${u.is_adm?' (إدارة)':''}</th><td dir="ltr">${u.mail?esc(u.mail):'<span dir="rtl">مفيش إيميل</span>'}</td><td>${u.kind==='name'?'بالاسم':'بالإيميل'}</td><td>${esc((u.joined||'').slice(0,10))}</td><td>${esc((u.last_login||'').slice(0,10))||'لسه'}</td><td>${u.banned?'موقوف':'شغال'}</td><td class="row-actions"><button class="btn alt pw" data-id="${esc(u.uid)}" id="pw-${esc(u.uid)}" aria-label="كلمة سر جديدة لـ ${esc(nm(u))}">كلمة سر جديدة</button>${u.is_adm?'':`<button class="btn alt bn" data-id="${esc(u.uid)}" id="bn-${esc(u.uid)}" aria-label="${u.banned?'رفع الإيقاف عن':'إيقاف'} ${esc(nm(u))}">${u.banned?'رفع الإيقاف':'إيقاف'}</button>`}</td></tr>`).join('')}</tbody></table></div>
  <div id="pwbox"></div></section>
 <section aria-labelledby="h-em"><h2 id="h-em">إرسال إيميل للمحددين</h2>
  <p id="emnote">المحددين: ${SEL.size}${noMail?`. منهم ${noMail} مفيش ليهم إيميل ومش هيوصلهم`:''}.</p>
  <form id="ef" class="form" style="max-width:none"><label>العنوان<input name="s" maxlength="150" required></label><label>الرسالة<textarea name="b" maxlength="5000" required></textarea></label><button class="btn">إرسال</button></form></section>
 <section aria-labelledby="h-lg"><h2 id="h-lg">آخر الإيميلات المبعوتة</h2><div id="lg"><button class="btn alt" id="lgb">عرض السجل</button></div></section>`;
 const msg=t=>{document.getElementById('msg').textContent=t};
 document.getElementById('o').onclick=async()=>{await SB.signOut();loginView()};
 const qi=document.getElementById('q');qi.oninput=()=>{const p=qi.selectionStart;Q=qi.value;draw();const n=document.getElementById('q');n.focus();n.setSelectionRange(p,p)};
 document.querySelectorAll('.pk').forEach(c=>c.onchange=()=>{c.checked?SEL.add(c.dataset.id):SEL.delete(c.dataset.id);const k=USERS.filter(u=>SEL.has(u.uid)&&!u.mail).length;document.getElementById('cnt').textContent=`العدد: ${L.length} من ${USERS.length}. المحدد: ${SEL.size}`;document.getElementById('emnote').textContent=`المحددين: ${SEL.size}`+(k?`. منهم ${k} مفيش ليهم إيميل ومش هيوصلهم`:'')+'.'});
 document.getElementById('sa').onclick=()=>{L.filter(u=>u.mail).forEach(u=>SEL.add(u.uid));draw();say('تم تحديد المستخدمين اللي ليهم إيميل')};
 document.getElementById('sn').onclick=()=>{SEL.clear();draw();say('اتلغى التحديد')};
 document.getElementById('mtb').onclick=async()=>{const on=!SITE.on;if(on&&!confirm('تقفل الموقع كله للزوار؟'))return;try{await rpc('admin_set_maintenance',{p_on:on,p_msg:document.getElementById('mmsg').value});SITE=await rpc('site_status');draw('mtb');say(on?'الموقع اتقفل للصيانة':'الموقع اشتغل تاني')}catch(e){msg('تعذر التنفيذ.')}};
 document.querySelectorAll('.bn').forEach(b=>b.onclick=async()=>{const u=USERS.find(x=>x.uid===b.dataset.id);const ban=!u.banned;if(!confirm(ban?`إيقاف ${nm(u)}؟ مش هيعرف يدخل لحد ما ترفع الإيقاف.`:`رفع الإيقاف عن ${nm(u)}؟`))return;try{await rpc('admin_set_ban',{p_user:u.uid,p_ban:ban});USERS=await rpc('admin_list_users');draw('bn-'+u.uid);say(ban?'اتوقف':'اتفك الإيقاف')}catch(e){msg('تعذر التنفيذ.')}});
 document.querySelectorAll('.pw').forEach(b=>b.onclick=()=>{const u=USERS.find(x=>x.uid===b.dataset.id);const bx=document.getElementById('pwbox');bx.innerHTML=`<form class="form" id="pf" style="max-width:none" aria-label="كلمة سر جديدة لـ ${esc(nm(u))}"><h3>كلمة سر جديدة لـ ${esc(nm(u))}</h3><p class="note">كلمة السر القديمة مش بتتعرض لأنها متخزنة مشفرة. اكتب كلمة جديدة (6 حروف على الأقل). المستخدم هيتسجل خروجه من أجهزته.</p><label>كلمة السر الجديدة<input name="p" type="text" dir="ltr" autocomplete="off" minlength="6" maxlength="72" required></label><div class="err" role="alert" id="pe"></div><button class="btn">حفظ</button> <button type="button" class="btn alt" id="pc">إلغاء</button></form>`;const f=document.getElementById('pf');f.p.focus();
  document.getElementById('pc').onclick=()=>{bx.innerHTML='';b.focus()};
  f.onsubmit=async e=>{e.preventDefault();try{await rpc('admin_set_password',{p_user:u.uid,p_pw:f.p.value});bx.innerHTML='';msg('اتغيرت كلمة سر '+nm(u));say('اتغيرت كلمة السر');b.focus()}catch(x){document.getElementById('pe').textContent=/bad length/.test(x.message)?'كلمة السر لازم تكون من 6 لـ 72 حرف.':'تعذر التغيير.'}}});
 document.getElementById('ef').onsubmit=async e=>{e.preventDefault();const f=e.target;const ids=[...SEL];if(!ids.length){msg('حدد مستخدم واحد على الأقل الأول.');return}if(ids.length>60){msg('أقصى عدد في المرة 60 مستخدم.');return}
  if(!confirm(`إرسال الرسالة لـ ${ids.length} مستخدم؟`))return;
  try{const t=await SB.tok();const h=await fetch(SBU+'/functions/v1/send-mail',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+t,'x-ilm-device':SB.dev(),'Content-Type':'application/json'},body:JSON.stringify({action:'admin',ids,subject:f.s.value,body:f.b.value})});const r=await h.json();if(!h.ok)throw new Error(r.error||'x');msg(`اتبعت ${r.sent} إيميل`+(r.failed?` وفشل ${r.failed}${r.errors&&r.errors[0]?' ('+r.errors[0]+')':''}`:'')+'.'+(r.no_email&&r.no_email.length?` ماتبعتش لـ ${r.no_email.length} لأنهم مفيش ليهم إيميل: ${r.no_email.join('، ')}.`:'')+` الاستخدام النهاردة ${r.used} من ${r.cap}. شوف سجل الإيميلات للتفاصيل.`);say('تم الإرسال')}catch(x){msg(/daily limit/.test(x.message)?'وصلت للحد اليومي (500 رسالة).':/not allowed/.test(x.message)?'الجلسة انتهت، سجّل الدخول تاني.':'تعذر الإرسال.')}};
 document.getElementById('lgb').onclick=async()=>{const d=document.getElementById('lg');try{const r=await rpc('admin_mail_log');d.innerHTML=r.length?`<div class="wrap"><table><caption>سجل الإيميلات</caption><thead><tr><th scope="col">الوقت</th><th scope="col">إلى</th><th scope="col">العنوان</th><th scope="col">النتيجة</th></tr></thead><tbody>${r.map(x=>`<tr><td dir="ltr">${esc((x.at||'').slice(0,16).replace('T',' '))}</td><td dir="ltr">${esc(x.to_email)}</td><td>${esc(x.subject)}</td><td>${x.status==null?'في الانتظار':x.status<300?'اتبعت':'فشل: '+esc(x.err||x.status)}</td></tr>`).join('')}</tbody></table></div>`:'<p>مفيش إيميلات لسه.</p>'}catch(e){d.textContent='تعذر التحميل.'}};
 if(focusId){const f=document.getElementById(focusId);if(f)f.focus()}}
SB.has()?start():loginView();
