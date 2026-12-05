import * as pdfjs from './pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='./pdfjs/pdf.worker.min.mjs';
const $=s=>document.querySelector(s),app=$('#app');
const GRADES=['الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي','الأول الثانوي','الثاني الثانوي','الثالث الثانوي'];
const TRACKS=['علمي','أدبي','بكالوريا'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const user=()=>{try{const u=JSON.parse(localStorage.getItem('ilm_user'));if(u&&u.sub)u.sub=subKey(u.sub);return u}catch(e){return null}};
const BAC_TRACKS={med:'الطب وعلوم الحياة',eng:'الهندسة وعلوم الحاسب',biz:'الأعمال',arts:'الآداب والفنون'};
function trackOpts(edu,g){const i=GRADES.indexOf(g);if(i<3)return [];
 if(edu==='عام'){if(i===3)return [];if(i===4)return ['بكالوريا','علمي','أدبي'];return ['علمي علوم','علمي رياضة','أدبي']}
 if(edu==='أزهر'){if(i===3)return [];return ['علمي','أدبي']}return []}
function trackNote(edu,g){const i=GRADES.indexOf(g);if(i<3||!edu)return '';
 if(i===3)return edu==='عام'?'الصف الأول الثانوي مشترك للجميع، والاختيار بين البكالوريا والثانوية العامة بيتم في آخر السنة.':'الصف الأول الثانوي في الأزهر (نظام البكالوريا) مشترك للجميع وبدون شعب.';
 if(edu==='عام'&&i===5)return 'البكالوريا في الصف الثالث لسه مبدأتش السنة دي، فالشعب هنا علمي علوم وعلمي رياضة وأدبي.';return ''}
const AVAIL='الأول الثانوي';
function nav(){const u=user();$('#nav').innerHTML=u?`<span>أهلًا ${esc(u.first)}</span> <a href="#/search">بحث</a> <a href="#/favs">المفضلة</a> <a href="#/profile">بياناتي</a> <a href="#/" id="out" role="button">تسجيل الخروج</a>`:'';const o=$('#out');if(o)o.onclick=e=>{e.preventDefault();confirmOut(o)}}
const nrm=s=>String(s||'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).toLowerCase();
const say=m=>{const l=$('#live');if(!l)return;l.textContent='';setTimeout(()=>{l.textContent=m},60)};
const subKey=v=>BAC_TRACKS[v]?v:(Object.keys(BAC_TRACKS).find(k=>BAC_TRACKS[k]===v)||'');
let CAT=null;
function catalog(){if(CAT)return CAT;const L=[];
 (window.BOOKS||[]).forEach(b=>L.push({k:'b:'+b.f,t:b.t,m:b.g+' - كتاب',href:b.ext||'#/readb/'+b.f+'/'+encodeURIComponent(b.t),ext:!!b.ext}));
 (window.EXAMS||[]).forEach(e=>L.push({k:'e:'+e.f,t:e.s+' - نموذج '+e.n,m:AVAIL+' - '+e.g+' - نموذج استرشادي',href:'#/read/'+e.f+'/'+encodeURIComponent(e.s)+'/'+e.n,ext:false}));
 (window.GEN||[]).forEach(b=>L.push({k:'g:'+b.u,t:b.t,m:b.g+' - تعليم عام (يفتح من موقع الوزارة)',href:b.u,ext:true}));
 (window.BAC||[]).forEach(b=>L.push({k:'c:'+b.u,t:b.t,m:'بكالوريا (يفتح من موقع الوزارة)',href:b.u,ext:true}));
 CAT=L;L.byKey=new Map(L.map(x=>[x.k,x]));L.idx=L.map(x=>nrm(x.t+' '+x.m));return L}
let FAVS=null;
async function loadFavs(){if(FAVS)return FAVS;try{FAVS=new Set(await SB.favList())}catch(e){FAVS=new Set()}return FAVS}
const favBtn=(k,t)=>`<button type="button" class="btn alt fav" data-k="${esc(k)}" data-t="${esc(t)}" aria-pressed="false" aria-label="المفضلة: ${esc(t)}">أضف للمفضلة</button>`;
const paintFav=b=>{const on=FAVS&&FAVS.has(b.dataset.k);b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'في المفضلة':'أضف للمفضلة'};
async function bindFavs(){const bs=[...document.querySelectorAll('.fav')].filter(b=>!b.dataset.b);if(!bs.length)return;await loadFavs();
 bs.forEach(b=>{b.dataset.b='1';paintFav(b);b.onclick=async()=>{const k=b.dataset.k,on=FAVS.has(k);b.disabled=true;
  try{on?await SB.favDel(k):await SB.favAdd(k);on?FAVS.delete(k):FAVS.add(k);document.querySelectorAll('.fav').forEach(x=>x.dataset.k===k&&paintFav(x));
   say((on?'اتشال من المفضلة: ':'اتضاف للمفضلة: ')+b.dataset.t);
   const fl=$('#favl');if(on&&fl){const row=b.closest('.row');if(row)row.remove();const n=fl.querySelectorAll('.row').length;$('#favc').textContent=n?`عدد الكتب في المفضلة: ${n}`:'';if(!n)fl.innerHTML='<div class="soon">المفضلة فاضية. اضغط "أضف للمفضلة" جنب أي كتاب أو نموذج.</div>';const h=$('h1');h.tabIndex=-1;h.focus();b.disabled=false;return}
  }catch(e){say('تعذر تنفيذ العملية، جرّب تاني.')}b.disabled=false;b.focus()}})}
const rowHtml=x=>`<div class="row"><div><b>${esc(x.t)}</b><br><small>${esc(x.m)}</small></div><div class="acts"><a class="btn" href="${esc(x.href)}"${x.ext?' target="_blank" rel="noopener"':''}>${x.ext?'فتح الكتاب':'قراءة'}</a>${favBtn(x.k,x.t)}</div></div>`;
function searchPage(){const C=catalog();
 app.innerHTML=`<h1>بحث في كل الكتب والنماذج</h1><form id="sf" role="search"><label for="sq">اكتب اسم الكتاب أو المادة أو الصف</label><input id="sq" type="search" autocomplete="off"></form><p id="sc" role="status" aria-live="polite"></p><div id="sr"></div>`;
 const run=()=>{const q=nrm($('#sq').value).trim();if(!q){$('#sr').innerHTML='';$('#sc').textContent='';return}const w=q.split(/\s+/),hits=[];C.idx.forEach((s,i)=>{if(w.every(x=>s.includes(x)))hits.push(C[i])});
  $('#sr').innerHTML=hits.slice(0,60).map(rowHtml).join('');$('#sc').textContent=hits.length?`لقينا ${hits.length} نتيجة`+(hits.length>60?'، بنعرض أول 60. اكتب كلمات أكتر عشان تحدد.':''):'مفيش نتايج. جرّب كلمة تانية.';bindFavs()};
 let tm;$('#sq').oninput=()=>{clearTimeout(tm);tm=setTimeout(run,450)};$('#sf').onsubmit=e=>{e.preventDefault();clearTimeout(tm);run()};$('#sq').focus()}
async function favsPage(){app.innerHTML='<h1>المفضلة</h1><p role="status">جاري التحميل...</p>';let f;try{f=await SB.favList()}catch(e){app.innerHTML='<h1>المفضلة</h1><div class="err" role="alert">تعذر تحميل المفضلة، جرّب تاني.</div>';return}
 FAVS=new Set(f);const C=catalog(),L=f.map(k=>C.byKey.get(k)).filter(Boolean);
 app.innerHTML=`<h1>المفضلة</h1><p id="favc" role="status">${L.length?`عدد الكتب في المفضلة: ${L.length}`:''}</p><div id="favl">${L.length?L.map(rowHtml).join(''):'<div class="soon">المفضلة فاضية. اضغط "أضف للمفضلة" جنب أي كتاب أو نموذج.</div>'}</div>`;const h=$('h1');h.tabIndex=-1;h.focus()}
function profilePage(){const u=user(),f0=v=>esc(v||'');
 app.innerHTML=`<h1>بياناتي</h1>
 <form class="form" id="pf" novalidate><h2>البيانات الشخصية والدراسية</h2>
 <label>الاسم الأول<input name="first" required autocomplete="given-name" value="${f0(u.first)}"></label>
 <label>اسم العائلة<input name="last" required autocomplete="family-name" value="${f0(u.last)}"></label>
 <label>رقم الموبايل <small>(اختياري)</small><input name="phone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel" value="${f0(u.phone)}"></label>
 <label>نوع التعليم<select name="edu" required><option value="">اختار</option><option>أزهر</option><option>عام</option></select></label>
 <label>الصف الدراسي<select name="grade" required><option value="">اختار الصف</option>${GRADES.map(g=>`<option>${g}</option>`).join('')}</select></label>
 <div id="trk" hidden><label id="trkl">الشعبة<select name="track"></select></label></div><div id="sub" hidden><label>المسار<select name="sub"></select></label></div><p id="trknote" class="note"></p>
 <div class="err" id="pe" role="alert"></div><div class="ok" id="po" role="status"></div><button class="btn full">حفظ التغييرات</button></form>
 <form class="form" id="ef" novalidate><h2>تغيير الجيميل</h2><p class="note">الجيميل الحالي: <bdi dir="ltr">${f0(u.email)}</bdi>. ده اللي بتدخل بيه الموقع. مفيش رسالة تأكيد بتتبعت، فاكتبه بحذر.</p>
 <label>الجيميل الجديد<input name="em" type="email" required dir="ltr" autocomplete="off"></label><label>تأكيد الجيميل الجديد<input name="em2" type="email" required dir="ltr" autocomplete="off"></label><label>كلمة السر الحالية<input name="pw" type="password" required dir="ltr" autocomplete="current-password"></label>
 <div class="err" id="ee" role="alert"></div><div class="ok" id="eo" role="status"></div><button class="btn full">تغيير الجيميل</button></form>
 <form class="form" id="wf" novalidate><h2>تغيير كلمة السر</h2>
 <label>كلمة السر الحالية<input name="cur" type="password" required dir="ltr" autocomplete="current-password"></label><label>كلمة السر الجديدة <small>(8 حروف أو أرقام على الأقل)</small><input name="nw" type="password" required minlength="8" dir="ltr" autocomplete="new-password"></label><label>تأكيد كلمة السر الجديدة<input name="nw2" type="password" required dir="ltr" autocomplete="new-password"></label>
 <div class="err" id="we" role="alert"></div><div class="ok" id="wo" role="status"></div><button class="btn full">تغيير كلمة السر</button></form>`;
 const f=$('#pf');const fill=(sel,arr)=>{sel.innerHTML='<option value="">اختار</option>'+arr.map(x=>Array.isArray(x)?`<option value="${x[0]}">${x[1]}</option>`:`<option>${x}</option>`).join('')};
 const upd=()=>{const o=trackOpts(f.edu.value,f.grade.value);$('#trk').hidden=!o.length;fill(f.track,o);$('#trknote').textContent=trackNote(f.edu.value,f.grade.value);upd2()};
 const upd2=()=>{const show=f.edu.value==='عام'&&f.grade.value===GRADES[4]&&f.track.value==='بكالوريا';$('#sub').hidden=!show;fill(f.sub,show?Object.entries(BAC_TRACKS):[])};
 f.edu.value=u.edu||'';f.grade.value=u.grade||'';upd();f.track.value=u.track||'';upd2();f.sub.value=subKey(u.sub);
 f.grade.onchange=upd;f.edu.onchange=upd;f.track.onchange=upd2;
 const phn=v=>(v||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s-]/g,'');
 f.onsubmit=async ev=>{ev.preventDefault();$('#po').textContent='';const d=Object.fromEntries(new FormData(f)),ph=phn(d.phone);let m='';
  if(!d.first.trim()||!d.last.trim())m='اكتب الاسم الأول واسم العائلة.';
  else if(ph&&!/^(01[0125]\d{8}|\+201[0125]\d{8})$/.test(ph))m='رقم الموبايل غير صحيح (مثال: 01012345678)، أو سيبه فاضي.';
  else if(!d.edu)m='اختار نوع التعليم (أزهر أو عام).';else if(!d.grade)m='اختار الصف الدراسي.';
  else if(!$('#trk').hidden&&!d.track)m='اختار الشعبة.';else if(!$('#sub').hidden&&!d.sub)m='اختار مسار البكالوريا.';
  $('#pe').textContent=m;if(m){const bad=!d.first.trim()?f.first:!d.last.trim()?f.last:ph&&m.includes('الموبايل')?f.phone:!d.edu?f.edu:!d.grade?f.grade:!$('#trk').hidden&&!d.track?f.track:f.sub;bad.focus();return}
  const b=f.querySelector('button');b.disabled=true;
  const n={first:d.first.trim(),last:d.last.trim(),phone:ph,edu:d.edu,grade:d.grade,track:d.track||'',sub:d.sub||''};
  try{await SB.saveProfile(n);n.email=u.email;localStorage.setItem('ilm_user',JSON.stringify(n));nav();$('#po').textContent='اتحفظت بياناتك';say('اتحفظت بياناتك')}catch(e){$('#pe').textContent='تعذر الحفظ، جرّب تاني.'}b.disabled=false};
 const ef=$('#ef');ef.onsubmit=async ev=>{ev.preventDefault();$('#eo').textContent='';const em=ef.em.value.trim().toLowerCase();let m='';
  if(!/^\S+@\S+\.\S+$/.test(em))m='اكتب الجيميل الجديد بشكل صحيح.';else if(em!==ef.em2.value.trim().toLowerCase())m='الجيميلين مش زي بعض.';else if(!ef.pw.value)m='اكتب كلمة السر الحالية.';
  $('#ee').textContent=m;if(m){(m.includes('كلمة')?ef.pw:m.includes('مش زي')?ef.em2:ef.em).focus();return}
  const b=ef.querySelector('button');b.disabled=true;
  try{const n=await SB.changeEmail(em,ef.pw.value);const x=user();x.email=n;localStorage.setItem('ilm_user',JSON.stringify(x));ef.reset();$('#eo').textContent='اتغير الجيميل. من دلوقتي ادخل بالجيميل الجديد: '+n;say('اتغير الجيميل');profilePage&&0}
  catch(e){const s=String(e.message);$('#ee').textContent=/bad_password/.test(s)?'كلمة السر الحالية غلط.':/email_taken/.test(s)?'الجيميل ده مستخدم في حساب تاني.':/bad_email/.test(s)?'الجيميل غير صحيح.':'تعذر التغيير، جرّب تاني.'}b.disabled=false};
 const wf=$('#wf');wf.onsubmit=async ev=>{ev.preventDefault();$('#wo').textContent='';let m='';
  if(!wf.cur.value)m='اكتب كلمة السر الحالية.';else if(wf.nw.value.length<8)m='كلمة السر الجديدة لازم تكون 8 حروف أو أرقام على الأقل.';else if(wf.nw.value!==wf.nw2.value)m='كلمتين السر الجديدة مش زي بعض.';
  $('#we').textContent=m;if(m){(!wf.cur.value?wf.cur:wf.nw.value.length<8?wf.nw:wf.nw2).focus();return}
  const b=wf.querySelector('button');b.disabled=true;
  try{await SB.changePassword(wf.cur.value,wf.nw.value,user().email);wf.reset();$('#wo').textContent='اتغيرت كلمة السر. استخدم الجديدة المرة الجاية.';say('اتغيرت كلمة السر')}
  catch(e){$('#we').textContent=e.status===400&&!/same/i.test(e.message)&&!/password/i.test(e.code||'')?'كلمة السر الحالية غلط.':/same/i.test(e.message+(e.code||''))?'كلمة السر الجديدة لازم تختلف عن القديمة.':e.status===429?'محاولات كتير، جرّب بعد شوية.':'تعذر التغيير، جرّب تاني.'}b.disabled=false};
 $('h1').tabIndex=-1;$('h1').focus()}
let CD=null;
function cooldown(btn,sec,label){clearInterval(CD);let n=sec;btn.disabled=true;const t=()=>{btn.textContent=n>0?`${label} (بعد ${n} ثانية)`:label};t();CD=setInterval(()=>{n--;t();if(n<=0){clearInterval(CD);btn.disabled=false;say('تقدر تبعت الإيميل تاني دلوقتي')}},1000)}
const mailErr=e=>e.status===429||/rate_limit/.test(e.code||'')?(/frequency|seconds|after/i.test(e.message||'')?'استنى دقيقة قبل ما تبعت تاني.':'الإيميلات اللي بنبعتها وصلت للحد المسموح دلوقتي. جرّب تاني بعد ساعة.'):'تعذر إرسال الإيميل دلوقتي. جرّب بعد شوية.';
function pending(em,unconf){
 app.innerHTML=`<div class="form" style="text-align:center"><h1 id="ph">${unconf?'الجيميل لسه متأكدش':'فاضل خطوة واحدة: أكّد الجيميل'}</h1>
 <p>${unconf?'لازم تأكد الجيميل قبل ما تدخل. ':''}بعتنا لينك تأكيد على <bdi dir="ltr">${esc(em)}</bdi>.</p>
 <ol style="text-align:start"><li>افتح الإيميل واضغط على اللينك اللي جواه.</li><li>هتدخل الموقع على طول بعد الضغط.</li></ol>
 <p class="note">الإيميل ممكن ياخد دقيقتين. لو مش لاقيه، دوّر في Spam أو Promotions. لو كتبت الجيميل غلط، ارجع واعمل حساب بجيميل صح.</p>
 <div class="err" id="pe" role="alert"></div><div class="ok" id="po" role="status"></div>
 <button class="btn full" id="rsb" type="button">ابعت الإيميل تاني</button>
 <p><a href="#/login">رجوع لتسجيل الدخول</a></p></div>`;
 const b=$('#rsb'),h=$('#ph');h.tabIndex=-1;h.focus();cooldown(b,60,'ابعت الإيميل تاني');
 b.onclick=async()=>{b.disabled=true;$('#pe').textContent='';try{await SB.resend(em);$('#po').textContent='بعتنا الإيميل تاني. افتحه واضغط اللينك.';say('بعتنا الإيميل تاني');cooldown(b,60,'ابعت الإيميل تاني')}catch(e){$('#pe').textContent=mailErr(e);cooldown(b,60,'ابعت الإيميل تاني')}}}
function forgot(){app.innerHTML=`<div class="hero"><h1>نسيت كلمة السر</h1></div><form class="form" id="ff" novalidate><p>اكتب الجيميل بتاعك وهنبعتلك لينك تعيّن بيه كلمة سر جديدة.</p><label>الجيميل<input name="email" type="email" required dir="ltr" autocomplete="email"></label><div class="err" id="fe" role="alert"></div><div class="ok" id="fo" role="status"></div><button class="btn full">ابعت اللينك</button><p style="text-align:center"><a href="#/login">رجوع لتسجيل الدخول</a></p></form>`;
 const f=$('#ff'),b=f.querySelector('button');f.email.focus();
 f.onsubmit=async ev=>{ev.preventDefault();const em=f.email.value.trim().toLowerCase();$('#fo').textContent='';if(!/^\S+@\S+\.\S+$/.test(em)){$('#fe').textContent='اكتب الجيميل بشكل صحيح.';f.email.focus();return}
  $('#fe').textContent='';b.disabled=true;
  try{await SB.recover(em);const m='لو الجيميل ده مسجّل عندنا هيوصله لينك خلال دقايق. دوّر في Spam كمان. اللينك بيشتغل مرة واحدة ولمدة ساعة.';$('#fo').textContent=m;say(m);cooldown(b,60,'ابعت اللينك تاني')}
  catch(e){$('#fe').textContent=mailErr(e);cooldown(b,60,'ابعت اللينك')}}}
function newPass(){app.innerHTML=`<div class="hero"><h1>كلمة سر جديدة</h1></div><form class="form" id="nf" novalidate><label>كلمة السر الجديدة <small>(8 حروف أو أرقام على الأقل)</small><input name="nw" type="password" required minlength="8" dir="ltr" autocomplete="new-password"></label><label>تأكيد كلمة السر<input name="nw2" type="password" required dir="ltr" autocomplete="new-password"></label><div class="err" id="ne" role="alert"></div><button class="btn full">حفظ ودخول</button></form>`;
 const f=$('#nf');f.nw.focus();
 f.onsubmit=async ev=>{ev.preventDefault();let m='';if(f.nw.value.length<8)m='كلمة السر لازم تكون 8 حروف أو أرقام على الأقل.';else if(f.nw.value!==f.nw2.value)m='كلمتين السر مش زي بعض.';$('#ne').textContent=m;if(m){(f.nw.value.length<8?f.nw:f.nw2).focus();return}
  const b=f.querySelector('button');b.disabled=true;
  try{await SB.setPassword(f.nw.value);const p=await SB.myProfile();if(p){localStorage.setItem('ilm_user',JSON.stringify(p));sessionStorage.setItem('ilm_note','اتغيرت كلمة السر وإنت دلوقتي مسجّل دخول.');location.hash='#/home';route()}else{await SB.signOut();location.hash='#/login';route()}}
  catch(e){b.disabled=false;$('#ne').textContent=/same/i.test((e.message||'')+(e.code||''))?'كلمة السر الجديدة لازم تختلف عن القديمة.':e.status===401||e.status===403?'اللينك خلص. اطلب لينك جديد من "نسيت كلمة السر".':'تعذر الحفظ، جرّب تاني.'}}}
function linkErr(){app.innerHTML=`<div class="form" style="text-align:center"><h1 id="lh">اللينك مش شغال</h1><p>اللينك ده خلص أو اتفتح قبل كده (بعض برامج الإيميل بتفتح اللينكات لوحدها). لو كنت بتأكد حسابك، جرّب تسجّل دخول الأول، ممكن يكون اتأكد.</p><p><a class="btn" href="#/login">تسجيل الدخول</a></p><p><a href="#/forgot">نسيت كلمة السر / ابعت لينك جديد</a></p></div>`;const h=$('#lh');h.tabIndex=-1;h.focus()}
function authHash(){const H=location.hash;if(!/^#(access_token|error|error_code)=/.test(H))return false;const p=new URLSearchParams(H.slice(1));
 if(p.get('error')||p.get('error_code')){history.replaceState(null,'',location.pathname);location.hash='#/linkerr';return true}
 const type=p.get('type'),ok=SB.adopt(p);history.replaceState(null,'',location.pathname);
 if(!ok){location.hash='#/linkerr';return true}
 if(type==='recovery'){location.hash='#/newpass';return true}
 SB.myProfile().then(pr=>{if(pr){localStorage.setItem('ilm_user',JSON.stringify(pr));sessionStorage.setItem('ilm_note','الجيميل اتأكد. أهلًا بيك في العلم!')}else SB.signOut();location.hash=pr?'#/home':'#/login';route()}).catch(()=>{location.hash='#/login';route()});return true}
function confirmOut(opener){const ov=document.createElement('div');ov.className='ov';
 ov.innerHTML='<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dt" tabindex="-1"><p id="dt">هل تريد تسجيل الخروج بالفعل؟</p><div class="acts"><button class="btn" id="yes">تسجيل الخروج</button><button class="btn alt" id="no">إلغاء</button></div></div>';
 document.body.appendChild(ov);const bg=[$('header.top'),$('#app'),$('footer')];bg.forEach(x=>x&&x.setAttribute('aria-hidden','true'));
 const d=ov.firstChild,yes=ov.querySelector('#yes'),no=ov.querySelector('#no');
 const close=()=>{ov.remove();bg.forEach(x=>x&&x.removeAttribute('aria-hidden'));document.removeEventListener('keydown',kd,true);(opener&&document.contains(opener)?opener:document.body).focus()};
 const kd=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){const b=[yes,no];const i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+2)%2].focus()}};
 document.addEventListener('keydown',kd,true);no.onclick=close;
 yes.onclick=()=>{SB.signOut();localStorage.removeItem('ilm_user');ov.remove();bg.forEach(x=>x&&x.removeAttribute('aria-hidden'));document.removeEventListener('keydown',kd,true);nav();location.hash='#/';route&&route();const h=$('h1');if(h){h.tabIndex=-1;h.focus()}};
 d.focus()}
