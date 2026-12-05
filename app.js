import * as pdfjs from './pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='./pdfjs/pdf.worker.min.mjs';
const $=s=>document.querySelector(s),app=$('#app');
const GRADES=['الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي','الأول الثانوي','الثاني الثانوي','الثالث الثانوي'];
const TRACKS=['علمي','أدبي','بكالوريا'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const user=()=>{try{return JSON.parse(localStorage.getItem('ilm_user'))}catch(e){return null}};
const BAC_TRACKS={med:'الطب وعلوم الحياة',eng:'الهندسة وعلوم الحاسب',biz:'الأعمال',arts:'الآداب والفنون'};
function trackOpts(edu,g){const i=GRADES.indexOf(g);if(i<3)return [];
 if(edu==='عام'){if(i===3)return [];if(i===4)return ['بكالوريا','علمي','أدبي'];return ['علمي علوم','علمي رياضة','أدبي']}
 if(edu==='أزهر'){if(i===3)return [];return ['علمي','أدبي']}return []}
function trackNote(edu,g){const i=GRADES.indexOf(g);if(i<3||!edu)return '';
 if(i===3)return edu==='عام'?'الصف الأول الثانوي مشترك للجميع، والاختيار بين البكالوريا والثانوية العامة بيتم في آخر السنة.':'الصف الأول الثانوي في الأزهر (نظام البكالوريا) مشترك للجميع وبدون شعب.';
 if(edu==='عام'&&i===5)return 'البكالوريا في الصف الثالث لسه مبدأتش السنة دي، فالشعب هنا علمي علوم وعلمي رياضة وأدبي.';return ''}
const AVAIL='الأول الثانوي';
function nav(){const u=user();$('#nav').innerHTML=u?`<span>أهلًا ${esc(u.first)}</span> <a href="#/" id="out" role="button">تسجيل الخروج</a>`:'';const o=$('#out');if(o)o.onclick=e=>{e.preventDefault();confirmOut(o)}}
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
 const fill=(sel,arr)=>{sel.innerHTML='<option value="">اختار</option>'+arr.map(x=>`<option>${x}</option>`).join('')};
 const upd=()=>{const o=trackOpts(f.edu.value,f.grade.value);$('#trk').hidden=!o.length;fill(f.track,o);$('#trknote').textContent=trackNote(f.edu.value,f.grade.value);upd2()};
 const upd2=()=>{const show=f.edu.value==='عام'&&f.grade.value===GRADES[4]&&f.track.value==='بكالوريا';$('#sub').hidden=!show;fill(f.sub,show?Object.values(BAC_TRACKS):[])};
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
  try{await SB.signUp(d.email,d.pw);await SB.saveProfile(u)}catch(e){btn.disabled=false;$('#e').textContent=(e.code==='user_already_exists'||/already/i.test(e.message))?'الجيميل ده مسجل قبل كده. اضغط على تسجيل الدخول.':(e.status===429||e.code==='over_request_rate_limit')?'محاولات كتير، جرّب بعد شوية.':'حصلت مشكلة في الاتصال، جرّب تاني.';return}
  localStorage.setItem('ilm_user',JSON.stringify(u));
  app.innerHTML=`<div class="form" style="text-align:center"><h1>تمام، كل حاجة اتظبطت ✔</h1><p>حسابك جاهز يا ${esc(d.first)}.</p><a class="btn" href="#/home">ادخل على الموقع</a></div>`;nav()}}
