(function(){
var U='https://xxoerabjaawihgxihwnr.supabase.co',K='sb_publishable_sygKqPwIsH-qW96xTFL0JQ_QwlNPQTB';
var st=document.createElement('style');st.id='mh';st.textContent='body{visibility:hidden}';document.head.appendChild(st);
var show=function(){var s=document.getElementById('mh');if(s)s.remove()};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var t=setTimeout(show,3000);
function view(j){
 var c=j.contact||'';
 document.title='العلم | الموقع في صيانة';
 document.body.innerHTML='<header class="top"><span class="brand"><span class="logo" aria-hidden="true">ع</span><b>العلم</b></span></header><main id="mt" style="max-width:640px;margin:24px auto;padding:0 14px"><div class="card"><h1 tabindex="-1" id="mh1">الموقع في صيانة دلوقتي</h1><p>'+esc(j.msg||'بنشتغل على تحسين الموقع، وهيرجع قريب إن شاء الله.')+'</p>'+(c?'<p>للتواصل معانا على الإيميل: <a href="mailto:'+esc(c)+'" dir="ltr">'+esc(c)+'</a></p>':'')+'</div>'
 +'<form class="form" id="cf" aria-label="ابعتلنا رسالة"><h2>ابعتلنا رسالة</h2><label>اسمك<input name="n" maxlength="100" autocomplete="name"></label><label>إيميلك عشان نرد عليك <small>(اختياري)</small><input name="e" type="email" dir="ltr" maxlength="200" autocomplete="email"></label><label>رسالتك<textarea name="m" rows="5" maxlength="2000" required></textarea></label><div class="err" id="cerr" role="alert"></div><div id="cok" role="status" aria-live="polite"></div><button class="btn full">إرسال</button></form></main>';
 var f=document.getElementById('cf');
 f.onsubmit=function(ev){ev.preventDefault();var er=document.getElementById('cerr'),ok=document.getElementById('cok');er.textContent='';ok.textContent='';
  if(f.m.value.trim().length<3){er.textContent='اكتب رسالتك الأول.';f.m.focus();return}
  var b=f.querySelector('button');b.disabled=true;
  fetch(U+'/functions/v1/send-mail',{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({action:'contact',name:f.n.value,email:f.e.value,msg:f.m.value})}).then(function(r){
   b.disabled=false;
   r.json().then(function(x){if(r.ok&&x.sent>0){ok.textContent='الرسالة اتبعتت. شكرًا ليك.';f.m.value=''}else{var e=x&&x.error||'';er.textContent=/busy/.test(e)?'رسايل كتير دلوقتي، جرّب بعد شوية.':/email/.test(e)?'الإيميل مش مكتوب صح.':'تعذر الإرسال، جرّب تاني.'}},function(){er.textContent='تعذر الإرسال، جرّب تاني.'})
  },function(){b.disabled=false;er.textContent='تعذر الإرسال، اتأكد من النت وجرّب تاني.'})};
 show();var h=document.getElementById('mh1');if(h)h.focus();
}
if(/[?&]maintpreview=1/.test(location.search)){clearTimeout(t);document.addEventListener('DOMContentLoaded',function(){view({on:true,msg:'',contact:'cbbbbbbbbb111@gmail.com'})});return}
fetch(U+'/rest/v1/rpc/site_status',{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).then(function(j){clearTimeout(t);if(j&&j.on)view(j);else show()},function(){clearTimeout(t);show()});
})();