function signup(){
 app.innerHTML=`<div class="hero"><h1>أهلًا بيك في العلم</h1><p>نماذج الأزهر الاسترشادية ومواد المراحل الدراسية في مكان واحد، تتصفحها وتنزلها PDF وتقراها في الموقع.</p></div>
 <form class="form" id="f" novalidate><h2>إنشاء حساب</h2>
 <label>الاسم الأول<input name="first" required autocomplete="given-name"></label>
 <label>اسم العائلة<input name="last" required autocomplete="family-name"></label>
 <label>الجيميل <small>(هو اللي هتدخل بيه الموقع، اكتبه بحذر)</small><input name="email" type="email" required dir="ltr" autocomplete="email"></label>
 <label>تأكيد الجيميل<input name="email2" type="email" required dir="ltr" autocomplete="off"></label>
 <label>رقم الموبايل <small>(اختياري)</small><input name="phone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel"></label>
 <label>كلمة السر <small>(8 حروف أو أرقام على الأقل)</small><input name="pw" type="password" required minlength="8" autocomplete="new-password" dir="ltr"></label>
 <label>تأكيد كلمة السر<input name="pw2" type="password" required autocomplete="new-password" dir="ltr"></label>
  <label>نوع التعليم<select name="edu" required><option value="">اختار</option><option>أزهر</option><option>عام</option></select></label>
 <label>الصف الدراسي<select name="grade" required><option value="">اختار الصف</option>${GRADES.map(g=>`<option>${g}</option>`).join('')}</select></label>
 <div id="trk" hidden><label id="trkl">الشعبة<select name="track"></select></label></div><div id="sub" hidden><label>المسار<select name="sub"></select></label></div><p id="trknote" class="note"></p>
 <div class="chk"><input type="checkbox" name="ok" id="ok"><label for="ok" style="margin:0;font-weight:400">موافق على حفظ بياناتي (الاسم، الموبايل، الصف والشعبة، والجيميل لو كتبته) في حسابي على الموقع. صاحب الموقع بس هو اللي يقدر يشوفها. لو أنا أقل من 18 سنة فأنا آخدت موافقة ولي أمري.</label></div>
 <p style="font-size:13px;color:#555">ملحوظة: بنحفظ بس البيانات اللي فوق، وكلمة السر بتتخزن مشفرة ومحدش بيشوفها. مفيش إعلانات ولا بنشارك بياناتك مع حد.</p><div class="err" id="e" role="alert"></div><button class="btn full">إنشاء حساب</button><p style="text-align:center"><a href="#/login">عندي حساب بالفعل، تسجيل الدخول</a></p></form>`;
 const f=$('#f');
 const fill=(sel,arr)=>{sel.innerHTML='<option value="">اختار</option>'+arr.map(x=>Array.isArray(x)?`<option value="${x[0]}">${x[1]}</option>`:`<option>${x}</option>`).join('')};
 const upd=()=>{const o=trackOpts(f.edu.value,f.grade.value);$('#trk').hidden=!o.length;fill(f.track,o);$('#trknote').textContent=trackNote(f.edu.value,f.grade.value);upd2()};
 const upd2=()=>{const show=f.edu.value==='عام'&&f.grade.value===GRADES[4]&&f.track.value==='بكالوريا';$('#sub').hidden=!show;fill(f.sub,show?Object.entries(BAC_TRACKS):[])};
 f.grade.onchange=upd;f.edu.onchange=upd;f.track.onchange=upd2;
 f.onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(f));const ph=(d.phone||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s-]/g,'');let m='';
  if(!d.first.trim()||!d.last.trim())m='اكتب الاسم الأول واسم العائلة.';
  else if(!/^\S+@\S+\.\S+$/.test((d.email||'').trim()))m='اكتب الجيميل بشكل صحيح.';
  else if((d.email||'').trim().toLowerCase()!==(d.email2||'').trim().toLowerCase())m='الجيميلين مش زي بعض.';
  else if(ph&&!/^(01[0125]\d{8}|\+201[0125]\d{8})$/.test(ph))m='رقم الموبايل غير صحيح (مثال: 01012345678)، أو سيبه فاضي.';
  else if(!d.edu)m='اختار نوع التعليم (أزهر أو عام).';
  else if(!d.grade)m='اختار الصف الدراسي.';
  else if(!$('#trk').hidden&&!d.track)m='اختار الشعبة.';
  else if(!$('#sub').hidden&&!d.sub)m='اختار مسار البكالوريا.';
  else if((d.pw||'').length<8)m='كلمة السر لازم تكون 8 حروف أو أرقام على الأقل.';
  else if(d.pw!==d.pw2)m='كلمتين السر مش زي بعض.';
  else if(!d.ok)m='لازم توافق على شرط حفظ البيانات.';
  if(m){$('#e').textContent=m;return}
  const btn=f.querySelector('button.btn');btn.disabled=true;$('#e').textContent='جاري إنشاء الحساب...';
  const u={first:d.first.trim(),last:d.last.trim(),phone:ph,email:d.email.trim().toLowerCase(),edu:d.edu,grade:d.grade,track:d.track||'',sub:d.sub||''};
  let r;try{r=await SB.signUp(d.email,d.pw,{first_name:u.first,family_name:u.last,phone:ph,edu:d.edu,grade:d.grade,track:d.track||'',sub:d.sub||''});if(r.session)await SB.saveProfile(u)}catch(e){btn.disabled=false;$('#e').textContent=(e.code==='user_already_exists'||/already/i.test(e.message))?'الجيميل ده مسجل قبل كده. اضغط على تسجيل الدخول، ولو نسيت كلمة السر اضغط "نسيت كلمة السر".':(e.status===429||/rate_limit/.test(e.code||''))?'الإيميلات اللي بنبعتها وصلت للحد المسموح دلوقتي. جرّب تاني بعد ساعة.':'حصلت مشكلة في الاتصال، جرّب تاني.';return}
  if(!r.session)return pending(d.email.trim().toLowerCase());
  localStorage.setItem('ilm_user',JSON.stringify(u));
  app.innerHTML=`<div class="form" style="text-align:center"><h1>تمام، كل حاجة اتظبطت</h1><p>حسابك جاهز يا ${esc(d.first)}.</p><a class="btn" href="#/home">ادخل على الموقع</a></div>`;nav()}}