function login(){
 app.innerHTML=`<div class="hero"><h1>تسجيل الدخول</h1></div><form class="form" id="lf" novalidate><label>الجيميل<input name="email" type="email" required dir="ltr" autocomplete="email"></label><label>كلمة السر<input name="pw" type="password" required autocomplete="current-password" dir="ltr"></label><label class="chk"><input type="checkbox" name="rem" checked> فضّلني مسجّل دخول على الجهاز ده</label><div class="err" id="le" role="alert"></div><button class="btn full">دخول</button><p style="text-align:center"><a href="#/">معنديش حساب، إنشاء حساب</a></p></form>`;
 const f=$('#lf');f.onsubmit=async ev=>{ev.preventDefault();const em=f.email.value.trim().toLowerCase(),pw=f.pw.value;const b=f.querySelector('button');
  if(!/^\S+@\S+\.\S+$/.test(em)||!pw){$('#le').textContent='اكتب الجيميل وكلمة السر.';return}
  b.disabled=true;$('#le').textContent='جاري الدخول...';
  try{await SB.signIn(em,pw,f.rem.checked);const p=await SB.myProfile();if(!p)throw new Error('noprofile');localStorage.setItem('ilm_user',JSON.stringify(p));location.hash='#/home';route()}
  catch(e){b.disabled=false;$('#le').textContent=e.status===400?'الجيميل أو كلمة السر غلط. لو كتبت الجيميل غلط وقت التسجيل لازم تكتبه بنفس الغلطة.':e.status===429?'محاولات كتير، جرّب بعد شوية.':'حصلت مشكلة، جرّب تاني.'}}}
function home(){const u=user();app.innerHTML=`<div class="hero"><h1>أهلًا ${esc(u.first)}</h1><p>${[u.edu,u.grade,u.track,u.sub?BAC_TRACKS[u.sub]:''].filter(Boolean).map(esc).join(' - ')}</p></div>
 <div class="grid">${u.edu==='عام'?'':'<a class="tile" href="#/models"><b>📝 النماذج الاسترشادية</b><span>نماذج الأزهر الرسمية لكل صف</span></a>'}<a class="tile" href="#/subjects"><b>📚 المواد العادية</b><span>كل مواد الصف تنزلها أو تقراها</span></a></div>
 <div class="card" style="margin-top:18px"><p>عشان إحنا عارفين إن إنت بتلاقي صعوبات عشان تنزل الكتب، فوفرنا لكم موقع يسهل عليكم كل حاجة، وبإذن الله كل حاجة سهلة وبسيطة.</p><a class="btn" href="https://t.me/alasarjani" target="_blank" rel="noopener">قناتنا على تليجرام</a></div>`}
function gradePick(kind){app.innerHTML=`<h1>${kind=='models'?'النماذج الاسترشادية':'المواد العادية'}</h1><p>اختار الصف:</p><div class="grid">${GRADES.map(g=>`<a class="tile" href="#/${kind}/${encodeURIComponent(g)}"><b>${g}</b><span>${kind=='models'?(g==AVAIL?'متاح (الترم الأول)':'قريبًا'):((user()&&user().edu==='عام'?window.GEN:window.BOOKS).some(b=>b.g==g)?'متاح':'قريبًا')}</span></a>`).join('')}</div>`}
function models(g){const E=window.EXAMS;
 if(g!==AVAIL){app.innerHTML=`<div class="crumb"><a href="#/models">النماذج</a> / ${esc(g)}</div><h1>${esc(g)}</h1><div class="soon">نماذج الصف ده لسه مترفعتش، قريبًا إن شاء الله.</div>`;return}
 const groups={};E.forEach(e=>(groups[e.g]=groups[e.g]||new Set()).add(e.s));
 app.innerHTML=`<div class="crumb"><a href="#/models">النماذج</a> / ${esc(g)} / الترم الأول</div><h1>${esc(g)} - الترم الأول</h1><input id="q" placeholder="ابحث عن مادة..." style="margin-bottom:16px">
 <div id="list">${Object.entries(groups).map(([k,v])=>`<section><h2>${esc(k)}</h2><div class="grid">${[...v].map(s=>`<a class="tile" href="#/subj/${encodeURIComponent(s)}" data-s="${esc(s)}"><b>${esc(s)}</b><span>${E.filter(e=>e.s==s).length} نماذج</span></a>`).join('')}</div></section>`).join('')}</div>`;
 $('#q').oninput=e=>{const q=e.target.value.trim();document.querySelectorAll('.tile[data-s]').forEach(t=>t.style.display=t.dataset.s.includes(q)?'':'none')}}
