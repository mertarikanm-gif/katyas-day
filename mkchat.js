/* MKChat — Mila ↔ Katya private chat (Firebase Firestore, compat SDK 10.x).
   Used by: Mila'nın Günü (me:'mila', lang:'en', kid theme) and Katya's Day (me:'katya', lang:'ru'|'en').
   Data: aile/mila-katya (meta: seen_mila, seen_katya)
         aile/mila-katya/mesajlar/{id}  {from, type:text|sticker|voice|photo|draw, text, sticker, mediaId, thumb, dur, tsLocal, ts}
         aile/mila-katya/medya/{id}     {data (data: URL), mime}
   Media is stored inside Firestore (no Storage bucket needed): photos ≤1280px JPEG, voice ≤30 s. */
(function(){
'use strict';
const L={
  en:{title:'Mama',titleK:'Mila',type:'Write a message…',send:'Send',stickers:'Stickers',rec:'Recording…',tapStop:'Tap to send',
      draw:'Draw',clear:'Clear',undo:'Undo',eraser:'Eraser',sendDraw:'Send drawing',cancel:'Cancel',del:'Delete this message?',yes:'Delete',no:'Keep',
      signin:'Ask a grown-up to sign in (Settings → Messages).',signinK:'Sign in to Katya’s Day to use the chat.',
      empty:'Say hello! Send a sticker, a voice message or a drawing.',big:'This is too big to send.',noMic:'The microphone is not allowed.',
      today:'Today',yesterday:'Yesterday',fxTitle:'Pick a funny voice',sendV:'Send',delV:'Delete',fx_normal:'Normal',fx_robot:'Robot',fx_deep:'Deep voice',fx_high:'Squeaky',fx_chip:'Chipmunk',fx_monster:'Monster',fx_echo:'Echo',voice:'Voice message',photo:'Photo',drawing:'Drawing',err:'Could not send. Check the internet.',loading:'Loading…'},
  ru:{title:'Мама',titleK:'Мила',type:'Сообщение…',send:'Отправить',stickers:'Стикеры',rec:'Запись…',tapStop:'Нажми, чтобы отправить',
      draw:'Рисовать',clear:'Очистить',undo:'Назад',eraser:'Ластик',sendDraw:'Отправить рисунок',cancel:'Отмена',del:'Удалить сообщение?',yes:'Удалить',no:'Оставить',
      signin:'Попроси взрослого войти (Настройки → Сообщения).',signinK:'Войдите в Katya’s Day, чтобы открыть чат.',
      empty:'Напишите Миле! Стикер, голосовое или рисунок.',big:'Слишком большой файл.',noMic:'Нет доступа к микрофону.',
      today:'Сегодня',yesterday:'Вчера',fxTitle:'Выбери смешной голос',sendV:'Отправить',delV:'Удалить',fx_normal:'Обычный',fx_robot:'Робот',fx_deep:'Низкий',fx_high:'Писклявый',fx_chip:'Бурундук',fx_monster:'Монстр',fx_echo:'Эхо',voice:'Голосовое',photo:'Фото',drawing:'Рисунок',err:'Не отправилось. Проверьте интернет.',loading:'Загрузка…'}
};
/* original sticker set (viewBox 0 0 100 100) */
const ST={
 heart:'<path d="M50 88C18 66 6 48 6 32a20 20 0 0 1 44-8 20 20 0 0 1 44 8c0 16-12 34-44 56z" fill="#E8435A"/><path d="M24 26a10 10 0 0 1 12-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>',
 hearts:'<path d="M36 80C12 63 4 50 4 38a14 14 0 0 1 32-6 14 14 0 0 1 32 6c0 12-8 25-32 42z" fill="#FF8FA3"/><path d="M66 70C46 56 40 45 40 36a12 12 0 0 1 26-5 12 12 0 0 1 26 5c0 9-6 20-26 34z" fill="#E8435A"/>',
 star:'<path d="M50 6l12.6 27.8 30.4 3.2-22.8 20.4 6.6 29.9L50 72 23.2 87.3l6.6-29.9L7 37l30.4-3.2z" fill="#FFC531" stroke="#E9A100" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="48" r="4" fill="#5A3B00"/><circle cx="60" cy="48" r="4" fill="#5A3B00"/><path d="M40 60q10 8 20 0" stroke="#5A3B00" stroke-width="4" fill="none" stroke-linecap="round"/>',
 smile:'<circle cx="50" cy="50" r="42" fill="#FFD84D" stroke="#E9A100" stroke-width="3"/><circle cx="36" cy="42" r="6" fill="#4A3000"/><circle cx="64" cy="42" r="6" fill="#4A3000"/><path d="M30 60q20 20 40 0" stroke="#4A3000" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="26" cy="58" r="6" fill="#FF8FA3" opacity=".6"/><circle cx="74" cy="58" r="6" fill="#FF8FA3" opacity=".6"/>',
 laugh:'<circle cx="50" cy="50" r="42" fill="#FFD84D" stroke="#E9A100" stroke-width="3"/><path d="M28 40q8-8 16 0M56 40q8-8 16 0" stroke="#4A3000" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 54h48q-4 26-24 26T26 54z" fill="#4A3000"/><path d="M34 70q16 10 32 0" fill="#FF7A8A"/>',
 miss:'<circle cx="50" cy="50" r="42" fill="#FFD84D" stroke="#E9A100" stroke-width="3"/><circle cx="36" cy="44" r="5" fill="#4A3000"/><circle cx="64" cy="44" r="5" fill="#4A3000"/><path d="M36 70q14-10 28 0" stroke="#4A3000" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M33 52q-3 8 0 12q3-4 0-12z" fill="#5BB6F0"/><path d="M76 20C70 16 66 12 66 8a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-4 8-6 12z" fill="#E8435A"/>',
 night:'<path d="M60 8a40 40 0 1 0 32 52A32 32 0 0 1 60 8z" fill="#FFE27A" stroke="#E9C14A" stroke-width="3"/><path d="M42 52q5 4 10 0" stroke="#5A4400" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 50q5 4 10 0" stroke="#5A4400" stroke-width="4" fill="none" stroke-linecap="round"/><text x="70" y="34" font-size="16" font-weight="700" fill="#7B62C0" font-family="sans-serif">z</text><text x="80" y="22" font-size="12" font-weight="700" fill="#7B62C0" font-family="sans-serif">z</text>',
 sun:'<g stroke="#F2A33A" stroke-width="6" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>`<line x1="50" y1="6" x2="50" y2="16" transform="rotate(${a} 50 50)"/>`).join('')+'</g><circle cx="50" cy="50" r="27" fill="#FFD84D"/><circle cx="41" cy="46" r="3.5" fill="#5A3B00"/><circle cx="59" cy="46" r="3.5" fill="#5A3B00"/><path d="M40 57q10 8 20 0" stroke="#5A3B00" stroke-width="4" fill="none" stroke-linecap="round"/>',
 flower:[0,72,144,216,288].map(a=>`<circle cx="${50+Math.cos(a*Math.PI/180-Math.PI/2)*22}" cy="${44+Math.sin(a*Math.PI/180-Math.PI/2)*22}" r="17" fill="#FF8FC0"/>`).join('')+'<path d="M50 62v34" stroke="#4E9E5E" stroke-width="6"/><path d="M50 84q-16-2-20-14q14 0 20 12" fill="#6CBB7A"/><circle cx="50" cy="44" r="13" fill="#FFC531"/>',
 rainbow:['#F7A1A8','#FFC98B','#FFE88A','#B7E4A8','#A8D4F5','#C9B4F0'].map((c,i)=>`<path d="M${10+i*6} 74A${40-i*6} ${40-i*6} 0 0 1 ${90-i*6} 74" fill="none" stroke="${c}" stroke-width="6.5"/>`).join('')+'<g fill="#fff"><circle cx="16" cy="78" r="10"/><circle cx="28" cy="80" r="8"/><circle cx="84" cy="78" r="10"/><circle cx="72" cy="80" r="8"/></g>',
 cat:'<path d="M18 40L22 10l20 18h16l20-18 4 30v20c0 18-14 30-32 30S18 78 18 60z" fill="#F6B26B" stroke="#C97A2E" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="54" r="5" fill="#3B2430"/><circle cx="62" cy="54" r="5" fill="#3B2430"/><path d="M46 64l4 4 4-4z" fill="#E8435A"/><path d="M50 68q-6 6-12 2M50 68q6 6 12 2" stroke="#3B2430" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 60h18M8 68l18-3M92 60H74M92 68l-18-3" stroke="#C97A2E" stroke-width="2"/>',
 gift:'<rect x="14" y="40" width="72" height="50" rx="6" fill="#8E5CD9"/><rect x="8" y="30" width="84" height="16" rx="5" fill="#A87BE6"/><rect x="44" y="30" width="12" height="60" fill="#FFC531"/><path d="M50 30C40 12 22 16 28 26s22 4 22 4zM50 30c10-18 28-14 22-4s-22 4-22 4z" fill="#FFC531"/>'
};
const ORDER=['heart','hearts','star','smile','laugh','miss','night','sun','flower','rainbow','cat','gift'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(k,cls)=>`<svg class="${cls||''}" viewBox="0 0 100 100">${ST[k]||ST.heart}</svg>`;
const ico={
 sticker:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="16" cy="16" r="12"/><circle cx="11.5" cy="13" r="1.4" fill="currentColor"/><circle cx="20.5" cy="13" r="1.4" fill="currentColor"/><path d="M10.5 19q5.5 5 11 0"/></svg>',
 mic:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="11" y="4" width="10" height="17" rx="5"/><path d="M7 15a9 9 0 0 0 18 0M16 24v4"/></svg>',
 cam:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M4 10h6l2-4h8l2 4h6v16H4z"/><circle cx="16" cy="17" r="5"/></svg>',
 draw:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 26l2-7L21 6l5 5L13 24z"/><path d="M18 9l5 5"/></svg>',
 send:'<svg viewBox="0 0 32 32" fill="currentColor"><path d="M4 15L28 4 21 28l-4-10z"/></svg>',
 play:'<svg viewBox="0 0 32 32" fill="currentColor"><path d="M10 6l16 10-16 10z"/></svg>',
 pause:'<svg viewBox="0 0 32 32" fill="currentColor"><rect x="8" y="6" width="6" height="20" rx="1.5"/><rect x="18" y="6" width="6" height="20" rx="1.5"/></svg>',
 close:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 8l16 16M24 8L8 24"/></svg>'
};

const CSS=`
.mkc{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;background:var(--mkc-bg);color:var(--mkc-ink);font-family:var(--mkc-font);
 padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
.mkc[hidden],.mkc [hidden]{display:none!important}
.mkc *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.mkc button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.mkc-h{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--mkc-line);background:var(--mkc-bar)}
.mkc-h .av{width:44px;height:44px;border-radius:50%;background:var(--mkc-me);display:grid;place-items:center;color:#fff;font-weight:700;font-size:20px;flex:none}
.mkc-h b{font-size:var(--mkc-hs);flex:1;font-family:var(--mkc-hfont)}
.mkc-h .x{width:44px;height:44px;border-radius:50%;background:var(--mkc-chip);display:grid;place-items:center}
.mkc-h .x svg{width:20px;height:20px}
.mkc-h .x.q{width:auto;border-radius:22px;padding:0 16px;font-weight:700;font-size:15px}
.mkc-list{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px 8px;display:flex;flex-direction:column;gap:6px}
.mkc-day{align-self:center;font-size:13px;color:var(--mkc-soft);background:var(--mkc-chip);padding:3px 12px;border-radius:12px;margin:8px 0 4px}
.mkc-m{max-width:min(72%,520px);display:flex;flex-direction:column;align-self:flex-start}
.mkc-m.me{align-self:flex-end;align-items:flex-end}
.mkc-b{background:var(--mkc-other);color:var(--mkc-otherInk);padding:10px 14px;border-radius:20px 20px 20px 6px;font-size:var(--mkc-fs);line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
.mkc-m.me .mkc-b{background:var(--mkc-me);color:#fff;border-radius:20px 20px 6px 20px}
.mkc-t{font-size:11.5px;color:var(--mkc-soft);margin:2px 8px 0}
.mkc-st{width:var(--mkc-sts);height:var(--mkc-sts);display:block}
.mkc-img{display:block;max-width:min(100%,320px);max-height:300px;border-radius:16px;border:3px solid var(--mkc-other);background:#fff}
.mkc-m.me .mkc-img{border-color:var(--mkc-me)}
.mkc-v{display:flex;align-items:center;gap:10px;min-width:190px}
.mkc-v .pb{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.28);display:grid;place-items:center;flex:none}
.mkc-m:not(.me) .mkc-v .pb{background:var(--mkc-me);color:#fff}
.mkc-v .pb svg{width:18px;height:18px}
.mkc-v .wave{flex:1;display:flex;align-items:center;gap:3px;height:28px}
.mkc-v .wave i{flex:1;background:currentColor;opacity:.55;border-radius:2px}
.mkc-v .d{font-size:13px;opacity:.85;min-width:34px;text-align:right}
.mkc-empty{margin:auto;text-align:center;color:var(--mkc-soft);font-size:var(--mkc-fs);max-width:360px;padding:20px}
.mkc-empty svg{width:96px;height:96px;display:block;margin:0 auto 10px}
.mkc-bar{padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--mkc-line);background:var(--mkc-bar);display:flex;align-items:flex-end;gap:8px}
.mkc-tool{width:var(--mkc-btn);height:var(--mkc-btn);border-radius:50%;background:var(--mkc-chip);display:grid;place-items:center;flex:none;color:var(--mkc-tool)}
.mkc-tool svg{width:55%;height:55%}
.mkc-tool.on{background:var(--mkc-me);color:#fff}
.mkc-in{flex:1;min-width:0;border:2px solid var(--mkc-line);border-radius:22px;padding:10px 14px;font:inherit;font-size:var(--mkc-fs);background:var(--mkc-input);color:var(--mkc-ink);resize:none;max-height:120px;outline:none;line-height:1.3}
.mkc-send{background:var(--mkc-me);color:#fff}
.mkc-pan{border-top:1px solid var(--mkc-line);background:var(--mkc-bar);padding:10px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--mkc-pk),1fr));gap:8px;max-height:40vh;overflow-y:auto}
.mkc-pan[hidden]{display:none}
.mkc-pan button{aspect-ratio:1;border-radius:16px;background:var(--mkc-chip);padding:8px}
.mkc-pan button:active{transform:scale(.92)}
.mkc-pan svg{width:100%;height:100%}
.mkc-kb{border-top:1px solid var(--mkc-line);background:var(--mkc-bar);padding:8px 8px calc(8px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;user-select:none;-webkit-user-select:none}
.mkc-kb .r{display:flex;gap:5px;justify-content:center}
.mkc-kb button{flex:1 1 0;max-width:72px;height:var(--mkc-key);border-radius:10px;background:var(--mkc-input);border:1px solid var(--mkc-line);font-size:calc(var(--mkc-key) * .45);font-weight:600;color:var(--mkc-ink);box-shadow:0 2px 0 var(--mkc-line);touch-action:manipulation}
.mkc-kb button:active{transform:translateY(2px);box-shadow:none;background:var(--mkc-chip)}
.mkc-kb .w{max-width:none;flex:5 1 0}
.mkc-kb .f{max-width:110px;flex:1.6 1 0;background:var(--mkc-chip);font-size:calc(var(--mkc-key) * .36)}
.mkc-kb .f.on{background:var(--mkc-me);color:#fff}
.mkc-tool.kbt{font-weight:800;font-size:calc(var(--mkc-btn) * .3);letter-spacing:-.02em}
.mkc-vr{border-top:1px solid var(--mkc-line);background:var(--mkc-bar);padding:12px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
.mkc-vr b{font-family:var(--mkc-hfont);font-size:calc(var(--mkc-fs) * 1.05)}
.mkc-vr .fx{display:flex;flex-wrap:wrap;gap:8px}
.mkc-vr .fx button{padding:10px 16px;border-radius:999px;background:var(--mkc-chip);font-weight:700;font-size:calc(var(--mkc-fs) * .85);display:flex;align-items:center;gap:8px}
.mkc-vr .fx button svg{width:22px;height:22px}
.mkc-vr .fx button.on{background:var(--mkc-me);color:#fff}
.mkc-vr .act{display:flex;gap:10px;align-items:center}
.mkc-vr .act button{padding:12px 20px;border-radius:16px;font-weight:700;font-size:var(--mkc-fs)}
.mkc-vr .pv{width:calc(var(--mkc-btn) * 1.1);height:calc(var(--mkc-btn) * 1.1);border-radius:50%;background:var(--mkc-me);color:#fff;display:grid;place-items:center;padding:0!important}
.mkc-vr .pv svg{width:40%;height:40%}
.mkc-vr .del{background:var(--mkc-chip)}
.mkc-vr .snd{background:var(--mkc-me);color:#fff;margin-left:auto}
.mkc-fxl{font-size:12px;font-weight:700;opacity:.85;margin-left:4px;white-space:nowrap}
.mkc-rec{display:flex;align-items:center;gap:12px;flex:1;font-size:var(--mkc-fs);color:#E0454F;font-weight:700}
.mkc-rec i{width:14px;height:14px;border-radius:50%;background:#E0454F;animation:mkcp 1s infinite}
@keyframes mkcp{50%{opacity:.3}}
.mkc-mic-on{background:#E0454F!important;color:#fff!important;animation:mkcp 1.2s infinite}
.mkc-ov{position:fixed;inset:0;z-index:210;background:rgba(0,0,0,.86);display:grid;place-items:center;padding:16px}
.mkc-ov[hidden]{display:none}
.mkc-ov img{max-width:100%;max-height:88vh;border-radius:12px;background:#fff}
.mkc-dr{position:fixed;inset:0;z-index:210;background:var(--mkc-bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
.mkc-dr[hidden]{display:none}
.mkc-dr .tb{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--mkc-line);background:var(--mkc-bar)}
.mkc-dr .sw{width:38px;height:38px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px var(--mkc-line)}
.mkc-dr .sw.on{box-shadow:0 0 0 3px var(--mkc-ink)}
.mkc-dr .sz{width:42px;height:42px;border-radius:12px;background:var(--mkc-chip);display:grid;place-items:center}
.mkc-dr .sz.on{background:var(--mkc-ink);color:var(--mkc-bg)}
.mkc-dr .sz i{display:block;border-radius:50%;background:currentColor}
.mkc-dr .act{padding:9px 14px;border-radius:14px;background:var(--mkc-chip);font-weight:700}
.mkc-dr .act.er{display:inline-flex;align-items:center;gap:6px}.mkc-dr .act.er.on{background:var(--mkc-ink);color:var(--mkc-bg)}
.mkc-dr .ersz{display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:14px;background:var(--mkc-chip)}.mkc-dr .ersz[hidden]{display:inline-flex;visibility:hidden}
.mkc-dr .ersz i{display:block;border-radius:50%;border:2px solid currentColor}.mkc-dr .ersz .s{width:8px;height:8px}.mkc-dr .ersz .l{width:22px;height:22px}.mkc-dr .ersz input{width:120px}
.mkc-ring{position:fixed;left:0;top:0;z-index:400;border:2.5px solid #3B2430;border-radius:50%;background:rgba(255,255,255,.35);box-shadow:0 0 0 2px rgba(255,255,255,.8);pointer-events:none;display:none}
.mkc-dr .act.main{background:var(--mkc-me);color:#fff}
.mkc-dr .cv{flex:1;display:grid;place-items:center;padding:12px;min-height:0}
.mkc-dr canvas{background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,.15);touch-action:none;max-width:100%;max-height:100%}
.mkc-ask{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:220;background:var(--mkc-ink);color:var(--mkc-bg);border-radius:18px;padding:12px 14px;display:flex;align-items:center;gap:10px;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.mkc-ask button{padding:8px 12px;border-radius:12px;font-weight:700}
.mkc-ask .y{background:#E0454F;color:#fff}
.mkc-toast{position:fixed;left:50%;top:calc(80px + env(safe-area-inset-top));transform:translateX(-50%);z-index:230;background:#E0454F;color:#fff;border-radius:14px;padding:10px 16px;font-size:15px}
`;
const THEMES={
 kid:{'--mkc-bg':'#FFF4F6','--mkc-bar':'#FFFFFF','--mkc-ink':'#3B2430','--mkc-soft':'#8A6874','--mkc-line':'#F3C4CD','--mkc-chip':'#FFE3E8','--mkc-me':'#E8435A','--mkc-other':'#FFFFFF','--mkc-otherInk':'#3B2430','--mkc-input':'#fff','--mkc-tool':'#E8435A',
      '--mkc-font':'Andika,"Trebuchet MS",sans-serif','--mkc-hfont':'Grandstander,Andika,sans-serif','--mkc-fs':'20px','--mkc-hs':'26px','--mkc-btn':'58px','--mkc-sts':'130px','--mkc-pk':'92px','--mkc-key':'54px'},
 kidNight:{'--mkc-bg':'#14183D','--mkc-bar':'#1E2347','--mkc-ink':'#F6F3FC','--mkc-soft':'#B9B3D6','--mkc-line':'#3A4080','--mkc-chip':'#2A3060','--mkc-me':'#E8435A','--mkc-other':'#2E3470','--mkc-otherInk':'#fff','--mkc-input':'#262B52','--mkc-tool':'#FF8FA3'},
 app:{'--mkc-bg':'var(--bg,#F2F2F7)','--mkc-bar':'var(--card,#fff)','--mkc-ink':'var(--ink,#111)','--mkc-soft':'var(--ink3,#8a8a8e)','--mkc-line':'color-mix(in srgb,var(--ink,#000) 12%,transparent)','--mkc-chip':'var(--chip,#ececf0)','--mkc-me':'var(--accent,#E0457B)','--mkc-other':'var(--card,#fff)','--mkc-otherInk':'var(--ink,#111)','--mkc-input':'var(--card,#fff)','--mkc-tool':'var(--accent,#E0457B)',
      '--mkc-font':'-apple-system,system-ui,sans-serif','--mkc-hfont':'-apple-system,system-ui,sans-serif','--mkc-fs':'16.5px','--mkc-hs':'20px','--mkc-btn':'44px','--mkc-sts':'110px','--mkc-pk':'72px','--mkc-key':'44px'}
};

const C={o:null,t:null,db:null,base:null,user:null,msgs:[],meta:{},unsubs:[],open:false,media:{},audio:null,playing:null,rec:null,root:null,lastSeenWrite:0};
const $=s=>C.root.querySelector(s);
const otherOf=me=>me==='mila'?'katya':'mila';

function fmtTime(ms){const d=new Date(ms);return d.getHours().toString().padStart(2,'0')+':'+d.getMinutes().toString().padStart(2,'0')}
function dayLabel(ms){const d=new Date(ms),n=new Date();const a=new Date(d.getFullYear(),d.getMonth(),d.getDate()),b=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  const diff=Math.round((b-a)/864e5);if(diff===0)return C.t.today;if(diff===1)return C.t.yesterday;return d.toLocaleDateString(C.o.lang==='ru'?'ru-RU':'en-GB',{day:'numeric',month:'long'})}
function toast(m){const e=document.createElement('div');e.className='mkc-toast';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
const blobToURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
function canvasURL(cv,max,q){const k=Math.min(1,max/Math.max(cv.width,cv.height));const c=document.createElement('canvas');c.width=Math.round(cv.width*k);c.height=Math.round(cv.height*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}

function build(){
  if(!document.getElementById('mkc-css')){const s=document.createElement('style');s.id='mkc-css';s.textContent=CSS;document.head.appendChild(s)}
  const r=document.createElement('div');r.className='mkc';r.hidden=true;C.root=r;
  const title=C.o.me==='mila'?C.t.title:C.t.titleK;
  r.innerHTML=`<div class="mkc-h"><span class="av">${esc(title.charAt(0))}</span><b>${esc(title)}</b>${C.o.me==='katya'?`<button class="x q" data-a="kquiz" aria-label="Quiz">${C.t.quizBtn||'Quiz'}</button>`:''}<button class="x" data-a="close" aria-label="Close">${ico.close}</button></div>
   <div class="mkc-list" id="mkcList"></div>
   <div class="mkc-pan" id="mkcPan" hidden>${ORDER.map(k=>`<button data-st="${k}" aria-label="${k}">${svg(k)}</button>`).join('')}</div>
   <div class="mkc-bar" id="mkcBar">
     <button class="mkc-tool" data-a="stickers" aria-label="${esc(C.t.stickers)}">${ico.sticker}</button>
     <button class="mkc-tool" data-a="mic" aria-label="Voice">${ico.mic}</button>
     <label class="mkc-tool" aria-label="Photo">${ico.cam}<input type="file" accept="image/*" id="mkcFile" style="display:none"></label>
     <button class="mkc-tool" data-a="draw" aria-label="${esc(C.t.draw)}">${ico.draw}</button>
     ${C.o.ruKeyboard?'<button class="mkc-tool kbt" data-a="kb" aria-label="Russian keyboard">АБВ</button>':''}
     <span class="mkc-rec" id="mkcRec" hidden style="display:none"><i></i><span id="mkcRecT">0:00</span> ${esc(C.t.tapStop)}</span>
     <textarea class="mkc-in" id="mkcIn" rows="1" placeholder="${esc(C.t.type)}"></textarea>
     <button class="mkc-tool mkc-send" data-a="send" aria-label="${esc(C.t.send)}">${ico.send}</button>
   </div>
   <div class="mkc-kb" id="mkcKb" hidden></div>
   <div class="mkc-vr" id="mkcVr" hidden></div>
   <div class="mkc-ov" id="mkcView" hidden><img alt=""></div>
   <div class="mkc-dr" id="mkcDraw" hidden><div class="tb" id="mkcDrTb"></div><div class="cv"><canvas id="mkcCv" width="1200" height="800"></canvas></div></div>`;
  document.body.appendChild(r);
  applyTheme();
  r.addEventListener('click',onClick);
  $('#mkcIn').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px';saveDraft()});
  $('#mkcIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&C.o.me!=='mila'){e.preventDefault();sendText()}});
  $('#mkcFile').addEventListener('change',onPhoto);
  $('#mkcKb').addEventListener('pointerdown',e=>{const k=e.target.closest('[data-k]');if(!k)return;e.preventDefault();kbPress(k.dataset.k)});
  $('#mkcIn').addEventListener('focus',()=>{if(KB.on)$('#mkcIn').setAttribute('inputmode','none')});
  $('#mkcView').addEventListener('click',()=>{$('#mkcView').hidden=true});
  // long press to delete own message
  let lp=null;
  $('#mkcList').addEventListener('pointerdown',e=>{const m=e.target.closest('.mkc-m.me');if(!m)return;lp=setTimeout(()=>askDelete(m.dataset.id),650)});
  ['pointerup','pointerleave','pointercancel','scroll'].forEach(ev=>$('#mkcList').addEventListener(ev,()=>clearTimeout(lp),true));
  document.addEventListener('visibilitychange',()=>{markSeen();if(C.open)markOpen(true);const i=$('#mkcIn');if(i&&document.visibilityState==='hidden')LS.set(dKey(),i.value?i.value:null)});
  window.addEventListener('pagehide',()=>{const i=$('#mkcIn');if(i)LS.set(dKey(),i.value?i.value:null);if(C.open)markOpen(true)});
  setupDraw();
}
function applyTheme(){
  if(!C.root)return;
  const base=C.o.theme==='kid'?THEMES.kid:THEMES.app;
  const vars=Object.assign({},base,(C.o.theme==='kid'&&C.o.night)?THEMES.kidNight:{});
  for(const k in vars)C.root.style.setProperty(k,vars[k]);
  const dr=document.getElementById('mkcDraw');if(dr)for(const k in vars)dr.style.setProperty(k,vars[k]);
}

function onClick(e){
  const st=e.target.closest('[data-st]');if(st){sendMsg({type:'sticker',sticker:st.dataset.st});$('#mkcPan').hidden=true;tool('stickers',false);return}
  const fxb=e.target.closest('[data-fx]');if(fxb&&REV){REV.fx=fxb.dataset.fx;C.root.querySelectorAll('#mkcVr [data-fx]').forEach(b=>b.classList.toggle('on',b===fxb));previewRev(C.root.querySelector('[data-rv="play"]'));return}
  const rv=e.target.closest('[data-rv]');if(rv&&REV){const a=rv.dataset.rv;if(a==='play')previewRev(rv);else if(a==='del')closeReview();else if(a==='send'){const r=REV;closeReview();sendMedia('voice',r.url,{dur:r.dur,fx:r.fx})}return}
  const pl=e.target.closest('[data-play]');if(pl){playVoice(pl.dataset.play,pl,pl.dataset.fx);return}
  const im=e.target.closest('[data-full]');if(im){openFull(im.dataset.full,im.src);return}
  const a=e.target.closest('[data-a]');if(!a)return;
  const act=a.dataset.a;
  if(act==='close')close();
  else if(act==='kquiz'){if(window.KQuiz)KQuiz.open(C.o.lang)}
  else if(act==='stickers'){const p=$('#mkcPan');p.hidden=!p.hidden;tool('stickers',!p.hidden);if(!p.hidden)toggleKb(false)}
  else if(act==='send')sendText();
  else if(act==='mic')toggleRec();
  else if(act==='draw')openDraw();
  else if(act==='kb')toggleKb();
}
function tool(name,on){const b=C.root.querySelector(`[data-a="${name}"]`);if(b)b.classList.toggle('on',on)}

/* ---------- data ---------- */
function attach(){
  detach();
  if(!C.user||C.paused)return;
  C.base=C.db.collection('aile').doc('mila-katya');
  C.unsubs.push(C.base.collection('mesajlar').orderBy('tsLocal','desc').limit(150).onSnapshot(s=>{
    C.msgs=s.docs.map(d=>Object.assign({id:d.id},d.data())).reverse();render();badge();if(C.open)markSeen();
  },err=>{C.err=err;render()}));
  C.unsubs.push(C.base.onSnapshot(s=>{C.meta=s.exists?s.data():{};badge();if(C.open)render()},()=>{}));
}
function detach(){C.unsubs.forEach(u=>{try{u()}catch(e){}});C.unsubs=[];C.msgs=[];C.meta={}}
function unreadCount(){const seen=+(C.meta['seen_'+C.o.me]||0);const o=otherOf(C.o.me);return C.msgs.filter(m=>m.from===o&&(m.tsLocal||0)>seen).length}
function badge(){const n=C.user?unreadCount():0;if(C.o.onUnread)try{C.o.onUnread(n)}catch(e){}}
function markSeen(){
  if(!C.open||!C.user||document.visibilityState!=='visible')return;
  const last=C.msgs.length?Math.max(...C.msgs.map(m=>m.tsLocal||0)):0;
  const seen=+(C.meta['seen_'+C.o.me]||0);
  if(last>seen&&Date.now()-C.lastSeenWrite>1500){C.lastSeenWrite=Date.now();C.base.set({['seen_'+C.o.me]:Math.max(last,Date.now())},{merge:true}).catch(()=>{})}
}
async function sendMsg(m){
  if(!C.user||!C.base){toast(C.t.err);return}
  const doc=Object.assign({from:C.o.me,uid:C.user.uid,tsLocal:Date.now(),ts:firebase.firestore.FieldValue.serverTimestamp()},m);
  try{await C.base.collection('mesajlar').add(doc);setTimeout(scrollEnd,50)}catch(e){console.warn(e);toast(C.t.err)}
}
async function sendMedia(type,dataURL,extra){
  if(dataURL.length>990000){toast(C.t.big);return}
  try{
    const ref=C.base.collection('medya').doc();
    await ref.set({data:dataURL,mime:dataURL.slice(5,dataURL.indexOf(';')),from:C.o.me,tsLocal:Date.now()});
    C.media[ref.id]=dataURL;
    await sendMsg(Object.assign({type,mediaId:ref.id},extra||{}));
  }catch(e){console.warn(e);toast(C.t.err)}
}
async function getMedia(id){if(C.media[id])return C.media[id];const s=await C.base.collection('medya').doc(id).get();const d=s.exists?s.data().data:'';C.media[id]=d;return d}
function sendText(){const i=$('#mkcIn');const v=i.value.trim();if(!v)return;i.value='';i.style.height='auto';clearTimeout(draftT);LS.set(dKey(),null);if(KB.on){KB.shift=true;renderKb()}sendMsg({type:'text',text:v.slice(0,2000)})}
function askDelete(id){
  const m=C.msgs.find(x=>x.id===id);if(!m)return;
  document.querySelectorAll('.mkc-ask').forEach(x=>x.remove());
  const a=document.createElement('div');a.className='mkc-ask';a.innerHTML=`<span>${esc(C.t.del)}</span><button class="y">${esc(C.t.yes)}</button><button class="n">${esc(C.t.no)}</button>`;
  a.querySelector('.y').onclick=async()=>{a.remove();try{await C.base.collection('mesajlar').doc(id).delete();if(m.mediaId)await C.base.collection('medya').doc(m.mediaId).delete()}catch(e){toast(C.t.err)}};
  a.querySelector('.n').onclick=()=>a.remove();document.body.appendChild(a);setTimeout(()=>a.remove(),6000);
}

/* ---------- render ---------- */
function render(){
  if(!C.root)return;
  const L=$('#mkcList');
  if(!C.user){L.innerHTML=`<div class="mkc-empty">${svg('heart')}${esc(C.o.me==='mila'?C.t.signin:C.t.signinK)}</div>`;$('#mkcBar').style.display='none';return}
  $('#mkcBar').style.display='flex';
  if(C.err&&!C.msgs.length){L.innerHTML=`<div class="mkc-empty">${esc(C.t.err)}<br><small>${esc(C.err.code||'')}</small></div>`;return}
  if(!C.msgs.length){L.innerHTML=`<div class="mkc-empty">${svg('hearts')}${esc(C.t.empty)}</div>`;return}
  const atEnd=L.scrollHeight-L.scrollTop-L.clientHeight<80;
  let h='',lastDay='';
  for(const m of C.msgs){
    const dl=dayLabel(m.tsLocal||Date.now());if(dl!==lastDay){h+=`<div class="mkc-day">${esc(dl)}</div>`;lastDay=dl}
    const me=m.from===C.o.me;let body='';
    if(m.type==='sticker')body=svg(m.sticker,'mkc-st');
    else if(m.type==='voice'){const bars=Array.from({length:22},(_,i)=>`<i style="height:${20+Math.abs(Math.sin(i*1.7+(m.tsLocal%7)))*80}%"></i>`).join('');
      body=`<div class="mkc-b mkc-v"><button class="pb" data-play="${esc(m.mediaId)}" data-fx="${esc(m.fx||'normal')}">${ico.play}</button><span class="wave">${bars}</span><span class="d">${Math.round(m.dur||0)}s</span>${m.fx&&m.fx!=='normal'?`<span class="mkc-fxl">${esc(C.t['fx_'+m.fx]||'')}</span>`:''}</div>`}
    else if(m.type==='photo'||m.type==='draw')body=`<img class="mkc-img" src="${esc(m.thumb||'')}" data-full="${esc(m.mediaId)}" alt="${esc(m.type==='draw'?C.t.drawing:C.t.photo)}">`;
    else body=`<div class="mkc-b">${esc(m.text)}</div>`;
    h+=`<div class="mkc-m${me?' me':''}" data-id="${esc(m.id)}">${body}<span class="mkc-t">${fmtTime(m.tsLocal||Date.now())}</span></div>`;
  }
  L.innerHTML=h;
  if(atEnd||C.justOpened){scrollEnd();C.justOpened=false}
}
function scrollEnd(){const L=$('#mkcList');if(L)L.scrollTop=L.scrollHeight}

/* ---------- voice ---------- */
async function toggleRec(){
  if(C.rec){C.rec.stop();return}
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast(C.t.noMic);return}
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  let rec;try{rec=new MediaRecorder(stream,Object.assign({audioBitsPerSecond:48000},type?{mimeType:type}:{}))}catch(e){rec=new MediaRecorder(stream)}
  const chunks=[];const t0=Date.now();C.rec=rec;
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mkcRecT');if(el)el.textContent=`0:${String(s).padStart(2,'0')}`;if(s>=30)rec.stop()},250);
  rec.onstop=async()=>{clearInterval(tick);stream.getTracks().forEach(t=>t.stop());C.rec=null;recUI(false);
    const dur=(Date.now()-t0)/1000;if(dur<0.8)return;
    const blob=new Blob(chunks,{type:rec.mimeType||type||'audio/mp4'});
    const url=await blobToURL(blob);openReview(url,Math.min(30,dur))};
  rec.start(250);recUI(true);
}
function recUI(on){
  const b=C.root.querySelector('[data-a="mic"]');b.classList.toggle('mkc-mic-on',on);
  $('#mkcRec').hidden=!on;$('#mkcRec').style.display=on?'flex':'none';$('#mkcIn').style.display=on?'none':'';
  if(on)toggleKb(false);C.root.querySelectorAll('[data-a="stickers"],[data-a="draw"],[data-a="send"],[data-a="kb"],label.mkc-tool').forEach(x=>x.style.display=on?'none':'');
}
async function playVoice(id,btn,fx){
  const was=C.playing===id&&C.lastBtn===btn;
  stopAll();
  if(was){C.playing=null;return}
  const reset=()=>{btn.innerHTML=ico.play;if(C.playing===id)C.playing=null};
  btn.innerHTML=ico.pause;C.playing=id;C.lastBtn=btn;
  const ctx=actx();let url='';
  try{url=await getMedia(id);C.fxp=await playFx(ctx,url,fx||'normal',reset,id);return}catch(e){console.warn('webaudio',e)}
  /* fallback: plain audio element (no effect) */
  const a=new Audio();C.audio=a;a.setAttribute('playsinline','');a.onended=reset;a.onpause=reset;
  try{a.src=url||await getMedia(id);await a.play()}catch(e){reset()}
}
function stopAll(){if(C.audio){try{C.audio.pause()}catch(e){}C.audio=null}if(C.fxp){try{C.fxp.stop()}catch(e){}C.fxp=null}}
/* ---------- voice effects (applied at playback, Web Audio) ---------- */
const FX=[['normal','<path d="M12 4v16M8 8v8M16 8v8M4 11v2M20 11v2"/>'],['robot','<rect x="5" y="7" width="14" height="12" rx="2"/><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6"/>'],['deep','<path d="M4 6l8 12 8-12"/>'],['high','<path d="M4 18l8-12 8 12"/>'],['chip','<circle cx="12" cy="13" r="7"/><circle cx="7" cy="6" r="2.5"/><circle cx="17" cy="6" r="2.5"/><path d="M10 15q2 2 4 0"/>'],['monster','<path d="M5 20V9a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2z"/><path d="M9 10h.01M15 10h.01"/>'],['echo','<path d="M4 12h3M9 8v8M13 5v14M17 8v8M20 11v2"/>']];
let AC=null;const BUF={};
function actx(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function decodeURL(ctx,url){return fetch(url).then(r=>r.arrayBuffer()).then(ab=>new Promise((ok,no)=>{const p=ctx.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}))}
async function playFx(ctx,url,fx,onend,key){
  const buf=BUF[key]||(BUF[key]=await decodeURL(ctx,url));
  const src=ctx.createBufferSource();src.buffer=buf;let out=ctx.destination;const nodes=[];
  const rate={deep:.72,high:1.32,chip:1.75,monster:.58}[fx];if(rate)src.playbackRate.value=rate;
  if(fx==='robot'){const g=ctx.createGain();g.gain.value=0;const o=ctx.createOscillator();o.type='square';o.frequency.value=48;const og=ctx.createGain();og.gain.value=1;o.connect(og).connect(g.gain);
    const d=ctx.createDelay();d.delayTime.value=.012;const fb=ctx.createGain();fb.gain.value=.5;src.connect(g);g.connect(out);g.connect(d);d.connect(fb).connect(d);d.connect(out);o.start();nodes.push(o)}
  else if(fx==='monster'){const ws=ctx.createWaveShaper();const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=Math.tanh(x*3)}ws.curve=c;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;src.connect(ws).connect(lp).connect(out)}
  else if(fx==='echo'){const d=ctx.createDelay(1);d.delayTime.value=.28;const fb=ctx.createGain();fb.gain.value=.45;src.connect(out);src.connect(d);d.connect(fb).connect(d);d.connect(out)}
  else src.connect(out);
  src.onended=()=>{nodes.forEach(n=>{try{n.stop()}catch(e){}});onend&&onend()};
  src.start();
  return{stop(){try{src.onended=null;src.stop()}catch(e){}nodes.forEach(n=>{try{n.stop()}catch(e){}});onend&&onend()}};
}
let REV=null;
function openReview(url,dur){
  REV={url,dur,fx:'normal'};const p=$('#mkcVr');
  p.innerHTML=`<b>${esc(C.t.fxTitle)}</b><div class="fx">${FX.map(([k,ic])=>`<button data-fx="${k}" class="${k==='normal'?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>${esc(C.t['fx_'+k])}</button>`).join('')}</div>
   <div class="act"><button class="pv" data-rv="play">${ico.play}</button><span>${Math.round(dur)}s</span><button class="del" data-rv="del">${esc(C.t.delV)}</button><button class="snd" data-rv="send">${ico.send.replace('<svg','<svg width="18" height="18" style="vertical-align:-3px;margin-right:6px"')}${esc(C.t.sendV)}</button></div>`;
  p.hidden=false;$('#mkcBar').style.display='none';$('#mkcPan').hidden=true;toggleKb(false);setTimeout(scrollEnd,30);
}
function closeReview(){stopAll();REV=null;$('#mkcVr').hidden=true;$('#mkcBar').style.display='flex'}
async function previewRev(btn){
  if(!REV)return;stopAll();const ctx=actx();
  btn.innerHTML=ico.pause;const reset=()=>{btn.innerHTML=ico.play};
  try{C.fxp=await playFx(ctx,REV.url,REV.fx,reset,'rev:'+REV.url.length)}catch(e){const a=new Audio(REV.url);a.setAttribute('playsinline','');C.audio=a;a.onended=reset;a.onpause=reset;a.play().catch(reset)}
}

/* ---------- photo ---------- */
async function onPhoto(e){
  const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  try{
    const url=URL.createObjectURL(f);const img=await loadImg(url);
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);
    let full=canvasURL(c,1280,.75);if(full.length>990000)full=canvasURL(c,1000,.6);
    const thumb=canvasURL(c,360,.6);
    await sendMedia('photo',full,{thumb});
  }catch(err){toast(C.t.err)}
}
async function openFull(id,thumb){const v=$('#mkcView');v.querySelector('img').src=thumb;v.hidden=false;try{const d=await getMedia(id);if(d&&!v.hidden)v.querySelector('img').src=d}catch(e){}}

/* ---------- drawing ---------- */
const DR={color:'#E8435A',size:10,eraser:false,strokes:[],cur:null,mode:'pen',er:30};
function drErase(x,y,r){const out=[],r2=r*r;for(const st of DR.strokes){const pts=[];for(let i=0;i<st.p.length;i++){const p=st.p[i];if(i){const q=st.p[i-1];const d=Math.hypot(p[0]-q[0],p[1]-q[1]);const n=Math.floor(d/(r/2));for(let k=1;k<=n;k++)pts.push([q[0]+(p[0]-q[0])*k/(n+1),q[1]+(p[1]-q[1])*k/(n+1)])}pts.push(p)}
  let seg=[];for(const p of pts){if((p[0]-x)**2+(p[1]-y)**2<=r2){if(seg.length)out.push({c:st.c,s:st.s,p:seg});seg=[]}else seg.push(p)}if(seg.length)out.push({c:st.c,s:st.s,p:seg})}DR.strokes=out}
let DRING=null;function dRing(cx,cy,d,hideMs){if(!DRING){DRING=document.createElement('div');DRING.className='mkc-ring';document.body.appendChild(DRING)}DRING.style.width=DRING.style.height=d+'px';DRING.style.transform=`translate(${cx-d/2}px,${cy-d/2}px)`;DRING.style.display='block';clearTimeout(dRing.t);if(hideMs!=null)dRing.t=setTimeout(()=>{DRING.style.display='none'},hideMs)}
const COLORS=['#3B2430','#E8435A','#FF8FC0','#F2A33A','#FFD84D','#4E9E5E','#3D8BC8','#8E5CD9','#8B5A3C','#FFFFFF'];
function setupDraw(){
  const tb=$('#mkcDrTb');
  tb.innerHTML=COLORS.map(c=>`<button class="sw" data-c="${c}" style="background:${c}"></button>`).join('')+
   [6,12,24].map(s=>`<button class="sz" data-s="${s}"><i style="width:${s*.8+4}px;height:${s*.8+4}px"></i></button>`).join('')+
   `<button class="act er" data-m="erase"><svg viewBox="0 0 32 32" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M19 5l9 9-12 12H9l-5-5z"/><path d="M13 11l9 9"/><path d="M16 26h12"/></svg>${esc(C.t.eraser||'Eraser')}</button><label class="ersz" hidden><i class="s"></i><input type="range" min="8" max="60" value="30" id="mkcErSz"><i class="l"></i></label>`+
   `<span style="flex:1"></span><button class="act" data-d="undo">${esc(C.t.undo)}</button><button class="act" data-d="clear">${esc(C.t.clear)}</button><button class="act" data-d="cancel">${esc(C.t.cancel)}</button><button class="act main" data-d="send">${esc(C.t.sendDraw)}</button>`;
  tb.addEventListener('click',e=>{
    const m=e.target.closest('[data-m]');if(m){DR.mode=DR.mode==='erase'?'pen':'erase';drawTb();return}
    const c=e.target.closest('[data-c]');if(c){DR.color=c.dataset.c;DR.eraser=c.dataset.c==='#FFFFFF';DR.mode='pen';drawTb();return}
    const s=e.target.closest('[data-s]');if(s){DR.size=+s.dataset.s;DR.mode='pen';drawTb();return}
    const d=e.target.closest('[data-d]');if(!d)return;
    if(d.dataset.d==='undo'){DR.strokes.pop();redraw()}
    else if(d.dataset.d==='clear'){DR.strokes=[];redraw()}
    else if(d.dataset.d==='cancel'){$('#mkcDraw').hidden=true}
    else if(d.dataset.d==='send'){if(!DR.strokes.length){$('#mkcDraw').hidden=true;return}const cv=$('#mkcCv');sendMedia('draw',canvasURL(cv,1200,.8),{thumb:canvasURL(cv,360,.6)});$('#mkcDraw').hidden=true}
  });
  const cv=$('#mkcCv');const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  tb.querySelector('#mkcErSz').addEventListener('input',e=>{DR.er=+e.target.value;const b=cv.getBoundingClientRect();dRing(b.left+b.width/2,b.top+b.height/2,DR.er*2*b.width/cv.width,700)});
  const erAt=e=>{const p=pos(e),b=cv.getBoundingClientRect();drErase(p[0],p[1],DR.er);redraw();dRing(e.clientX,e.clientY,DR.er*2*b.width/cv.width)};
  let edown=false;
  cv.addEventListener('pointerdown',e=>{if(DR.mode==='erase'){edown=true;cv.setPointerCapture(e.pointerId);erAt(e)}},true);
  cv.addEventListener('pointermove',e=>{if(DR.mode==='erase'&&edown)erAt(e)},true);
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{if(edown){edown=false;if(DRING)dRing.t=setTimeout(()=>{DRING.style.display='none'},350)}},true));
  cv.addEventListener('pointerdown',e=>{if(DR.mode==='erase')return;cv.setPointerCapture(e.pointerId);DR.cur={c:DR.color,s:DR.size*(e.pointerType==='pen'?(e.pressure||.5)*1.6:1),p:[pos(e)]};DR.strokes.push(DR.cur);redraw()});
  cv.addEventListener('pointermove',e=>{if(DR.mode==='erase'||!DR.cur)return;DR.cur.p.push(pos(e));redraw()});
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{DR.cur=null}));
}
function drawTb(){const er=DR.mode==='erase';C.root.querySelectorAll('#mkcDrTb .sw').forEach(b=>b.classList.toggle('on',!er&&b.dataset.c===DR.color));C.root.querySelectorAll('#mkcDrTb .sz').forEach(b=>b.classList.toggle('on',!er&&+b.dataset.s===DR.size));const eb=C.root.querySelector('#mkcDrTb .er');if(eb)eb.classList.toggle('on',er);const z=C.root.querySelector('#mkcDrTb .ersz');if(z)z.hidden=!er;const cv=C.root.querySelector('#mkcCv');if(cv)cv.style.cursor=er?'none':''}
function redraw(){const cv=$('#mkcCv'),x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.lineCap='round';x.lineJoin='round';
  for(const s of DR.strokes){x.strokeStyle=s.c;x.lineWidth=s.s;x.beginPath();s.p.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(s.p.length===1)x.lineTo(s.p[0][0]+.1,s.p[0][1]);x.stroke()}}
function openDraw(){DR.strokes=[];redraw();drawTb();$('#mkcDraw').hidden=false;
  const cv=$('#mkcCv'),box=cv.parentElement.getBoundingClientRect();const r=Math.min((box.width-24)/cv.width,(box.height-24)/cv.height);cv.style.width=(cv.width*r)+'px';cv.style.height=(cv.height*r)+'px'}


/* ---------- Russian on-screen keyboard (ЙЦУКЕН) ---------- */
const KB={on:false,shift:true,rows:['йцукенгшщзхъ','фывапролджэ','ячсмитьбюё']};
function renderKb(){
  const up=c=>KB.shift?c.toUpperCase():c;
  $('#mkcKb').innerHTML=KB.rows.map(r=>`<div class="r">${[...r].map(c=>`<button data-k="${c}">${up(c)}</button>`).join('')}</div>`).join('')+
   `<div class="r"><button class="f${KB.shift?' on':''}" data-k="shift">⇧</button><button data-k=",">,</button><button class="w" data-k=" ">пробел</button><button data-k=".">.</button><button data-k="?">?</button><button data-k="!">!</button><button class="f" data-k="back">⌫</button></div>`;
}
function toggleKb(force){
  const on=typeof force==='boolean'?force:!KB.on;KB.on=on;
  const i=$('#mkcIn');const p=$('#mkcKb');if(!p)return;
  p.hidden=!on;tool('kb',on);
  if(on){i.setAttribute('inputmode','none');i.blur();KB.shift=!i.value.trim();renderKb();$('#mkcPan').hidden=true;tool('stickers',false);setTimeout(scrollEnd,30)}
  else i.removeAttribute('inputmode');
}
function kbPress(k){
  const i=$('#mkcIn');let v=i.value,a=i.selectionStart==null?v.length:i.selectionStart,b=i.selectionEnd==null?v.length:i.selectionEnd;
  if(document.activeElement!==i){a=b=v.length}
  if(k==='shift'){KB.shift=!KB.shift;renderKb();return}
  if(k==='back'){if(a===b&&a>0)a--;v=v.slice(0,a)+v.slice(b);i.value=v;i.selectionStart=i.selectionEnd=a}
  else{const ch=KB.shift&&k.length===1?k.toUpperCase():k;v=v.slice(0,a)+ch+v.slice(b);i.value=v;i.selectionStart=i.selectionEnd=a+ch.length;
    if(KB.shift&&/[а-яё]/i.test(k)){KB.shift=false;renderKb()}
    if(/[.?!]/.test(k)){KB.shift=true;renderKb()}}
  i.dispatchEvent(new Event('input'));
}

/* ---------- draft + open-state persistence ---------- */
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const dKey=()=>'mkc.draft.'+C.o.me, oKey=()=>'mkc.open.'+C.o.me;
let draftT=null;
function saveDraft(){clearTimeout(draftT);draftT=setTimeout(()=>{const i=$('#mkcIn');if(i)LS.set(dKey(),i.value?i.value:null)},250)}
function restoreDraft(){const i=$('#mkcIn');const d=LS.get(dKey());if(i&&d&&!i.value){i.value=d;i.style.height='auto';i.style.height=Math.min(120,i.scrollHeight)+'px'}}
function markOpen(on){LS.set(oKey(),on?String(Date.now()):null)}
/* ---------- public ---------- */
function open(){if(!C.root)return;C.open=true;C.justOpened=true;C.root.hidden=false;restoreDraft();render();markSeen();markOpen(true)}
function close(){if(!C.root)return;C.open=false;C.root.hidden=true;markOpen(false);stopAll();if(REV)closeReview();if(C.rec)C.rec.stop()}
function init(opts){
  C.o=Object.assign({me:'mila',lang:'en',theme:'kid',night:false},opts||{});C.t=L[C.o.lang]||L.en;
  if(typeof firebase==='undefined'||!firebase.apps||!firebase.apps.length){console.warn('MKChat: firebase not ready');return}
  C.db=firebase.firestore();build();restoreDraft();
  const wasOpen=+(LS.get(oKey())||0);if(wasOpen&&Date.now()-wasOpen<15*60*1000)setTimeout(open,300);
  firebase.auth().onAuthStateChanged(u=>{C.user=u||null;attach();render();badge()});
}
function setNight(n){if(!C.o)return;C.o.night=!!n;applyTheme()}
function setLang(l){if(!C.o)return;C.o.lang=l;C.t=L[l]||L.en;if(C.root){const wasOpen=C.open;C.root.remove();const d=document.getElementById('mkcDraw');if(d)d.remove();C.root=null;build();render();if(wasOpen)open()}}
async function sendExt(text){const base=C.base||(C.db&&C.db.collection('aile').doc('mila-katya'));if(!C.user||!base)throw new Error('no user');await base.collection('mesajlar').add({from:C.o.me,uid:C.user.uid,tsLocal:Date.now(),ts:firebase.firestore.FieldValue.serverTimestamp(),type:'text',text:String(text).slice(0,2000)})}
window.MKChat={init,open,close,setNight,setLang,stickers:ST,send:sendExt,ready:()=>!!C.user,pause:()=>{C.paused=true;detach()},resume:()=>{if(!C.paused)return;C.paused=false;attach()}};
})();