function login(){
 app.innerHTML=`<div class="hero"><h1>تسجيل الدخول</h1></div><form class="form" id="lf" novalidate><label>الجيميل<input name="email" type="email" required dir="ltr" autocomplete="email"></label><label>كلمة السر<input name="pw" type="password" required autocomplete="current-password" dir="ltr"></label><label class="chk"><input type="checkbox" name="rem" checked> فضّلني مسجّل دخول على الجهاز ده</label><div class="err" id="le" role="alert"></div><button class="btn full">دخول</button><p style="text-align:center"><a href="#/forgot">نسيت كلمة السر</a></p><p style="text-align:center"><a href="#/">معنديش حساب، إنشاء حساب</a></p></form>`;
 const f=$('#lf');f.onsubmit=async ev=>{ev.preventDefault();const em=f.email.value.trim().toLowerCase(),pw=f.pw.value;const b=f.querySelector('button');
  if(!/^\S+@\S+\.\S+$/.test(em)||!pw){$('#le').textContent='اكتب الجيميل وكلمة السر.';return}
  b.disabled=true;$('#le').textContent='جاري الدخول...';
  try{await SB.signIn(em,pw,f.rem.checked);const p=await SB.myProfile();if(!p)throw new Error('noprofile');localStorage.setItem('ilm_user',JSON.stringify(p));location.hash='#/home';route()}
  catch(e){b.disabled=false;if(e.code==='email_not_confirmed')return pending(em,true);$('#le').textContent=e.status===400?'الجيميل أو كلمة السر غلط. لو كتبت الجيميل غلط وقت التسجيل لازم تكتبه بنفس الغلطة.':e.status===429?'محاولات كتير، جرّب بعد شوية.':'حصلت مشكلة، جرّب تاني.'}}}
