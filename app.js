'use strict'
const $=id=>document.getElementById(id), icon=name=>icons[name]||'', modal=$('modal')
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const storageKey='wordpop.tw.v1',groups=['第一組','第二組','第三組','第四組']
const defaults=()=>({active:0,seen:[[],[],[],[]],quiz:[[],[],[],[]],sound:true,auto:true,speed:1,moving:!matchMedia('(prefers-reduced-motion: reduce)').matches,voice:''})
let state=defaults(),saved=true,game,noticeTimer,ctx,token=0,playing,lesson,selected,quizState
try{
 const raw=JSON.parse(localStorage.getItem(storageKey))
 if(raw){
  for(const k of ['sound','auto','moving'])if(typeof raw[k]==='boolean')state[k]=raw[k]
  if(groups[raw.active]&&Number.isInteger(raw.active))state.active=raw.active
  if([.75,.9,1,1.15,1.3].includes(raw.speed))state.speed=raw.speed
  if(typeof raw.voice==='string')state.voice=raw.voice
  decks.forEach((d,k)=>{
   if(Array.isArray(raw.seen?.[k]))state.seen[k]=d.map((_,i)=>i).filter(i=>raw.seen[k].includes(i))
   if(Array.isArray(raw.quiz?.[k]))state.quiz[k]=raw.quiz[k].filter(n=>Number.isInteger(n)&&n>=0&&n<=5).slice(-40)
  })
 }
}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{if(saved)tell('目前無法儲存進度，請保持分頁開啟。');saved=false}}
function motion(){return state.moving}
function tell(s){clearTimeout(noticeTimer);$('notice').textContent=s;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,3000)}
function switchTo(k){
 stopTour();closeCard();state.active=k;save();game.home();refresh()
}
function refresh(){
 const k=state.active
 $('total').innerHTML=icon('star')+'<span>'+state.seen.flat().length+' <small>/ 89</small></span><i class="totalTrack"><em style="width:'+100*state.seen.flat().length/89+'%"></em></i>'
 $('sound').innerHTML=icon(state.sound?'volume-2':'volume-x')
 $('sound').setAttribute('aria-pressed',state.sound)
 $('groups').innerHTML=decks.map((d,i)=>{
  let a=['#2984fb','#ff7843','#15be92','#a56af6'][i],b=['#144eac','#aa421e','#06715d','#6f36ad'][i],c=['#deeeff','#ffeadb','#d4f7ee','#eee2ff'][i]
  return '<button class="group" style="--color:'+a+';--dark:'+b+';--pale:'+c+'" onclick="switchTo('+i+')" aria-pressed="'+(k===i)+'">'+icon(['star','heart','flower-2','rocket'][i])+'<b>'+groups[i]+'</b><small>'+state.seen[i].length+' / '+d.length+'</small></button>'
 }).join('')
 game.setGrid(decks[k].length,state.seen[k],k)
 $('random').innerHTML=icon('dices')+'<span>'+(remaining().length?'隨機戳':'隨機複習')+'</span>'
}
function flat(){
 const m=$('world')
 m.className='flat';m.innerHTML='<h2>單字戳戳樂</h2><div id="grid"></div>'
 $('host').hidden=true;$('home').hidden=true;$('targets').replaceChildren()
 return {home(){},punch(){},wave(){},setGrid(n,seen){
  $('grid').style.gridTemplateColumns='repeat('+(n===24?6:5)+',1fr)'
  $('grid').innerHTML=Array.from({length:n},(_,i)=>'<button aria-label="第 '+(i+1)+' 格" onclick="pop('+i+')" class="'+(seen.includes(i)?'done':'')+'">'+(seen.includes(i)?'✓':'')+(i+1)+'</button>').join('')
 }}
}
async function boot(){
 await Promise.allSettled([document.fonts.load('700 36px Pop'),document.fonts.load('900 82px Heavy','單字戳戳樂')])
 try{game=createPark($('world'))}catch(e){console.warn('3D unavailable',e);game=flat();tell('此裝置無法啟動 WebGL，已切換成平面遊戲。')}
 refresh()
 const canvas=$('world').querySelector('canvas')
 if(canvas)canvas.addEventListener('webglcontextlost',()=>{game.stop();game=flat();refresh();tell('顯示中斷，已保留進度並切換成平面遊戲。')})
}
function remaining(){return decks[state.active].map((_,i)=>i).filter(i=>!state.seen[state.active].includes(i))}
function choose(a){return a[Math.floor(Math.random()*a.length)]}
function randomPop(){let a=remaining();pop(a.length?choose(a):Math.floor(Math.random()*decks[state.active].length))}
function closeCard(){silence();if(modal.open)modal.close()}
function show(heading,html){
 modal.classList.remove('reveal')
 modal.innerHTML='<div class="row"><h2 id="heading">'+heading+'</h2><button class="round" onclick="closeCard()" aria-label="關閉">'+icon('x')+'</button></div><div class="stack">'+html+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;modal.querySelector('.round').focus({preventScroll:true})
}
modal.addEventListener('cancel',()=>silence())
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCard()}})
function pop(i){
 stopTour()
 const k=state.active,seen=state.seen[k],fresh=!seen.includes(i)
 if(fresh){seen.push(i);save();refresh();game.punch(i);effect()}
 card(k,i,false,fresh)
 if(fresh){
  const key=$('targets').children[i]
  if(key&&motion()&&Element.prototype.animate){
   const r=key.getBoundingClientRect()
   modal.style.setProperty('--dx',r.x+r.width/2-innerWidth/2+'px')
   modal.style.setProperty('--dy',r.y+r.height/2-innerHeight/2+'px')
   modal.classList.add('reveal')
   for(let j=0;j<10;j++){
    const shard=document.createElement('span'),angle=j*Math.PI/5
    $('confetti').append(shard)
    Object.assign(shard.style,{left:r.x+r.width/2+'px',top:r.y+r.height/2+'px',background:j%2?'#ffbe18':'#fff18a',clipPath:'polygon(0 0,100% 10%,75% 100%)'})
    shard.animate([{transform:'scale(.5)'},{transform:'translate('+Math.cos(angle)*r.width*1.42+'px,'+Math.sin(angle)*r.width*1.42+'px) rotate('+j*67+'deg)',opacity:0}],{duration:480,easing:'ease-out'}).onfinish=()=>shard.remove()
   }
  }
  celebrate(!remaining().length)
 }
}
function card(k,i,fromBook=false,fresh=false){
 silence();const d=decks[k],x=d[i],done=state.seen[k].length===d.length
 selected={k,i}
 const title=groups[k]+' · '+String(i+1).padStart(2,'0')+' / '+d.length
 show(title,
 (fresh&&done?'<div class="example">'+icon('trophy')+(state.seen.flat().length===89?' 恭喜集滿全部 89 個單字！':' 太棒了！這一組已經全部戳完。')+'</div>':'')+
 '<div class="row"><h3 class="word grow" style="font-size:min(9vw,48px,'+(118/x.word.length)+'vw,'+(620/x.word.length)+'px)" lang="en">'+x.word+'</h3><button class="round" aria-label="播放單字" onclick="readPart(0)">'+icon('volume-2')+'</button></div>'+
 '<p class="meaning"><b>'+x.pos+'</b>'+x.meaning+'</p>'+
 '<div class="example"><div class="row"><h3 class="grow">應用例句</h3><button class="round" aria-label="播放例句" onclick="readPart(1)">'+icon('volume-2')+'</button></div><div class="english" lang="en">'+highlight(x)+'</div><p>'+x.zh+'</p></div>'+
 '<div id="feedback" class="hint" role="status"></div>'+
 '<div class="row"><button class="minor grow" onclick="readFull()">'+icon('headphones')+'整卡導讀</button>'+
 (fromBook?'<button class="primary grow" onclick="book('+k+')">回圖鑑</button>':done?'<button class="primary grow" onclick="startQuiz('+k+')">挑戰測驗</button>':'<button class="primary grow" onclick="randomPop()">'+icon('dices')+'再戳一格</button>')+'</div>'+
 (fromBook?'<div class="row"><button class="minor grow" onclick="card('+k+','+((i+d.length-1)%d.length)+',true)">上一張</button><button class="minor grow" onclick="card('+k+','+((i+1)%d.length)+',true)">下一張</button></div>':''))
 if(done&&!fromBook&&state.seen.flat().length<89){
  let next=(k+1)%4
  while(state.seen[next].length===decks[next].length)next=(next+1)%4
  modal.querySelector('.stack').insertAdjacentHTML('beforeend','<button class="minor" onclick="switchTo('+next+')">繼續挑戰'+groups[next]+icon('arrow-right')+'</button>')
 }
 if(state.sound&&state.auto)readPart(0)
}
function highlight(x){return x.en.replace(new RegExp('\\b'+x.word+'\\b','i'),s=>'<mark>'+s+'</mark>')}
// Audio is interrupted whenever the learner changes cards or leaves a tour.
function toggleSound(){state.sound=!state.sound;silence();save();refresh();if(lesson)tourStep(lesson.i,lesson.paused);tell(state.sound?'已開啟聲音':'已靜音，導覽仍會顯示字幕')}
function effect(){
 if(!state.sound)return
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
  osc.frequency.setValueAtTime(720,t);osc.frequency.exponentialRampToValueAtTime(132,t+.11)
  gain.gain.setValueAtTime(.13,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.135)
  osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(t+.14)
 }catch{}
}
function celebrate(big){
 if(!motion()||!Element.prototype.animate)return
 for(let i=0;i<(big?70:26);i++){
  let el=document.createElement('span');el.className='paper';modal.append(el)
  el.style.background=choose(['#ff4d60','#ffce00','#10ede4','#8864fa','#fff'])
  let x=(Math.random()-.5)*75,y=-16-Math.random()*36
  el.animate([{transform:'scale(0)'},{transform:'translate('+x+'vw,'+y+'vh) rotate(120deg)',opacity:1,offset:.38},{transform:'translate('+x*1.25+'vw,58vh) rotate(650deg)',opacity:0}],{duration:900+Math.random()*650}).onfinish=()=>el.remove()
 }
}
const synth=window.speechSynthesis
function silence(){
 token++;if(playing){playing.pause();playing.onended=null;playing.onerror=null;playing=null}
 synth?.cancel()
}
function voices(){return (synth?.getVoices()||[]).filter(v=>/^zh|^cmn/i.test(v.lang)&&!/HK|yue/i.test(v.lang))}
function twVoice(){return voices().find(v=>v.name===state.voice)||voices().find(v=>/TW/i.test(v.lang))||voices()[0]}
function speakText(text,lang,seq,done){
 if(seq!==token)return
 const fallback=()=>{if(seq===token)setTimeout(()=>{if(seq===token)done()},Math.max(1850,text.length*245/state.speed))}
 if(!state.sound||!synth||!window.SpeechSynthesisUtterance)return fallback()
 let u=new SpeechSynthesisUtterance(text),end=false,timer
 u.lang=lang;u.rate=state.speed
 if(lang==='zh-TW'&&twVoice()){u.voice=twVoice();u.lang=u.voice.lang}
 const next=ok=>{if(end||seq!==token)return;end=true;clearTimeout(timer);if(ok)done();else fallback()}
 u.onend=()=>next(true);u.onerror=()=>next(false)
 timer=setTimeout(()=>next(true),5000+text.length*470/state.speed)
 try{synth.speak(u)}catch{next(false)}
}
const filename=(k,i,part)=>'sounds/'+String(([0,24,49,69][k]+i)*2+part).padStart(3,'0')+'.mp3'
function english(k,i,part,seq,done){
 if(seq!==token)return
 let x=decks[k][i],s=part?x.en:x.word
 if(!state.sound)return setTimeout(()=>{if(seq===token)done()},1800)
 playClip(filename(k,i,part),seq,done,()=>speakText(s,'en-US',seq,done))
}
// Reuse the media element unlocked by the learner's tap throughout a tour.
const player=new Audio()
function playClip(url,seq,done,fallback){
 const a=player
 let failed=false
 a.src=url
 playing=a;a.playbackRate=state.speed
 a.onended=()=>{if(seq===token)done()}
 const fail=()=>{if(seq!==token||failed)return;failed=true;a.onended=null;a.onerror=null;fallback()}
 a.onerror=fail;a.play().catch(fail)
}
function playList(steps,finish=()=>{}){
 silence();let seq=token
 function next(){
  if(seq!==token)return
  let item=steps.shift()
  if(!item){if($('feedback'))$('feedback').textContent='';finish();return}
  if($('feedback'))$('feedback').textContent=item.label||''
  if(item.s){
   const fallback=()=>speakText(item.s,'zh-TW',seq,next)
   if(state.sound&&!state.voice&&item.track!=null)playClip('tw/'+item.track+'.mp3',seq,next,fallback)
   else fallback()
  }
  else english(item.k,item.i,item.part,seq,next)
 }
 next()
}
function readPart(part){
 if(!state.sound){$('feedback').innerHTML='目前為靜音。<button class="minor" onclick="toggleSound();readPart('+part+')">開啟聲音並播放</button>';return}
 playList([{...selected,part,label:part?'正在朗讀例句…':'正在朗讀單字…'}])
}
function narration(k,i,translation=false){
 const x=decks[k][i],index=decks.slice(0,k).reduce((n,d)=>n+d.length,i)
 return {s:translation?x.zh:x.meaning,track:10+2*index+Number(translation),label:translation?'例句翻譯':'中文解釋'}
}
function readFull(){
 if(!state.sound){$('feedback').innerHTML='目前為靜音。<button class="minor" onclick="toggleSound();readFull()">開啟聲音並導讀</button>';return}
 const {k,i}=selected,x=decks[k][i]
 playList([{k,i,part:0,label:'單字發音'},narration(k,i),{k,i,part:1,label:'英文例句'},narration(k,i,true)])
}
function hostTalk(){game.wave();guide()}
function guide(k){
 closeCard();stopTour();game.wave()
 let pages=[
 '歡迎來到單字戳戳樂！我是小波。今天的任務是探索四座單字區，把八十九個英文單字全部收進圖鑑。',
 '先看下方的四個組別。第一組有二十四格，第二組有二十五格，第三組和第四組各有二十格。你可以自由換組，進度會分開保留。',
 '圓形紙蓋上的數字，對應講義上的單字編號。點一格戳開，就能聽到英文發音。先跟著念一次，再看看它的詞性與中文意思。',
 '每張卡片都有一個例句。黃色標記就是今天要學的字。請試著遮住翻譯，從上下文推測句意，再用喇叭按鈕跟讀。',
 '按整卡導讀，就會依序聽到英文單字、中文解釋、英文例句和中文翻譯。想放慢速度，可以從右上角的齒輪調整。',
 '戳開後的格子會變成藍色，並出現勾勾。點它可以複習。按隨機戳，或是點扭蛋機，就能抽到這一組還沒開過的單字。',
 '左上角的星星顯示總進度。點星星或單字圖鑑，可以查閱所有單字。選擇整組導讀，系統會依照順序帶你讀完整組。',
 '每組都有五題小測驗。你會遇到看解釋選單字，還有根據句意填空的題目。答完就會看到解析，最後還能複習錯題。',
 '拖曳畫面可以旋轉視角。電腦用滾輪，手機用兩根手指縮放。想看完整攤位，隨時都能按回到全景。點一下摩天輪也能讓它停下來。',
 '準備好了嗎？現在挑一個你喜歡的號碼。每戳出一個新單字，就試著用自己的生活經驗造一句話。'
 ].map((s,track)=>({text:s,steps:[{s,track}]}))
 if(k!==undefined)pages=decks[k].map((x,i)=>({text:x.word+' · '+x.pos+' '+x.meaning+'\n'+x.en+'\n'+x.zh,steps:[{k,i,part:0},narration(k,i),{k,i,part:1},narration(k,i,true)]}))
 lesson={pages,i:0,k,paused:false};tourStep(0)
}
function stopTour(){silence();$('tour').hidden=true;lesson=null}
function tourStep(i,pause=false){
 if(!lesson)return
 const {pages,k}=lesson
 if(i>=pages.length){stopTour();tell('導覽結束，換你試試看！');return}
 silence();lesson.i=Math.max(i,0);lesson.paused=pause
 const page=pages[lesson.i],t=$('tour');t.hidden=false
 t.innerHTML='<div><b>'+(k===undefined?'玩法導覽':groups[k]+'導讀')+' '+(lesson.i+1)+' / '+pages.length+'</b>'+
 '<button aria-label="上一段" onclick="tourStep(lesson.i-1)">'+icon('chevron-left')+'</button>'+
 '<button aria-label="'+(pause?'繼續':'暫停')+'" onclick="tourStep(lesson.i,!lesson.paused)">'+icon(pause?'play':'pause')+'</button>'+
 '<button aria-label="下一段" onclick="tourStep(lesson.i+1)">'+icon('chevron-right')+'</button>'+
 '<button aria-label="結束導覽" onclick="stopTour()">'+icon('x')+'</button></div><p style="white-space:pre-line" aria-live="polite"></p>'
 t.querySelector('p').textContent=page.text
 if(!pause)playList(page.steps.slice(),()=>{const key=token,n=lesson.i;setTimeout(()=>{if(token===key)tourStep(n+1)},450)})
}
function book(k=state.active){
 stopTour();const seen=state.seen[k],scores=state.quiz[k],d=decks[k]
 show('單字圖鑑 · '+state.seen.flat().length+' / 89',
 '<div class="tab">'+groups.map((s,j)=>'<button class="'+(j===k?'on':'')+'" onclick="book('+j+')">'+s+'</button>').join('')+'</div>'+
 '<div class="row"><button class="minor grow" onclick="guide('+k+')">'+icon('headphones')+'整組導讀</button><button class="primary grow" onclick="startQuiz('+k+')">'+icon('graduation-cap')+'五題測驗</button></div>'+
 '<div class="meter" aria-label="本組進度"><div style="width:'+100*seen.length/d.length+'%"></div></div>'+
 '<div class="hint">已戳 '+seen.length+' / '+d.length+' 格，查閱圖鑑不計入進度。'+(scores.length?'<br>最近 '+scores.length+' 次測驗　上次 '+scores.at(-1)+' / 5　最高 '+Math.max(...scores)+' / 5':'')+'</div>'+
 '<div class="list">'+d.map((x,i)=>'<button onclick="card('+k+','+i+',true)"><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+x.word+'</strong><span>'+x.meaning.split(/[，。、]/)[0].slice(0,7)+'</span>'+(seen.includes(i)?icon('circle-check'):icon('chevron-right'))+'</button>').join('')+'</div>')
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startQuiz(k){
 silence()
 quizState={k,qs:shuffle(decks[k].map((_,i)=>i)).slice(0,5),errors:[],n:0};question()
}
function question(){
 const q=quizState,{k,qs,n,errors}=q
 if(n>=5){
  let score=5-errors.length
  state.quiz[k]=[...state.quiz[k],score].slice(-40);save()
  show('測驗完成 · '+score+' / 5','<div class="example">'+(score===5?'全對！你可以挑戰下一組了。':'這次答對 '+score+' 題。再看一次這些單字的意思。')+'</div>'+errors.map(i=>'<div><h3>'+decks[k][i].word+'</h3>'+decks[k][i].meaning+'<p class="hint">'+decks[k][i].en+'</p></div>').join('')+'<div class="row"><button class="minor grow" onclick="book('+k+')">回圖鑑</button><button class="primary grow" onclick="startQuiz('+k+')">再試一次</button></div>')
  return
 }
 q.answered=false
 const d=decks[k],i=qs[n],x=d[i],opts=shuffle([i,...shuffle(d.map((_,a)=>a).filter(a=>a!==i)).slice(0,3)])
 show(groups[k]+'測驗 · '+(n+1)+' / 5','<div class="example"><h3>'+(n%2?'選出適合填入的單字':'依詞義選出單字')+'</h3><p>'+(n%2?x.en.replace(new RegExp('\\b'+x.word+'\\b','i'),'_____'):x.meaning)+'</p></div><div class="list">'+opts.map(j=>'<button data-index="'+j+'" onclick="checkAnswer('+j+')">'+d[j].word+'</button>').join('')+'</div><div id="answer" role="status"></div>')
}
function checkAnswer(j){
 let q=quizState;if(q.answered)return;q.answered=true
 let i=q.qs[q.n++],x=decks[q.k][i]
 if(i!==j)q.errors.push(i)
 for(let el of modal.querySelectorAll('[data-index]')){el.disabled=true;el.className=+el.dataset.index===i?'correct':+el.dataset.index===j?'wrong':''}
 $('answer').innerHTML='<p>'+(i===j?'答對了！':'正確答案是 ')+x.word+'，'+x.meaning+'</p><p class="hint">'+highlight(x)+'<br>'+x.zh+'</p><button style="margin-top:12px;width:100%" class="primary" onclick="question()">'+(q.n===5?'查看成績':'下一題')+'</button>'
 $('answer').scrollIntoView({block:'nearest'})
}
function dashboard(){
 stopTour()
 const n=state.seen.flat().length
 show('學習進度','<div class="report"><strong>'+n+' / 89</strong> 個單字已收集<div class="meter"><div style="width:'+100*n/89+'%"></div></div>'+
 (n===89?'四組都集滿了！': '再戳 '+(89-n)+' 格就能集滿圖鑑。')+'</div>'+
 decks.map((d,k)=>{
 const count=state.seen[k].length,scores=state.quiz[k]
 return '<div class="reportRow"><div class="row"><b>'+groups[k]+'　'+count+' / '+d.length+'</b><button class="minor" onclick="switchTo('+k+')">'+(count===d.length?'複習':'去戳戳')+icon('chevron-right')+'</button></div><div class="meter"><div style="width:'+100*count/d.length+'%"></div></div><div class="hint">'+(scores.length?'測驗 '+scores.length+' 次　最近 '+scores.at(-1)+' / 5　最高 '+Math.max(...scores)+' / 5':'尚未測驗')+'</div></div>'
 }).join('')+'<button class="primary" onclick="book()">'+icon('book-open')+'單字圖鑑</button>')
}
let offline='首次連線時會準備離線教材。'
function settings(){
 stopTour()
 show('遊戲設定',
 '<label>開卡自動念單字<input type="checkbox" '+(state.auto?'checked':'')+' onchange="state.auto=this.checked;save()"></label>'+
 '<label>場景動態與彩帶<input type="checkbox" '+(state.moving?'checked':'')+' onchange="state.moving=this.checked;save()"></label>'+
 '<label>播放速度<select onchange="state.speed=+this.value;save()">'+[.75,.9,1,1.15,1.3].map(s=>'<option '+(s===state.speed?'selected':'')+' value="'+s+'">'+s+' 倍</option>').join('')+'</select></label>'+
 '<label>中文導覽<select id="voice" onchange="state.voice=this.value;save()"><option value="">台灣華語（內建）</option></select></label>'+
 '<div class="hint">'+'預設使用內附台灣華語，可改用裝置語音。'+'英文單字和例句使用內附錄音。<br>'+offline+'</div>'+
 '<button class="minor" onclick="guide()">'+icon('headphones')+'玩法與操作導覽</button>'+
 '<button class="minor" onclick="full()">'+icon('fullscreen')+'切換全螢幕</button>'+
 '<button class="minor danger" onclick="confirmClear()">'+icon('rotate-ccw')+'重玩'+groups[state.active]+'</button>')
 for(const v of voices())$('voice').add(new Option(v.name+' · '+v.lang,v.name,false,v.name===state.voice))
}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();closeCard()}
 catch{closeCard();tell('此瀏覽器不支援全螢幕，請試試加入主畫面。')}
}
function confirmClear(){
 show('重玩'+groups[state.active]+'嗎？','<p>這一組的戳洞進度將會歸零。其他組和歷次測驗成績都會保留。</p><div class="row"><button class="minor grow" onclick="settings()">取消</button><button class="minor danger grow" onclick="state.seen[state.active]=[];switchTo(state.active)">確認重玩</button></div>')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)stopTour()})
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>offline='離線教材已就緒，中英文皆可離線播放。').catch(()=>offline='無法建立離線快取，請維持網路連線。')
}else offline='以 HTTPS 或 localhost 開啟才能使用 PWA 離線快取。'
boot()
