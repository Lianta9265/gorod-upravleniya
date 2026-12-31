'use strict'
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),root=document.documentElement
const B=(label,act,cls='')=>`<button class="${cls}" onclick="${act}">${label}</button>`,tag=s=>`<div class="tag">${s}</div>`
const img={port:'port.jpg',old:'old.jpg',snow:'snow.jpg',poster:'cover.jpg',shot:'end.jpg'}
for(let k of ['poster','shot'])root.style.setProperty('--'+k,'url('+img[k]+')')
const scene=x=>root.style.setProperty('--scene','url('+img[x]+')')
const art=i=>`--xy:${(i-1)%2*100}% ${Math.floor((i-1)/2)*100/3}%`
const num=n=>String(n).padStart(2,'0'),pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const norm=s=>s.trim().toLowerCase().replaceAll('ё','е').replace(/[.?!]+$/,'').replace(/\s+/g,' ')
const key='mira-city-v1',initial=()=>({live:{},last:2,won:{},history:[],due:{},times:{},voice:true,typed:false,tips:true,rounds:0})
let S=initial(),keep=true,run,zone=0,view='',step='',current,q,frame=0,moving=false,ac,selected=new Set()
try{S=JSON.parse(localStorage.getItem(key))||S}catch{keep=false}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{keep=false}}
const err=()=>Object.keys(S.due).map(Number),countWon=()=>Object.keys(S.won).length
function sound(t=1){
 if(!S.voice)return
 try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()
 const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime,d=t===2?.62:.24
 o.type=t===0?'triangle':'sine';o.frequency.setValueAtTime([196,540,370,90][t],s);o.frequency.exponentialRampToValueAtTime([82,1070,1470,260][t],s+d)
 g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.065,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+d)
 o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d)}catch{}
}
function show(which,h){cancelAnimationFrame(frame);moving=false;view=which;modal.close();app.innerHTML=h;scrollTo(0,0)}
function pop(title,h){modal.innerHTML=`<div class="row spread top"><h2>${title}</h2><button aria-label="Закрыть" class="x" onclick="modal.close()">×</button></div>${h}`;if(!modal.open)modal.showModal();modal.scrollTop=0}
const voice=()=>S.voice?'Звук вкл.':'Звук выкл.'
function toggle(b){S.voice=!S.voice;save();b.textContent=voice();sound()}
const header=(map=false)=>`<header><strong>Город <b>управления</b></strong><div class="row">${B('На главную','home()')}${map?B('Карта','map()'):''}${B('Дела','cases()')}${B('Урок','setup()')}${B('Памятка','memo()')}${B('Ошибки · '+err().length,'journal()','errors')}${B(voice(),'toggle(this)')}</div></header>`
function panel(v,h,m=false){show(v,`<div class="main">${header(m)}<div class="wrap">${h}</div></div>`)}
function home(){const has=S.live[S.last];show('home',`<div class="screen"><div class="hero"><img src="${img.poster}" alt="Город управления"><div class="intro">
${tag('Русский язык　 /　 ЕГЭ 8 и сочинение')}<h2>${has?'В пути · '+has.title:countWon()?'Раскрыто дел · '+countWon()+' из 8':'Расследования Миры'}</h2>
<div class="row">${B(has?'Продолжить':countWon()?'Играть':'Начать',has?'resume(S.last)':countWon()?'cases()':'launch(2)','go')}${B('Все дела','cases()')}${B('Учителю','setup()')}${B('Меню','menu()')}</div></div></div></div>`)}
function menu(){
 pop('Меню',`<div class="stack"><p>Раскрыто дел — <b>${countWon()} из 8</b>. Пройдено разных карточек — <b>${Object.keys(S.times).length} из 205</b>. ${keep?'Прогресс хранится в этом браузере.':'Хранилище отключено. Результаты сохраняются до закрытия вкладки.'}</p>
 ${B('Как играть','help()')}${B('Патруль','patrol()')}${B('Редактор сочинения','setup(11)')}${B('Контроль · ЕГЭ 8','setup(0,true)')}${B('Журнал ошибок · '+err().length,'journal()')}${B('Памятка','memo()')}${B(voice(),'toggle(this)')}${B('Сбросить прогресс','resetAsk()','red')}</div>`)
}
function resetAsk(){pop('Начать заново?',`<p>Улики, раскрытые дела и история ответов в этом браузере будут удалены.</p><div class="row">${B('Отмена','modal.close()')}${B('Сбросить прогресс','resetAll()','go')}</div>`)}
function resetAll(){S=initial();save();home()}
function help(){pop('Как играть',`<div class="stack"><b>1. Выбери остановку</b>Нажми на метку или веди машину стрелками по одному перекрёстку. Нажми Enter на остановке. Каждую точку можно посетить в удобном порядке.
<b>2. Проверь сообщение</b>Нажми на любое слово в ошибочном сочетании или выбери «Ошибки нет». Сохрани главное слово и исправь зависимую часть. Все задания относятся к управлению.
<b>3. Раскрой дело</b>В каждой точке хранится улика. Собери три и сопоставь их с вариантами в финале. Ошибку можно исправить без потери улик.
<b>4. Повтори трудное</b>Журнал хранит карточки до самостоятельного верного ответа. В патруле они возвращаются вместе с новыми сообщениями. «Урок» позволяет выбрать тему, отдельные слова и способ ответа.</div>`)}
function memo(){pop('Памятка по управлению',paper.map(([h,p])=>`<div class="entry"><b>${h}</b><p>${p}</p></div>`).join('')+'<p>Словник для отбора тем — «Отличный результат. ЕГЭ 2026. Русский язык», с. 103–104. Предложения и расследования авторские.</p>')}
function cases(){
 scene('snow');panel('cases',`<div class="row spread"><div>${tag('Картотека Миры · раскрыто '+countWon()+' из 8')}<h1>Выбор дела</h1></div><div class="row">${B('Патруль','patrol()','go')}${B('Редактор','setup(11)')}${B('Как играть','help()')}</div></div>
 ${S.live[0]?`<div class="row spread card thin"><b>${S.live[0].title}</b>${B('Продолжить тренировку','resume(0)')}</div>`:''}
 <div class="casegrid">${[2,1,3,4,5,6,7,8].map(i=>`<button onclick="launch(${i})" style="${art(i)}"><small>${S.live[i]?'Улики · '+finished(S.live[i])+'/3':S.won[i]?'✓ Раскрыто · повтор':'Новое дело'}</small>${tag(district[chapters[i][1]])}<h2>${chapters[i][0]}</h2><span>${chapters[i][3].join(' · ')}</span></button>`).join('')}</div>`)
}
const all=bank.slice(1).map(x=>x.id)
function pool(c){return all.filter(i=>!c||bank[i].c===c)}
function nextIds(a,n){return shuffle([...new Set(a)]).sort((i,j)=>(S.times[i]||0)-(S.times[j]||0)).slice(0,n)}
function card(id,wrong=null){const x=bank[id];return {id,wrong:!!x.wrong.length&&(wrong??Math.random()<.73),miss:false}}
function group(ids){
 const result=ids.map(i=>card(i))
 if(ids.length>=3&&result.every(r=>r.wrong))pick(result).wrong=false
 if(ids.length>=2&&result.every(r=>!r.wrong)){let a=result.filter(r=>bank[r.id].wrong.length);if(a.length)pick(a).wrong=true}
 return result
}
function entry(id,title,world,nodes,names,batches){
 return {id,title,world,nodes,names,batches,pos:12,done:batches.map(()=>0),score:0,typed:S.typed,tips:S.tips,active:-1}
}
function launch(id){
 if(S.live[id])return resume(id)
 const c=chapters[id],repeat=!!S.won[id]
 let ids=repeat?nextIds(pool(id).concat(extra[id]),6):c[5]
 let g=repeat?group(ids):ids.map((i,j)=>card(i,id===2?[false,false,true,true,false,true][j]:id===7?[true,false,true,true,false,false][j]:![1,3].includes(j)))
 const r=entry(id,c[0],c[1],c[4],c[3],[g.slice(0,2),g.slice(2,4),g.slice(4)])
 r.bits=Array.from({length:3},()=>pick([0,1]));r.order=shuffle([0,1,2,3]);r.phase=0;r.intro=true
 if(repeat){r.bits[0]=1-S.won[id][0];r.blocks=pick([[1,2],[10,11],[3,8],[8,13]])}
 S.live[id]=r;resume(id)
}
function resume(id){
 run=S.live[id];S.last=id;save();scene(run.world)
 if(run.intro)return briefing()
 if(run.active>=0&&!completed(run.active))return task(run.active)
 if(finished(run)===run.nodes.length)return resolveRun()
 map()
}
function briefing(){
 let c=chapters[run.id]
 panel('brief',`<div class="card stack"><div class="strip" style="${art(run.id)}"></div>${tag(district[run.world]+'　 /　 Дело Миры')}<h1>${run.title}</h1>
 <div style="font-size:clamp(18px,1.7vw,23px)">${c[2]}</div><div class="radio"><div class="portrait"></div><div><b>Мира</b><br>Проверь сообщения в трёх точках города. За каждую проверку получишь улику. ${run.blocks?'На дороге ремонт, придётся найти объезд.':''}</div></div>
 <div class="row">${B('Выехать','run.intro=false;map()','go')}${B('Как играть','help()')}</div></div>`)
}
function completed(i,r=run){return r.done[i]===r.batches[i].length}
function finished(r){return r.nodes.filter((_,i)=>completed(i,r)).length}
function setup(cat=0,exam=false){
 selected.clear()
 pop('Урок с Мирой',`<div class="stack">
 ${S.live[0]?B('Продолжить · '+S.live[0].title,'resume(0)'):''}
 <label class="field">Материал<select id="cat" onchange="selected.clear();optionsList()">${titles.map((t,i)=>`<option value="${i}" ${i===cat?'selected':''}>${i>0&&i<=8?'Словник · ':''}${t} (${pool(i).length})</option>`).join('')}</select></label>
 <details id="manual"><summary style="cursor:pointer;color:var(--gold)">Выбрать отдельные карточки</summary>
 <input style="width:100%;margin:10px 0" id="filter" placeholder="Найти слово или фразу" oninput="optionsList()"><div class="log" id="wordlist"></div><p id="chosen"></p></details>
 <div class="cols"><label class="field">Формат<select id="mode" onchange="setupLabels()"><option value="drive">Маршрут по городу</option><option value="plain">Сразу к заданиям</option><option value="exam" ${exam?'selected':''}>ЕГЭ 8 · поиск из пяти</option></select></label><label class="field"><span id="amount">Карточек</span><select id="qty"></select></label>
 <label class="field">Район<select id="area">${Object.keys(district).map(a=>`<option value="${a}">${district[a]}</option>`).join('')}</select></label>
 <label class="field">Исправление<select id="write"><option value="">Выбор формы</option><option value="1" ${S.typed?'selected':''}>Ввод с клавиатуры</option></select></label></div>
 <label><input type="checkbox" id="tips" ${S.tips?'checked':''}> Показывать опорные вопросы</label>
 <div class="muted" id="desc"></div><div id="imsg" class="red"></div>
 <div class="row">${B('Начать урок','custom()','go')}${B('Случайный патруль','patrol()')}</div>
 <span class="muted">Настройки исправления и подсказок сохранятся и для новых дел. Сюжетные расследования хранятся отдельно.</span></div>`)
 setupLabels();optionsList()
}
function setupLabels(){
 let e=$('#mode').value==='exam';$('#area').disabled=$('#mode').value!=='drive';$('#amount').textContent=e?'Подборок':'Карточек'
 $('#qty').innerHTML=(e?[2,3,5,8,10]:[6,9,12,20,30,0]).map(n=>`<option value="${n}">${n||'Все'}</option>`).join('')
 $('#desc').textContent=e?'В каждой пятёрке одна ошибка управления. Выбранные слова задают цели поиска, остальные строки берутся из общего банка. Это тренировка одного типа ошибки.':'В режиме выбора отдельных карточек в урок войдут все отмеченные позиции.'
}
function optionsList(){
 const a=pool(+$('#cat').value),f=norm($('#filter').value)
 $('#wordlist').innerHTML=a.filter(i=>norm(bank[i].name+' '+correct(bank[i])).includes(f)).map(i=>`<button class="${selected.has(i)?'active':''}" onclick="selectId(${i})"><span>${selected.has(i)?'✓ ':''}${i}. ${bank[i].name}</span><small>${S.times[i]?'Пройдено':'Новое'}</small></button>`).join('')||'<p>Совпадений нет.</p>'
 $('#chosen').textContent='Выбрано · '+selected.size
}
function selectId(i){if(selected.has(i))selected.delete(i);else selected.add(i);optionsList()}
function custom(){
 const c=+$('#cat').value,m=$('#mode').value,n=+$('#qty').value,a=selected.size?[...selected]:pool(c)
 let ids=selected.size?[...selected]:nextIds(a,n||a.length),g
 if(m==='exam'){
 const valid=a.filter(i=>bank[i].wrong.length)
 if(!valid.length){$('#imsg').textContent='Для поиска ошибки добавь карточки с неправильными вариантами.';return}
 const targets=nextIds(valid,n),rest=shuffle(all.filter(i=>!targets.includes(i)&&i<194))
 g=targets.map(id=>({...card(id,true),set:shuffle([id,...rest.splice(0,4)])}))
 }else g=group(ids)
 const t=$('#write').value==='1',h=$('#tips').checked
 training(g,$('#area').value,m==='drive',m==='exam'?'Контроль · ЕГЭ 8':titles[c],t,h)
}
function patrol(){
 const hard=shuffle(err()).slice(0,2),fresh=nextIds(all.filter(i=>!hard.includes(i)),9-hard.length)
 training(shuffle([...hard.map(i=>card(i,S.due[i])),...group(fresh)]),pick(Object.keys(district)),true,'Свободный патруль',S.typed,S.tips)
}
function training(g,w,drive,title,t,h,review=false){
 let k=drive?Math.min(3,g.length):1,a=Array.from({length:k},()=>[])
 g.forEach((q,i)=>a[i%k].push(q))
 let nodes=shuffle([0,1,3,4,5,6,8,9,10,11,13,14]).slice(0,k)
 let r=entry(0,title,w,nodes,['Пост А','Пост Б','Пост В'].slice(0,k),a)
 r.direct=!drive;r.review=review;r.tips=h;r.typed=t;r.active=drive?-1:0
 if(drive)r.blocks=pick([[0,1],[3,4],[10,11],[13,14]])
 if(S.live[0]&&!review&&!confirm('Заменить незавершённую тренировку? Дела и журнал ошибок сохранятся.'))return
 if(!review){S.typed=t;S.tips=h}
 else if(S.live[0]&&!S.live[0].review)S.backup=S.live[0]
 S.live[0]=r;resume(0)
}
function journal(){
 pop('Журнал ошибок',`<div class="row spread"><span>Осталось повторить · ${err().length}</span>${err().length?B('Исправить ошибки','repeatErrors()','go'):''}</div>${S.history.length?S.history.slice().reverse().map(i=>`<div class="entry"><small class="${i in S.due?'red':'mint'}">${i in S.due?'На повтор':'Исправлено'} · ${bank[i].name}</small><p>${correct(bank[i],true)}</p>${bank[i].why}</div>`).join(''):'<p>После ошибки здесь появятся верная форма и пояснение. Карточка уйдёт из очереди после точного ответа с первой попытки.</p>'}`)
}
function repeatErrors(){training(shuffle(err()).map(i=>card(i,S.due[i])),'old',false,'Работа над ошибками',S.typed,false,true)}
const xs=[11.1,30.4,50,70,88.7],xy=n=>[xs[n%5],[22.45,50.2,run.world==='snow'?69.6:79.85][Math.floor(n/5)]]
function point(n){let [x,y]=xy(n);return 'left:'+x+'%;top:'+y+'%'}
function adj(n){return [n-5,n+5,n%5>0?n-1:-1,n%5<4?n+1:-1].filter(v=>v>=0&&v<15&&v!==7&&!(run.blocks?.includes(n)&&run.blocks.includes(v)))}
function path(to){
 const list=[[run.pos]],seen=new Set()
 while(list.length){let p=list.shift(),n=p.at(-1);if(n===to)return p;if(!seen.has(n)){seen.add(n);for(let v of adj(n))list.push([...p,v])}}
}
function map(){
 if(run.direct)return resume(run.id)
 run.active=-1;save()
 let barrier=''
 if(run.blocks){const [u,v]=run.blocks,[x,y]=xy(u),[a,b]=xy(v);barrier=`<g transform="translate(${(x+a)*8.36},${(y+b)*4.705}) rotate(${x===a?0:90})"><rect x="-30" y="-10" width="60" height="20" fill="white" stroke="#281124" stroke-width="4"/><path stroke="#f53733" stroke-width="10" d="M-25 7l10 -14M-5 7l10 -14M15 7l10 -14"/></g>`}
 show('map',`<div class="mapstage">${header()}<div class="viewport"><div class="city">
 <svg viewBox="0 0 1672 941" class="nav"><polyline id="route" fill="none" stroke="#56ffe1" stroke-width="8" stroke-dasharray="13 14" stroke-linecap="round"/>${barrier}</svg>
 ${run.nodes.map((n,i)=>`<button class="pin ${completed(i)?'done':''}" aria-label="${run.names[i]}" onclick="driveTo(${n},true)" style="${point(n)}"><b>${run.names[i]}</b><i>${completed(i)?'✓':run.done[i]+' / '+run.batches[i].length}</i></button>`).join('')}
 <svg class="car" style="${point(run.pos)}" viewBox="0 0 112 52" aria-label="Машина"><path fill="#fffac485" d="M81 10L112 1V51L81 42Z"/><rect x="5" y="5" width="87" height="42" rx="12" fill="#069999" stroke="#1a0c23" stroke-width="4"/><path fill="#65ffef" d="M9 9H78Q90 9 88 24L83 40H9Z"/><path fill="#180f28" d="M21 14L61 10L72 16V36L61 42L21 38Z"/><path fill="#12b6c6" d="M31 15H54L58 37H31Z"/><path stroke="#fff3ba" stroke-width="5" d="M87 11v10m0 10v10"/><path stroke="#fb3451" stroke-width="5" d="M8 11v12m0 6v11"/><path stroke="#150b24" stroke-width="5" d="M14 3v46"/></svg>
 </div></div><div class="hud"><div id="status"></div><div class="row">${B('Как играть','help()')}${run.id?B('Улики · '+finished(run)+'/3','evidence()'):''}${finished(run)===run.nodes.length?B(run.id?'К развязке':'Итоги','resolveRun()','go'):''}</div></div></div>`)
 dispatch()
}
function dispatch(){
 const i=run.nodes.indexOf(run.pos)
 $('#status').innerHTML=`<div class="row"><h3>${run.title}　·　<b>${district[run.world]}</b></h3>${i>=0?B(run.names[i]+' · Enter','visit('+i+')','small'):''}</div><p>Нажми на метку или веди машину стрелками. ${run.blocks?'Полосатый барьер означает ремонт.':'Порядок остановок выбираешь ты.'}</p>`
}
function driveTo(n,enter){
 if(view!=='map'||moving||modal.open)return
 const p=path(n),el=$('.car'),line=$('#route')
 if(!p)return
 moving=true;sound(3)
 let j=0,beg=performance.now(),dt=matchMedia('(prefers-reduced-motion:reduce)').matches?1:330
 line.setAttribute('points',p.map(i=>{const [x,y]=xy(i);return [x*16.72,y*9.41].join(',')}).join(' '))
 $('#status').innerHTML=`<h3>В пути · ${run.names[run.nodes.indexOf(n)]||district[run.world]}</h3>`
 function tick(t){
 if(view!=='map')return
 if(j===p.length-1){moving=false;save();line.setAttribute('points','');dispatch();if(enter&&!modal.open)visit(run.nodes.indexOf(n));return}
 const [x,y]=xy(p[j]),[a,b]=xy(p[j+1]),v=Math.min(1,Math.max(0,(t-beg)/dt))
 el.style.left=(x+(a-x)*v)+'%';el.style.top=(y+(b-y)*v)+'%';el.style.rotate=Math.atan2(b-y,a-x)+'rad'
 if(v===1){run.pos=p[++j];beg=t}
 frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
document.addEventListener('keydown',e=>{
 if(view!=='map'||modal.open||moving||e.ctrlKey||e.altKey||e.metaKey)return
 let d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-5,ArrowDown:5}[e.key],n=run.pos
 if(d){e.preventDefault();document.activeElement.blur();if(adj(n).includes(n+d))drive(n+d,false);else{$('#status').innerHTML='<h3>Здесь нет проезда. Выбери другую улицу.</h3>';sound(0)}}
 if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'&&run.nodes.includes(n))visit(run.nodes.indexOf(n))
})
function visit(i){if(completed(i)){if(run.id)evidence(i);else pop(run.names[i],'<p>Здесь всё проверено. Выбери следующую остановку.</p>');return}task(i)}
function clue(i){
 const c=chapters[run.id]
 return `<div class="clue"><small>${run.names[i]}</small><div>${c[6][i]}</div><b>${c[7][i][run.bits[i]]}</b></div>`
}
function evidence(i=-1){
 pop(i<0?'Досье · '+run.title:'Улика получена',`<div class="stack">${run.names.map((s,j)=>i>=0&&i!==j?'':completed(j)?clue(j):`<div class="clue">${s} · пока нет данных</div>`).join('')}${finished(run)===3?B('К развязке','resolveRun()','go'):B('К карте','map()','go')}</div>`)
}
function correct(x,style=false){return x.before+(style?`<mark class="ok">${x.head} ${x.right}</mark>`:x.head+' '+x.right)+x.after}
const counts=r=>r.batches.reduce((n,a)=>n+a.length,0)
function task(i){
 run.active=zone=i;current=run.batches[i][run.done[i]];q=bank[current.id];save()
 const a=run.batches[i],exam=current.set,sub=run.direct?run.title:run.names[i]
 step=exam?'exam':'find'
 let h=`<div class="row spread"><div>${tag((run.direct?'Практика':run.title)+' · '+(run.done[i]+1)+' из '+a.length)}<h2>${sub}</h2></div>${run.id?B('Досье','evidence()','small'):B('Настройки','setup()','small')}</div>`
 if(run.tips&&!exam)h+=`<div class="rules"><div class="rule"><small>Связь слов</small><b>От какого слова задаём вопрос?</b></div><div class="rule"><small>Предлог</small><b>Нужен ли он?</b></div><div class="rule"><small>Форма</small><b>Какой падеж?</b></div></div>`
 h+=`<article class="card"><div class="bars">${a.length<41?a.map((x,n)=>`<i class="${n===run.done[i]?'n':n<run.done[i]?'p':''}"></i>`).join(''):`<i style="background:linear-gradient(to right,#56f8c9 ${100*run.done[i]/a.length}%,#574961 0%)"></i>`}</div><div id="work"></div><div role="status" class="notice" id="notice"></div></article>
 <div class="radio"><div class="portrait"></div><div><b>Мира</b> · ${exam?'Тренируем один тип ошибки из задания 8.':q.id>=194?'Проверь управление в целом абзаце. Сохрани авторскую мысль.':run.id?['Проверь сообщение. Если всё верно, оставь текст без изменений.','Сначала найди главное слово. Затем задай от него вопрос.'][run.done[i]%2]:'Управление · '+(q.id<167?'словарная карточка':titles[q.c])}</div></div>`
 panel('task',h,!run.direct)
 if(exam){$('#work').innerHTML=`<h3>Найди одно предложение с ошибкой управления.</h3><div class="stack" style="margin-top:14px">${exam.map((v,j)=>B(`<i>${j+1}</i>${v===q.id?source():correct(bank[v])}`,'chooseRow('+v+',this)','item')).join('')}</div>`;return}
 let words=source().replace(/[А-Яа-яЁё-]+/g,(w,pos)=>B(w,'locate('+(pos>=q.before.length&&pos<source().length-q.after.length)+',this)','word'))
 $('#work').innerHTML=`<div class="muted">Нажми на слово в ошибочном сочетании или выбери «Ошибки нет».</div><div class="sentence">${words}</div>${B('Ошибки нет','clean()')}`
}
function source(){return q.before+q.head+' '+(current.wrong?q.wrong[0]:q.right)+q.after}
function miss(msg,b){
 sound(0);if(b)b.classList.add('miss')
 current.miss=true;S.due[q.id]=current.wrong
 if(!S.history.includes(q.id))S.history.push(q.id)
 save();$('.errors').textContent='Ошибки · '+err().length
 $('#notice').textContent='× '+msg
}
function chooseRow(v,b){if(step!=='exam')return;v===q.id?fix():miss(bank[v].why+' Проверь другие строки.',b)}
function locate(ok,b){if(step!=='find')return;ok&&current.wrong?fix():miss('Здесь исправление не требуется. Проверь остальное предложение.',b)}
function clean(){if(step==='find')current.wrong?miss('Ошибка есть. Задай вопрос от главного слова к зависимому.'):passed()}
function fix(choices=false){
 step='edit';$('#notice').textContent=''
 const opts=shuffle([q.right,...q.wrong])
 $('#work').innerHTML=`${tag('Сочетание найдено · Исправь выделенную часть')}<div class="sentence">${q.before}<b>${q.head}</b> <mark>${q.wrong[0]}</mark>${q.after}</div>`+(run.typed&&!choices?`<p>Впиши только выделенную часть. Сохрани исходные слова и порядок слов.</p><form class="area" onsubmit="event.preventDefault();typedCheck()"><input id="edit" placeholder="Зависимая часть" autocomplete="off" spellcheck="false" aria-label="Исправленная форма"><button class="go">Проверить</button></form><div style="margin-top:14px">${B('Показать варианты','fix(true)','small')}</div>`:`<div class="answers">${opts.map(o=>B(o,'reply('+(o===q.right)+',this)')).join('')}</div>`)
 $('#edit')?.focus()
}
function typedCheck(){const val=norm($('#edit').value);if(!val)return
 if(val===norm(q.right)||val===norm(q.head+' '+q.right))return passed()
 if(q.wrong.map(norm).includes(val))return miss('Эта форма не подходит. Проверь предлог и падеж.')
 $('#notice').textContent='Формулировка отличается от ключа. Ответ не засчитан как ошибка. Проверь написание или открой варианты.'
}
function reply(ok,b){if(step!=='edit')return;ok?passed():miss('Проверь предлог и форму зависимого слова.',b)}
function passed(){
 if(step==='passed')return
 step='passed';sound()
 if(!current.miss){run.score++;delete S.due[q.id]}
 S.times[q.id]=(S.times[q.id]||0)+1
 run.done[zone]++;save()
 $('.errors').textContent='Ошибки · '+err().length
 $('#notice').textContent=''
 const last=completed(zone)
 $('#work').innerHTML=`${tag(current.wrong?'✓ Верно':'✓ Ошибки нет')}<div class="sentence">${correct(q,true)}</div><div class="why"><b>${q.head}</b>　${q.why}</div><div class="row spread"><span class="muted">${current.miss?'Карточка осталась в журнале для повтора.':'Верно с первой попытки'}</span>${B(last?(run.id?'Забрать улику':finished(run)===run.nodes.length?'Итоги':'К карте'):'Дальше','advance()','go')}</div>`
 const a=document.querySelectorAll('.rule')
 if(a.length){
 const prep=/^(по|согласно|вопреки|благодаря|подобно|сообразно|наперекор|наперерез|навстречу|вслед|вследствие|с|из|на|в)$/i.test(q.head)
 const ask=q.why.match(/^[^.!?]{1,35}\?/)
 a[0].innerHTML='<small>'+(prep?'Предлог':'Главное слово или сочетание')+'</small><b>'+q.head+'</b>'
 a[1].innerHTML='<small>Проверь связь</small><b>'+(ask?ask[0]:/^по$/i.test(q.head)&&q.c===9?'Когда?':/^(в|во|о|об|обо|за|под|с|на|к|из|у|перед|от|для|над|по|против|при) /i.test(q.right)?'С предлогом':'Падежная форма')+'</b>'
 a[2].innerHTML='<small>Зависимая часть</small><b>'+q.right+'</b>'
 a.forEach(x=>x.classList.add('lit'))
 }
 scrollTo(0,0)
}
function advance(){
 if(step!=='passed')return
 if(!completed(zone))return task(zone)
 if(run.id){map();sound(2);evidence(zone)}
 else if(finished(run)===run.nodes.length)summary()
 else map()
}
function summary(){
 const g=run;S.rounds++
 delete S.live[0]
 if(g.review&&S.backup){S.live[0]=S.backup;delete S.backup}
 S.last=Number(Object.keys(S.live)[0]||2);save();sound(2)
 panel('report',`<div class="card stack">${tag('Маршрут завершён')}<h1>${g.title}</h1><h2 class="mint">С первой попытки · ${g.score} из ${counts(g)}</h2><p>В журнале осталось карточек для повтора — ${err().length}.</p><div class="row">${err().length?B('Исправить ошибки','repeatErrors()','go'):''}${B('Новый патруль','patrol()')}${B('Выбрать тему','setup()')}${B('Все дела','cases()')}</div></div>`)
}

function resolveRun(){
 if(!run.id)return summary()
 if(run.id===2&&!run.phase)return radio()
 finale()
}
function radio(){
 panel('radio',`<div class="card stack">${tag('Последний приказ · Сравни радиограммы')}<h2>Какая запись поможет выбрать тоннель?</h2><p>Обе фразы грамматически верны. Найди ту, в которой сообщается о движении за другой машиной.</p>
 ${shuffle([B('Водитель следовал инструкции штаба.','radioAnswer(false,this)','item'),B('Фургон следовал за машиной сопровождения.','radioAnswer(true,this)','item')]).join('')}<div class="notice" id="notice" role="status"></div></div>`,true)
}
function radioAnswer(ok,b){
 if(!ok){b.classList.add('miss');sound(0);$('#notice').textContent='Следовал чему? Инструкции. Мы знаем, что водитель выполнял приказ, но пока не знаем, куда ехать.';return}
 sound();run.phase=1;save();finale()
}
const optionNames=[[],['Операция 51','Операция 52','Операция 53','Операция 54'],['Тоннель А','Тоннель Б','Тоннель В','Тоннель Г'],['Фотограф','Курьер','Реставратор','Переводчик'],['Марк','Борис','Степан','Глеб'],['Площадка 1','Площадка 2','Площадка 3','Площадка 4'],['Датчик ветра','Радиомаяк','Передатчик','Телеметр'],['Астра','Риф','Кобальт','Тайга'],['Рукопись I','Рукопись II','Рукопись III','Рукопись IV']]
function front([body,lamp,digit]){
 let color=body?'#ff4642':'#3faaff'
 return `<svg viewBox="0 0 162 96" aria-label="Машина спереди"><path fill="${color}" stroke="#130d20" stroke-width="3" d="M9 70V47L25 37L40 10H122L137 37L153 47V83H9Z"/><path fill="#1a2037" d="M33 36L45 15H117L129 36Z"/><path fill="#141025" d="M13 79h25v13H13zM124 79h25v13H124zM52 49H110L102 70H60Z"/><path stroke="#bad1d5" stroke-width="3" d="M56 54h50m-46 7h42"/><rect x="18" y="48" width="27" height="14" rx="4" fill="${lamp?'#21152f':'#fffca0'}"/><rect x="117" y="48" width="27" height="14" rx="4" fill="${lamp?'#fffca0':'#21152f'}"/><rect x="62" y="72" width="38" height="19" fill="white"/><text x="81" y="87" text-anchor="middle" font-size="18" fill="#150e28">••${digit?3:7}</text></svg>`
}
function finale(){
 let c=chapters[run.id],k=run.id
 panel('final',`${tag(run.title+' · Развязка')}<h1>${c[8]}</h1>
 <div class="stack" style="margin:14px 0">${c[3].map((x,i)=>`<div class="clue"><span><strong>${x}.</strong> ${c[6][i]}</span>　<b style="display:inline">${c[7][i][run.bits[i]]}</b></div>`).join('')}</div>
 ${k===2?'<p>Следовал за чем? За машиной. Камеры смотрят в лицо водителю. Его левая фара на снимке справа от нас.</p>':'<p>Сопоставь все три улики.</p>'}
 <div class="opts">${run.order.map((flip,i)=>{
 const bs=run.bits.map((v,j)=>j===flip-1?1-v:v)
 return B((k===2?front(bs):'')+'<b>'+optionNames[k][i]+'</b>'+bs.map((v,j)=>c[7][j][v]).join(' · '),'solve('+flip+','+i+',this)')
 }).join('')}</div><div class="notice" id="notice" role="status"></div>`,true)
}
function solve(f,i,b){
 const c=chapters[run.id]
 if(f){sound(0);b.classList.add('miss');$('#notice').textContent='Проверь улику «'+c[3][f-1]+'». Нужный признак — '+c[7][f-1][run.bits[f-1]]+'.';return}
 sound(2);let k=run.id,order=[2,1,3,4,5,6,7,8]
 S.won[k]=run.bits;delete S.live[k];let next=order.find(x=>!S.won[x])
 S.last=next||2;save()
 panel('win',`<article class="card stack"><div class="strip finish" style="${art(k)}"></div>${tag('Дело раскрыто · '+countWon()+' из 8')}<h1>${c[0]}</h1><h3 class="gold">${optionNames[k][i]}</h3><div style="font-size:20px">${c[9]}</div><div class="mint">С первой попытки · ${run.score} из ${counts(run)}</div>
 <div class="row">${next?B('Дальше · '+chapters[next][0],'launch('+next+')','go'):B('Патруль','patrol()','go')}${B('Повторить дело','launch('+k+')')}${err().length?B('Повторить ошибки','repeatErrors()'):''}${B('Все дела','cases()')}</div></article>`)
}
home()