function subj(s){const L=window.EXAMS.filter(e=>e.s==s).sort((a,b)=>a.n-b.n);
 app.innerHTML=`<div class="crumb"><a href="#/models/${encodeURIComponent(AVAIL)}">الأول الثانوي</a> / ${esc(s)}</div><h1>${esc(s)}</h1>${L.map(e=>`<div class="row"><b>نموذج ${e.n}</b><span>${e.kb} ك.ب</span><div class="acts"><a class="btn" href="#/read/${e.f}/${encodeURIComponent(s)}/${e.n}">قراءة</a><a class="btn alt" href="pdf/${e.f}" download="${esc(s)} نموذج ${e.n}.pdf">تحميل PDF</a></div></div>`).join('')}`}
async function read(f,s,n){const bk=n===undefined;const ttl=bk?esc(s):esc(s)+' - نموذج '+esc(n);
 app.innerHTML=`<div class="crumb"><a href="javascript:history.back()">رجوع</a></div><h1>${ttl}</h1><p><a class="btn alt" href="pdf/${f}" download>تحميل PDF</a></p>
 <div class="pager"><button class="btn alt" id="nx">التالي ‹</button><span>صفحة <input id="pn" type="number" min="1" value="1" style="width:80px;display:inline"> من <b id="tp">-</b></span><button class="btn alt" id="pv">› السابق</button></div><div id="st" class="sr" role="status" aria-live="polite"></div><div id="viewer" aria-hidden="true">جاري التحميل...</div><article id="ptxt" lang="ar" dir="rtl" tabindex="-1" aria-label="نص الصفحة"></article>`;
 try{const pdf=await pdfjs.getDocument('pdf/'+f).promise;$('#tp').textContent=pdf.numPages;const v=$('#viewer');let cur=1,busy=false,want=null;
 async function show(i){i=Math.max(1,Math.min(pdf.numPages,i|0||1));if(busy){want=i;return}busy=true;cur=i;$('#pn').value=i;
  const p=await pdf.getPage(i),w=Math.min(v.clientWidth-20,900),vp0=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.max(1,w/vp0.width)*(devicePixelRatio>1?1.5:1.2)});
  const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;v.textContent='';v.appendChild(c);v.scrollTop=0;
  try{const tc=await p.getTextContent();const lines=[];for(const it of tc.items){if(!it.str&&!it.hasEOL)continue;const y=Math.round(it.transform[5]);let l=lines.find(l=>Math.abs(l.y-y)<4);if(!l){l={y,h:it.height||0,p:[]};lines.push(l)}l.p.push({x:it.transform[4],s:it.str});if((it.height||0)>l.h)l.h=it.height}
   lines.sort((a,b)=>b.y-a.y);const hs=lines.map(l=>l.h).sort((a,b)=>a-b),med=hs[hs.length>>1]||10;
   const rows=lines.map(l=>({y:l.y,h:l.h,t:l.p.sort((a,b)=>b.x-a.x).map(q=>q.s).join(' ').replace(/\s+/g,' ').replace(/ا([أإآ])ل/g,'ال$1').trim()})).filter(r=>r.t);
   let html='',para='',py=null;const flush=()=>{if(para)html+='<p>'+esc(para)+'</p>';para=''};
   for(const r of rows){if(r.h>med*1.35&&r.t.length<90){flush();html+='<h3>'+esc(r.t)+'</h3>';py=null;continue}
    if(py!==null&&py-r.y>med*2.2)flush();para+=(para?' ':'')+r.t;py=r.y}
   flush();const has=rows.length>0;
   $('#ptxt').innerHTML=`<h2>صفحة ${i} من ${pdf.numPages}</h2>`+(has?html:'<p>الصفحة دي مفيهاش نص قابل للقراءة (صورة ممسوحة ضوئيًا).</p>');
   $('#st').textContent=`صفحة ${i} من ${pdf.numPages}`+(has?'':'، مفيهاش نص قابل للقراءة')}catch(e){$('#ptxt').textContent='تعذر استخراج نص الصفحة.'}
  busy=false;if(want){const x=want;want=null;show(x)}}
 $('#nx').onclick=()=>show(cur+1);$('#pv').onclick=()=>show(cur-1);$('#pn').onchange=e=>show(+e.target.value);show(1)}
 catch(e){$('#viewer').textContent='تعذر عرض الملف، جرّب التحميل.'}}