function home(){const u=user();const note=sessionStorage.getItem('ilm_note');sessionStorage.removeItem('ilm_note');app.innerHTML=(note?`<p class="ok" role="status">${esc(note)}</p>`:'')+`<div class="hero"><h1>أهلًا ${esc(u.first)}</h1><p>${[u.edu,u.grade,u.track,u.sub?BAC_TRACKS[u.sub]:''].filter(Boolean).map(esc).join(' - ')}</p></div>
 <div class="grid">${u.edu==='عام'?'':'<a class="tile" href="#/models"><b>النماذج الاسترشادية</b><span>نماذج الأزهر الرسمية لكل صف</span></a>'}<a class="tile" href="#/subjects"><b>المواد العادية</b><span>كل مواد الصف تنزلها أو تقراها</span></a><a class="tile" href="#/search"><b>بحث</b><span>في كل الكتب والنماذج مرة واحدة</span></a><a class="tile" href="#/favs"><b>المفضلة</b><span>الكتب اللي حفظتها</span></a><a class="tile" href="#/profile"><b>بياناتي</b><span>الصف والشعبة والجيميل وكلمة السر</span></a></div><section id="cont" aria-live="polite"></section>
 <div class="card" style="margin-top:18px"><p>عشان إحنا عارفين إن إنت بتلاقي صعوبات عشان تنزل الكتب، فوفرنا لكم موقع يسهل عليكم كل حاجة، وبإذن الله كل حاجة سهلة وبسيطة.</p><a class="btn" href="https://t.me/alasarjani" target="_blank" rel="noopener">قناتنا على تليجرام</a></div>`;
 SB.progRecent(3).then(r=>{const C=catalog(),L=r.map(p=>({p,x:C.byKey.get(p.item_key)})).filter(o=>o.x&&!o.x.ext);const c=$('#cont');if(!L.length||!c)return;c.innerHTML='<h2>كمّل من حيث وقفت</h2>'+L.map(o=>`<div class="row"><div><b>${esc(o.x.t)}</b><br><small>وقفت عند صفحة ${o.p.page} من ${o.p.total}</small></div><div class="acts"><a class="btn" href="${esc(o.x.href)}">كمّل القراءة</a></div></div>`).join('')}).catch(()=>{})}
