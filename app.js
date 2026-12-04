import * as pdfjs from './pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc='./pdfjs/pdf.worker.min.mjs';
const $=s=>document.querySelector(s),app=$('#app');
const GRADES=['الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي','الأول الثانوي','الثاني الثانوي','الثالث الثانوي'];
const TRACKS=['علمي','أدبي','بكالوريا'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const user=()=>{try{return JSON.parse(localStorage.getItem('ilm_user'))}catch(e){return null}};
const AVAIL='الأول الثانوي';
function nav(){const u=user();$('#nav').innerHTML=u?`<span>أهلًا ${esc(u.first)}</span> <a href="#/" id="out">خروج</a>`:'';const o=$('#out');if(o)o.onclick=()=>localStorage.removeItem('ilm_user')}
function signup(){
 app.innerHTML=`<div class="hero"><h1>أهلًا بيك في العلم</h1><p>نماذج الأزهر الاسترشادية ومواد المراحل الدراسية في مكان واحد، تتصفحها وتنزلها PDF وتقراها في الموقع.</p></div>
 <form class="form" id="f" novalidate><h2>إنشاء حساب</h2>
 <label>الاسم الأول<input name="first" required autocomplete="given-name"></label>
 <label>اسم العائلة<input name="last" required autocomplete="family-name"></label>
 <label>رقم الموبايل<input name="phone" required inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel"></label>
 <label>الجيميل <small>(اختياري، عشان نبعتلك لو في تحديثات)</small><input name="email" type="email" dir="ltr" autocomplete="email"></label>
 <label>نوع التعليم<select name="edu" required><option value="">اختار</option><option>أزهر</option><option>عام</option></select></label>
 <label>الصف الدراسي<select name="grade" required><option value="">اختار الصف</option>${GRADES.map(g=>`<option>${g}</option>`).join('')}</select></label>
 <div id="trk" hidden><label>الشعبة<select name="track"><option value="">اختار</option>${TRACKS.map(g=>`<option>${g}</option>`).join('')}</select></label></div>
 <div class="chk"><input type="checkbox" name="ok" id="ok"><label for="ok" style="margin:0;font-weight:400">موافق على حفظ بياناتي على جهازي لاستخدام الموقع. لو أنا أقل من 18 سنة فأنا آخدت موافقة ولي أمري.</label></div>
 <p style="font-size:13px;color:#555">ملحوظة: بياناتك بتتحفظ على جهازك بس ومش بتتبعت لأي سيرفر في النسخة دي.</p><div class="err" id="e"></div><button class="btn full">إنشاء حساب</button></form>`;
 const f=$('#f');f.grade.onchange=()=>{$('#trk').hidden=!GRADES.slice(4).includes(f.grade.value)||false;if($('#trk').hidden)f.track.value=''};
 f.onsubmit=ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(f));const ph=(d.phone||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s-]/g,'');let m='';
  if(!d.first.trim()||!d.last.trim())m='اكتب الاسم الأول واسم العائلة.';
  else if(!/^(01[0125]\d{8}|\+201[0125]\d{8})$/.test(ph))m='رقم الموبايل غير صحيح (مثال: 01012345678).';
  else if(d.email&&!/^\S+@\S+\.\S+$/.test(d.email))m='الجيميل غير صحيح.';
  else if(!d.edu)m='اختار نوع التعليم (أزهر أو عام).';
  else if(!d.grade)m='اختار الصف الدراسي.';
  else if(!$('#trk').hidden&&!d.track)m='اختار الشعبة.';
  else if(!d.ok)m='لازم توافق على شرط حفظ البيانات.';
  if(m){$('#e').textContent=m;return}
  localStorage.setItem('ilm_user',JSON.stringify({first:d.first.trim(),last:d.last.trim(),phone:ph,email:d.email||'',edu:d.edu,grade:d.grade,track:d.track||''}));
  app.innerHTML=`<div class="form" style="text-align:center"><h1>تمام، كل حاجة اتظبطت ✔</h1><p>حسابك جاهز يا ${esc(d.first)}.</p><a class="btn" href="#/home">ادخل على الموقع</a></div>`;nav()}}