function genFilter(b,u){const i=GRADES.indexOf(b.g);if(i<4)return true;const s=b.t,tk=u.track||'';if(!tk)return true;
 const has=x=>s.includes(x);const M=has('الرياضيات'),CHEM=has('الكيمياء'),PHY=has('الفيزياء'),BIO=has('الأحياء'),HIS=s==='التاريخ',GEO=has('جغرافيا'),PSY=has('علم النفس'),STAT=has('الإحصاء');
 if(i===4){if(tk==='علمي')return !(GEO||PSY);if(tk==='أدبي')return !(CHEM||PHY);return true}
 if(tk==='علمي علوم')return !(M||STAT||HIS||GEO);
 if(tk==='علمي رياضة')return !(BIO||STAT||HIS||GEO);
 if(tk==='أدبي')return !(M||CHEM||PHY||BIO);return true}
function bacList(u){const sub=u.sub;return window.BAC.filter(b=>b.tr==='core'||b.tr===sub)}
function subjectsGen(g){const u0=user();const bac=u0&&u0.track==='بكالوريا'&&g===GRADES[4];
 if(bac){const L=bacList(u0);const sec={};
  app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)} (عام)</div><h1>${esc(g)} - بكالوريا</h1><p class="note">مسار: ${esc(BAC_TRACKS[u0.sub]||'')}. كتب البكالوريا المصرية 2026-2027 من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم. في المسار بتختار مادة واحدة من المواد التخصصية.</p><div id="bl">${L.map(b=>`<div class="row"><div><b>${esc(b.t)}</b><br><small>${b.tr==='core'?'مادة أساسية لكل المسارات':'مادة تخصصية'}</small></div><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${b.u}">فتح الكتاب</a></div></div>`).join('')}</div>`;return}
 const L=window.GEN.filter(b=>b.g==g&&(!u0||genFilter(b,u0)));
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)} (عام)</div><h1>${esc(g)} - تعليم عام${u0&&u0.track?' - '+esc(u0.track):''}</h1><p class="note">كتب الترم الأول <bdi dir="ltr">2026-2027</bdi> من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم. الفتح بيتم من موقع الوزارة نفسه.</p><input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><b>${esc(b.t)}</b><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${b.u}">فتح الكتاب</a></div></div>`).join('')}</div>`;
 $('#q').oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.includes(e.target.value.trim())?'':'none')}
function subjects(g){const u=user();if(u&&u.edu==='عام')return subjectsGen(g);const L=window.BOOKS.filter(b=>b.g==g);
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)}</div><h1>${esc(g)}</h1>`+(L.length?`<input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><div><b>${esc(b.t)}</b>${b.k=='English'?' <small>(English)</small>':''}<br><small>${b.kb>1024?(b.kb/1024).toFixed(1)+' م.ب':b.kb+' ك.ب'}</small></div><div class="acts">${b.ext?`<a class="btn" target="_blank" rel="noopener" href="${b.ext}">فتح من موقع الأزهر</a>`:`<a class="btn" href="#/readb/${b.f}/${encodeURIComponent(b.t)}">قراءة</a><a class="btn alt" href="pdf/${b.f}" download="${esc(b.t)}.pdf">تحميل PDF</a>`}</div></div>`).join('')}</div>`:'<div class="soon">لسه مفيش كتب للصف ده.</div>');
 const q=$('#q');if(q)q.oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.toLowerCase().includes(e.target.value.trim().toLowerCase())?'':'none')}
function route(){nav();const h=decodeURIComponent(location.hash.slice(2)).split('/');let u=user();if(u&&!SB.has()){localStorage.removeItem('ilm_user');u=null}
 if(!u&&h[0]==='login')return login();
 if(!u&&h[0]!=='')return location.hash='#/';
 if(!u)return signup();
 if(h[0]===''||h[0]==='home')return home();
 if(h[0]==='models')return h[1]?models(h[1]):gradePick('models');
 if(h[0]==='subjects')return h[1]?subjects(h[1]):gradePick('subjects');
 if(h[0]==='subj')return subj(h[1]);
 if(h[0]==='read')return read(h[1],h[2],h[3]);
 if(h[0]==='readb')return read(h[1],h[2]);home()}
addEventListener('hashchange',route);route();