function gradePick(kind){app.innerHTML=`<h1>${kind=='models'?'النماذج الاسترشادية':'المواد العادية'}</h1><p>اختار الصف:</p><div class="grid">${GRADES.map(g=>`<a class="tile" href="#/${kind}/${encodeURIComponent(g)}"><b>${g}</b><span>${kind=='models'?(g==AVAIL?'متاح (الترم الأول)':'قريبًا'):((user()&&user().edu==='عام'?window.GEN:window.BOOKS).some(b=>b.g==g)?'متاح':'قريبًا')}</span></a>`).join('')}</div>`}
function models(g){const E=window.EXAMS;
 if(g!==AVAIL){app.innerHTML=`<div class="crumb"><a href="#/models">النماذج</a> / ${esc(g)}</div><h1>${esc(g)}</h1><div class="soon">نماذج الصف ده لسه مترفعتش، قريبًا إن شاء الله.</div>`;return}
 const groups={};E.forEach(e=>(groups[e.g]=groups[e.g]||new Set()).add(e.s));
 app.innerHTML=`<div class="crumb"><a href="#/models">النماذج</a> / ${esc(g)} / الترم الأول</div><h1>${esc(g)} - الترم الأول</h1><input id="q" placeholder="ابحث عن مادة..." style="margin-bottom:16px">
 <div id="list">${Object.entries(groups).map(([k,v])=>`<section><h2>${esc(k)}</h2><div class="grid">${[...v].map(s=>`<a class="tile" href="#/subj/${encodeURIComponent(s)}" data-s="${esc(s)}"><b>${esc(s)}</b><span>${E.filter(e=>e.s==s).length} نماذج</span></a>`).join('')}</div></section>`).join('')}</div>`;
 $('#q').oninput=e=>{const q=e.target.value.trim();document.querySelectorAll('.tile[data-s]').forEach(t=>t.style.display=t.dataset.s.includes(q)?'':'none')}}