function home(){const u=user();app.innerHTML=`<div class="hero"><h1>أهلًا ${esc(u.first)}</h1><p>${esc(u.edu||'')} - ${esc(u.grade)}${u.track?' - '+esc(u.track):''}</p></div>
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
 <div class="pager"><button class="btn alt" id="nx">التالي ‹</button><span>صفحة <input id="pn" type="number" min="1" value="1" style="width:80px;display:inline"> من <b id="tp">-</b></span><button class="btn alt" id="pv">› السابق</button></div><div id="viewer">جاري التحميل...</div>`;
 try{const pdf=await pdfjs.getDocument('pdf/'+f).promise;$('#tp').textContent=pdf.numPages;const v=$('#viewer');let cur=1,busy=false,want=null;
 async function show(i){i=Math.max(1,Math.min(pdf.numPages,i|0||1));if(busy){want=i;return}busy=true;cur=i;$('#pn').value=i;
  const p=await pdf.getPage(i),w=Math.min(v.clientWidth-20,900),vp0=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.max(1,w/vp0.width)*(devicePixelRatio>1?1.5:1.2)});
  const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;v.textContent='';v.appendChild(c);v.scrollTop=0;busy=false;if(want){const x=want;want=null;show(x)}}
 $('#nx').onclick=()=>show(cur+1);$('#pv').onclick=()=>show(cur-1);$('#pn').onchange=e=>show(+e.target.value);show(1)}
 catch(e){$('#viewer').textContent='تعذر عرض الملف، جرّب التحميل.'}}
function subjectsGen(g){const L=window.GEN.filter(b=>b.g==g);
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)} (عام)</div><h1>${esc(g)} - تعليم عام</h1><p class="note">كتب الترم الأول <bdi dir="ltr">2026-2027</bdi> من المكتبة الإلكترونية الرسمية لوزارة التربية والتعليم. الفتح بيتم من موقع الوزارة نفسه.</p><input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><b>${esc(b.t)}</b><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${b.u}">فتح الكتاب</a></div></div>`).join('')}</div>`;
 $('#q').oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.includes(e.target.value.trim())?'':'none')}
function subjects(g){const u=user();if(u&&u.edu==='عام')return subjectsGen(g);const L=window.BOOKS.filter(b=>b.g==g);
 app.innerHTML=`<div class="crumb"><a href="#/subjects">المواد</a> / ${esc(g)}</div><h1>${esc(g)}</h1>`+(L.length?`<input id="q" placeholder="ابحث عن كتاب..." style="margin-bottom:12px"><div id="bl">${L.map(b=>`<div class="row" data-t="${esc(b.t)}"><div><b>${esc(b.t)}</b>${b.k=='English'?' <small>(English)</small>':''}<br><small>${b.kb>1024?(b.kb/1024).toFixed(1)+' م.ب':b.kb+' ك.ب'}</small></div><div class="acts">${b.ext?`<a class="btn" target="_blank" rel="noopener" href="${b.ext}">فتح من موقع الأزهر</a>`:`<a class="btn" href="#/readb/${b.f}/${encodeURIComponent(b.t)}">قراءة</a><a class="btn alt" href="pdf/${b.f}" download="${esc(b.t)}.pdf">تحميل PDF</a>`}</div></div>`).join('')}</div>`:'<div class="soon">لسه مفيش كتب للصف ده.</div>');
 const q=$('#q');if(q)q.oninput=e=>document.querySelectorAll('#bl .row').forEach(r=>r.style.display=r.dataset.t.toLowerCase().includes(e.target.value.trim().toLowerCase())?'':'none')}
function route(){nav();const h=decodeURIComponent(location.hash.slice(2)).split('/'),u=user();
 if(!u&&h[0]!=='')return location.hash='#/';
 if(!u)return signup();
 if(h[0]===''||h[0]==='home')return home();
 if(h[0]==='models')return h[1]?models(h[1]):gradePick('models');
 if(h[0]==='subjects')return h[1]?subjects(h[1]):gradePick('subjects');
 if(h[0]==='subj')return subj(h[1]);
 if(h[0]==='read')return read(h[1],h[2],h[3]);
 if(h[0]==='readb')return read(h[1],h[2]);home()}
addEventListener('hashchange',route);route();
