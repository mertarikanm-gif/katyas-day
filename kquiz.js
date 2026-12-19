/* KQuiz — Katya, Mila'nın Quiz'ine soru yazar. Firestore: aile/mila-katya/sorular */
(function(){
'use strict';
const L={
 en:{title:'Questions for Mila',add:'New question',q:'Question',qph:'e.g. What colour is the sky?',kind:'Answer type',num:'Number',mc:'Choices',word:'Word / text',ans:'Correct answer',wrong:'Wrong choices (comma separated)',wph:'e.g. red, green, yellow',lang:'Read aloud in',save:'Add question',list:'Sent questions',wait:'Waiting',ok:'Correct',no:'Wrong',said:'Mila said',none:'No questions yet.',del:'Delete',need:'Please fill in the question and the answer.',numNeed:'The answer must be a number.',mcNeed:'Add at least one wrong choice.',err:'Could not save. Are you signed in?',hint:'Questions appear in Mila\'s app under Quiz → "Mama\'nın Soruları".'},
 ru:{title:'Вопросы для Милы',add:'Новый вопрос',q:'Вопрос',qph:'напр. Какого цвета небо?',kind:'Тип ответа',num:'Число',mc:'Варианты',word:'Слово / текст',ans:'Правильный ответ',wrong:'Неправильные варианты (через запятую)',wph:'напр. red, green, yellow',lang:'Читать вслух на',save:'Добавить вопрос',list:'Отправленные вопросы',wait:'Ждёт',ok:'Верно',no:'Неверно',said:'Мила ответила',none:'Пока нет вопросов.',del:'Удалить',need:'Заполните вопрос и ответ.',numNeed:'Ответ должен быть числом.',mcNeed:'Добавьте хотя бы один неправильный вариант.',err:'Не удалось сохранить. Вы вошли?',hint:'Вопросы появятся у Милы: Quiz → «Mama\'nın Soruları».'}
};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`
.kq{position:fixed;inset:0;z-index:300;background:var(--bg,#FBF7F4);color:var(--ink,#211D26);display:flex;flex-direction:column;font-family:inherit;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}
.kq[hidden]{display:none!important}
.kq *{box-sizing:border-box}
.kq button,.kq input,.kq select,.kq textarea{font:inherit;color:inherit}
.kq-h{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line,#ECE6E1)}
.kq-h b{flex:1;font-size:19px}
.kq-h button{width:40px;height:40px;border-radius:50%;border:0;background:var(--chip,#F3EEEA);font-size:22px}
.kq-b{flex:1;overflow-y:auto;padding:14px 16px 30px;-webkit-overflow-scrolling:touch}
.kq-card{background:var(--card,#fff);border:1px solid var(--line,#ECE6E1);border-radius:16px;padding:14px;margin-bottom:16px}
.kq label{display:block;font-size:13px;color:var(--ink2,#6E6875);margin:10px 0 4px}
.kq input,.kq textarea,.kq select{width:100%;border:1px solid var(--line,#ECE6E1);border-radius:10px;padding:10px 12px;background:var(--bg,#FBF7F4);font-size:16px}
.kq textarea{min-height:64px;resize:vertical}
.kq-seg{display:flex;gap:6px}.kq-seg button{flex:1;border:1px solid var(--line,#ECE6E1);background:var(--bg,#FBF7F4);border-radius:10px;padding:9px 6px;font-size:14px}
.kq-seg button.on{background:var(--accent,#D9667B);border-color:var(--accent,#D9667B);color:#fff}
.kq-save{margin-top:14px;width:100%;border:0;border-radius:12px;padding:13px;background:var(--accent,#D9667B);color:#fff!important;font-weight:700;font-size:16px}
.kq-msg{font-size:13px;color:var(--warn,#E0723C);min-height:18px;margin-top:6px}
.kq-hint{font-size:13px;color:var(--ink2,#6E6875);margin:0 0 12px}
.kq-it{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line,#ECE6E1)}
.kq-it:first-of-type{border-top:0}
.kq-it .t{flex:1;font-size:15px}.kq-it .t small{display:block;color:var(--ink2,#6E6875);font-size:12px;margin-top:3px}
.kq-st{font-size:12px;font-weight:700;border-radius:10px;padding:3px 8px;white-space:nowrap}
.kq-st.w{background:var(--chip,#F3EEEA);color:var(--ink2,#6E6875)}.kq-st.ok{background:color-mix(in srgb,var(--ok,#3FA27A) 18%,transparent);color:var(--ok,#3FA27A)}.kq-st.no{background:color-mix(in srgb,var(--warn,#E0723C) 18%,transparent);color:var(--warn,#E0723C)}
.kq-it .d{border:0;background:none;color:var(--ink3,#A9A3AF);font-size:13px;padding:2px 4px}
`;
const K={root:null,t:L.en,kind:'word',lang:'en',unsub:null,items:[]};
function ref(){return firebase.firestore().collection('aile').doc('mila-katya').collection('sorular')}
function build(){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
  const r=document.createElement('div');r.className='kq';r.hidden=true;document.body.appendChild(r);K.root=r;
  r.addEventListener('click',onClick)}
function render(){const t=K.t;
  K.root.innerHTML=`<div class="kq-h"><b>${t.title}</b><button data-k="close" aria-label="Close">×</button></div><div class="kq-b">
  <p class="kq-hint">${t.hint}</p>
  <div class="kq-card"><b>${t.add}</b>
   <label>${t.q}</label><textarea id="kqQ" placeholder="${esc(t.qph)}"></textarea>
   <label>${t.kind}</label><div class="kq-seg">${[['word',t.word],['num',t.num],['mc',t.mc]].map(([k,n])=>`<button data-kind="${k}" class="${K.kind===k?'on':''}">${n}</button>`).join('')}</div>
   <label>${t.ans}</label><input id="kqA" ${K.kind==='num'?'inputmode="numeric"':''} autocomplete="off">
   <div id="kqW" ${K.kind==='mc'?'':'hidden'}><label>${t.wrong}</label><input id="kqWr" placeholder="${esc(t.wph)}" autocomplete="off"></div>
   <label>${t.lang}</label><div class="kq-seg">${[['en','English'],['tr','Türkçe'],['ru','Русский']].map(([k,n])=>`<button data-lang="${k}" class="${K.lang===k?'on':''}">${n}</button>`).join('')}</div>
   <button class="kq-save" data-k="save">${t.save}</button><div class="kq-msg" id="kqMsg"></div>
  </div>
  <div class="kq-card"><b>${t.list}</b><div id="kqList"></div></div></div>`;
  list()}
function list(){const t=K.t,box=K.root.querySelector('#kqList');if(!box)return;
  box.innerHTML=K.items.length?K.items.map(d=>`<div class="kq-it"><div class="t">${esc(d.q)}<small>${esc(d.answer)}${d.kind==='mc'?' · '+esc((d.options||[]).join(', ')):''}${d.done&&!d.ok?` · ${t.said}: "${esc(d.given)}"`:''}</small></div><span class="kq-st ${d.done?(d.ok?'ok':'no'):'w'}">${d.done?(d.ok?t.ok:t.no):t.wait}</span><button class="d" data-del="${d.id}">${t.del}</button></div>`).join(''):`<p class="kq-hint">${t.none}</p>`}
function sub(){if(K.unsub)return;try{K.unsub=ref().orderBy('tsLocal','desc').limit(60).onSnapshot(s=>{K.items=s.docs.map(d=>Object.assign({id:d.id},d.data()));list()},()=>{})}catch(e){}}
async function save(){const t=K.t,msg=K.root.querySelector('#kqMsg');const q=K.root.querySelector('#kqQ').value.trim(),a=K.root.querySelector('#kqA').value.trim();
  if(!q||!a){msg.textContent=t.need;return}
  if(K.kind==='num'&&!/^\d{1,3}$/.test(a)){msg.textContent=t.numNeed;return}
  let options=[];if(K.kind==='mc'){options=K.root.querySelector('#kqWr').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,3);if(!options.length){msg.textContent=t.mcNeed;return}}
  try{await ref().add({q:q.slice(0,300),answer:a.slice(0,60),kind:K.kind,options,lang:K.lang,from:'katya',done:false,tsLocal:Date.now()});
    K.root.querySelector('#kqQ').value='';K.root.querySelector('#kqA').value='';const w=K.root.querySelector('#kqWr');if(w)w.value='';msg.textContent=''}catch(e){msg.textContent=t.err}}
function onClick(e){const x=e.target;
  const k=x.closest('[data-k]');if(k){if(k.dataset.k==='close')K.root.hidden=true;else if(k.dataset.k==='save')save();return}
  const kd=x.closest('[data-kind]');if(kd){const q=K.root.querySelector('#kqQ').value,a=K.root.querySelector('#kqA').value;K.kind=kd.dataset.kind;render();K.root.querySelector('#kqQ').value=q;K.root.querySelector('#kqA').value=a;return}
  const lg=x.closest('[data-lang]');if(lg){K.lang=lg.dataset.lang;K.root.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b===lg));return}
  const dl=x.closest('[data-del]');if(dl){ref().doc(dl.dataset.del).delete().catch(()=>{})}}
function open(lang){if(typeof firebase==='undefined')return;if(!K.root)build();K.t=L[lang]||L.en;render();K.root.hidden=false;sub()}
window.KQuiz={open};
})();