function subj(s){const L=window.EXAMS.filter(e=>e.s==s).sort((a,b)=>a.n-b.n);
 app.innerHTML=`<div class="crumb"><a href="#/models/${encodeURIComponent(AVAIL)}">الأول الثانوي</a> / ${esc(s)}</div><h1>${esc(s)}</h1>${L.map(e=>`<div class="row"><b>نموذج ${e.n}</b><span>${e.kb} ك.ب</span><div class="acts"><a class="btn" href="#/read/${e.f}/${encodeURIComponent(s)}/${e.n}">قراءة</a><a class="btn alt" href="pdf/${e.f}" download="${esc(s)} نموذج ${e.n}.pdf">تحميل PDF</a>${favBtn('e:'+e.f,s+' - نموذج '+e.n)}</div></div>`).join('')}`}
async function read(f,s,n){const bk=n===undefined;const plain=bk?s:s+' - نموذج '+n,key=(bk?'b:':'e:')+f;const ttl=esc(plain);
 app.innerHTML=`<div class="crumb"><a href="javascript:history.back()">رجوع</a></div><h1>${ttl}</h1><p><a class="btn alt" href="pdf/${f}" download>تحميل PDF</a> ${favBtn(key,plain)}</p><p id="rs" hidden><span id="rsm"></span> <button class="btn alt" id="rs1" type="button">ابدأ من أول الكتاب</button></p>
 <div class="pager"><button class="btn alt" id="nx">التالي ‹</button><span>صفحة <input id="pn" type="number" min="1" value="1" style="width:80px;display:inline"> من <b id="tp">-</b></span><button class="btn alt" id="pv">› السابق</button></div><div id="st" class="sr" role="status" aria-live="polite"></div><div id="viewer" aria-hidden="true">جاري التحميل...</div><article id="ptxt" lang="ar" dir="rtl" tabindex="-1" aria-label="نص الصفحة"></article>`;
 try{
  const art=$('#ptxt'),viewer=$('#viewer');
  let Q=null;try{Q=await (await fetch('txt/q.json')).json()}catch(e){}
  const cat=Q&&Q[f];let TXT=null;
  if(cat&&cat!=='img'&&cat!=='bad'){try{const r=await fetch('txt/'+f.replace(/\.pdf$/,'.json'));if(r.ok)TXT=await r.json()}catch(e){}}
  const L=TXT?(TXT.l==='en'?'en':'ar'):'ar';art.setAttribute('lang',L);art.setAttribute('dir',L==='en'?'ltr':'rtl');
  if(TXT)viewer.style.display='none';
  const blocked=cat==='img'||cat==='bad';
  let pdf=null;if(!TXT&&!blocked)pdf=await pdfjs.getDocument('pdf/'+f).promise;
  const total=TXT?TXT.p.length:(pdf?pdf.numPages:0);$('#tp').textContent=total||'-';
  let cur=1,busy=false,want=null,tm=null,hadProg=false,start=1;
  try{const pr=await SB.progGet(key);if(pr){hadProg=true;if(pr.page>1&&pr.page<=total)start=pr.page}}catch(e){}
  const save=i=>{if(i===1&&!hadProg)return;hadProg=true;clearTimeout(tm);tm=setTimeout(()=>SB.progSet(key,i,total).catch(()=>{}),900)};
  const pageHTML=i=>{const raw=TXT.p[i-1]||'';if(!raw.trim())return{html:'',has:false};let html='';
   for(const blk of raw.split('\n\n')){const b=blk.trim();if(!b)continue;html+=b.startsWith('# ')?'<h3>'+esc(b.slice(2))+'</h3>':'<p>'+esc(b)+'</p>'}
   return{html,has:true}};
  const pdfHTML=async i=>{const p=await pdf.getPage(i),w=Math.min(viewer.clientWidth-20,900),vp0=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.max(1,w/vp0.width)*(devicePixelRatio>1?1.5:1.2)});
   const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;viewer.textContent='';viewer.appendChild(c);viewer.scrollTop=0;
   const tc=await p.getTextContent();const lines=[];for(const it of tc.items){if(!it.str&&!it.hasEOL)continue;const y=Math.round(it.transform[5]);let l=lines.find(l=>Math.abs(l.y-y)<4);if(!l){l={y,h:it.height||0,p:[]};lines.push(l)}l.p.push({x:it.transform[4],s:it.str});if((it.height||0)>l.h)l.h=it.height}
   lines.sort((a,b)=>b.y-a.y);const hs=lines.map(l=>l.h).sort((a,b)=>a-b),med=hs[hs.length>>1]||10;
   const rows=lines.map(l=>({y:l.y,h:l.h,t:l.p.sort((a,b)=>b.x-a.x).map(q=>q.s).join(' ').replace(/\s+/g,' ').replace(/ا([أإآ])ل/g,'ال$1').trim()})).filter(r=>r.t);
   let html='',para='',py=null;const flush=()=>{if(para)html+='<p>'+esc(para)+'</p>';para=''};
   for(const r of rows){if(r.h>med*1.35&&r.t.length<90){flush();html+='<h3>'+esc(r.t)+'</h3>';py=null;continue}
    if(py!==null&&py-r.y>med*2.2)flush();para+=(para?' ':'')+r.t;py=r.y}
   flush();return{html,has:rows.length>0}};
  async function show(i){if(!document.contains(art))return;i=Math.max(1,Math.min(total,i|0||1));if(busy){want=i;return}busy=true;cur=i;$('#pn').value=i;save(i);
   let has=false,html='',bad=false;
   try{const r=TXT?pageHTML(i):await pdfHTML(i);has=r.has;html=r.html}catch(e){bad=true}
   let inner='';
   if(!TXT)inner='<h2 lang="ar" dir="rtl">صفحة '+i+' من '+total+'</h2>';
   else if(TXT.l==='en')inner='<h2 lang="ar" dir="rtl">صفحة '+i+' من '+total+'</h2>';
   else inner='<h2>صفحة '+i+' من '+total+'</h2>';
   if(bad)inner+='<p>تعذر استخراج نص الصفحة.</p>';
   else if(!has)inner+=TXT?'<p>الصفحة دي مفيهاش نص.</p>':'<p>الصفحة دي مفيهاش نص قابل للقراءة (صورة ممسوحة ضوئيًا).</p>';
   else inner+=html;
   art.innerHTML=inner;
   $('#st').textContent='صفحة '+i+' من '+total+(has?'':'، مفيهاش نص قابل للقراءة');
   busy=false;if(want){const x=want;want=null;show(x)}}
  if(!TXT){if(!document.contains(art))return;const pg=document.querySelector('.pager');if(pg)pg.style.display='none';viewer.style.display='none';
   art.innerHTML='<p class="note">الكتاب ده النص اللي جواه مش موثوق (صفحاته صور ممسوحة أو ترتيب الحروف فيه مقلوب)، فمش بنعرضه كنص عشان ما يتقريش غلط. تقدر تحمّل الـPDF من الزر اللي فوق وتقراه بالطريقة اللي تريحك.</p>'}
  $('#nx').onclick=()=>show(cur+1);$('#pv').onclick=()=>show(cur-1);$('#pn').onchange=e=>show(+e.target.value);if(TXT&&total)await show(start);
  if(start>1){$('#rs').hidden=false;const msg='كملنا من آخر صفحة وقفت عندها: صفحة '+start;$('#rsm').textContent=msg;say(msg);$('#rs1').onclick=()=>{$('#rs').hidden=true;show(1);$('#pn').focus()}}}
 catch(e){$('#ptxt').textContent='تعذر عرض الملف، جرّب التحميل.'}}
function genFilter(b,u){const i=GRADES.indexOf(b.g);if(i<4)return true;const s=b.t,tk=u.track||'';if(!tk)return true;
 const has=x=>s.includes(x);const M=has('الرياضيات'),CHEM=has('الكيمياء'),PHY=has('الفيزياء'),BIO=has('الأحياء'),HIS=s==='التاريخ',GEO=has('جغرافيا'),PSY=has('علم النفس'),STAT=has('الإحصاء');
 if(i===4){if(tk==='علمي')return !(GEO||PSY);if(tk==='أدبي')return !(CHEM||PHY);return true}
 if(tk==='علمي علوم')return !(M||STAT||HIS||GEO);
 if(tk==='علمي رياضة')return !(BIO||STAT||HIS||GEO);
 if(tk==='أدبي')return !(M||CHEM||PHY||BIO);return true}
function bacList(u){const sub=u.sub;return window.BAC.filter(b=>b.tr==='core'||b.tr===sub)}
function subjectsGen(g){const u0=user();const bac=u0&&u0.track==='بكالوريا'&&g===GRADES[4];
 if(bac){const L=bacList(u0);const sec={};
  app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)} (عام)</div><h1>${esc(g)} - بكالوريا</h1><p class="note">مسار: ${esc(BAC_TRACKS[u0.sub]||'')}. كتب البكالوريا المصرية 2026-2027 من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم. في المسار بتختار مادة واحدة من المواد التخصصية.</p><div id="bl">${L.map(b=>`<div class="row"><div><b>${esc(b.t)}</b><br><small>${b.tr==='core'?'مادة أساسية لكل المسارات':'مادة تخصصية'}</small></div><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${b.u}">فتح الكتاب</a>${favBtn('c:'+b.u,b.t)}</div></div>`).join('')}</div>`;return}
 const L=window.GEN.filter(b=>b.g==g&&(!u0||genFilter(b,u0)));
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)} (عام)</div><h1>${esc(g)} - تعليم عام${u0&&u0.track?' - '+esc(u0.track):''}</h1><p class="note">كتب الترم الأول <bdi dir="ltr">2026-2027</bdi> من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم. الفتح بيتم من موقع الوزارة نفسه.</p><input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><b>${esc(b.t)}</b><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${b.u}">فتح الكتاب</a>${favBtn('g:'+b.u,b.t)}</div></div>`).join('')}</div>`;
 $('#q').oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.includes(e.target.value.trim())?'':'none')}
function subjects(g){const u=user();if(u&&u.edu==='عام')return subjectsGen(g);const L=window.BOOKS.filter(b=>b.g==g);
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)}</div><h1>${esc(g)}</h1>`+(L.length?`<input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><div><b>${esc(b.t)}</b>${b.k=='English'?' <small>(English)</small>':''}<br><small>${b.kb>1024?(b.kb/1024).toFixed(1)+' م.ب':b.kb+' ك.ب'}</small></div><div class="acts">${b.ext?`<a class="btn" target="_blank" rel="noopener" href="${b.ext}">فتح من موقع الأزهر</a>`:`<a class="btn" href="#/readb/${b.f}/${encodeURIComponent(b.t)}">قراءة</a><a class="btn alt" href="pdf/${b.f}" download="${esc(b.t)}.pdf">تحميل PDF</a>`}${favBtn('b:'+b.f,b.t)}</div></div>`).join('')}</div>`:'<div class="soon">لسه مفيش كتب للصف ده.</div>');
 const q=$('#q');if(q)q.oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.toLowerCase().includes(e.target.value.trim().toLowerCase())?'':'none')}
function route(){const r=route0();Promise.resolve(r).then(bindFavs)}
function route0(){nav();const h=decodeURIComponent(location.hash.slice(2)).split('/');let u=user();if(u&&!SB.has()){localStorage.removeItem('ilm_user');u=null}
 if(h[0]==='newpass'&&SB.has())return newPass();
 if(!u&&h[0]==='forgot')return forgot();
 if(h[0]==='linkerr')return linkErr();
 if(!u&&h[0]==='login')return login();
 if(!u&&h[0]!=='')return location.hash='#/';
 if(!u)return signup();
 if(h[0]===''||h[0]==='home')return home();
 if(h[0]==='models')return h[1]?models(h[1]):gradePick('models');
 if(h[0]==='subjects')return h[1]?subjects(h[1]):gradePick('subjects');
 if(h[0]==='subj')return subj(h[1]);
 if(h[0]==='search')return searchPage();
 if(h[0]==='favs')return favsPage();
 if(h[0]==='profile')return profilePage();
 if(h[0]==='read')return read(h[1],h[2],h[3]);
 if(h[0]==='readb')return read(h[1],h[2]);home()}
addEventListener('hashchange',route);if(!authHash())route();
if(user()&&SB.has())SB.myProfile().then(p=>{if(!p)return;const o=JSON.stringify(user()),n=JSON.stringify(Object.assign({},p,{sub:subKey(p.sub)}));if(o!==n){localStorage.setItem('ilm_user',JSON.stringify(p));route()}}).catch(()=>{})
