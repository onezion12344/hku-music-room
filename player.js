'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const art=i=>'art/'+i+'.webp', audio=$('#audio'), drawer=$('#drawer'), view=$('#view');
const icons={
 play:'<path d="M6 4Q6 2.7 7.4 3.4L20 11.1Q21.5 12 20 12.9L7.4 20.6Q6 21.3 6 20Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
 next:'<path d="M4 5l11 7L4 19z" fill="currentColor"/><path stroke-width="2.6" d="M19 5v14"/>',
 prev:'<path d="M20 5L9 12l11 7z" fill="currentColor"/><path stroke-width="2.6" d="M5 5v14"/>',
 back:'<path d="m15 5-7 7 7 7"/>',forward:'<path d="m9 5 7 7-7 7"/>',
 search:'<circle cx="10.4" cy="10.4" r="7.4"/><path d="m16 16 5 5"/>',
 heart:'<path d="M20.3 5.5a5.5 5.5 0 0 0-7.8 0l-.5.55-.55-.55a5.5 5.5 0 0 0-7.8 7.8L12 21l8.3-7.7a5.5 5.5 0 0 0 0-7.8Z"/>',
 sound:'<path d="m3 9 4 0 5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM17 10l5 5m-5 0 5-5"/>',
 queue:'<path d="M3 6h18M3 12h11M3 18h8m7-6 4 3-4 3z" />',
 lyrics:'<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 shuffle:'<path d="m17 3 4 4-4 4M3 7h1c5 0 6 10 12 10h5m-4-4 4 4-4 4M3 17c3 0 4-.6 5.6-2.5M21 7h-5q-2 0-3.5 2"/>',
 repeat:'<path d="M4 11V8a2 2 0 0 1 2-2h14l-3-3m3 3-3 3m3 4v3a2 2 0 0 1-2 2H4l3 3m-3-3 3-3"/>',
 one:'<path d="M4 11V8a2 2 0 0 1 2-2h14l-3-3m3 3-3 3m3 4v3a2 2 0 0 1-2 2H4l3 3m-3-3 3-3M11 11l1.6-1v4"/>',
 eq:'<path d="M4 10v4M8 5v14M12 8v8M16 3v18M20 8v8"/>'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'}
all('[data-ic]').forEach(el=>el.innerHTML=icon(el.dataset.ic));
const btn=(action,ic,title,id='',cl='')=>'<button class="'+cl+'" data-act="'+action+'" data-id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(ic)+'</button>';
const {tracks,lines}=catalog, byId=Object.fromEntries(tracks.map(t=>[t.id,t]));
const picks=tracks.slice(0,6), named=ids=>ids.map(id=>byId[id]), cover=t=>'<img src="'+art(t.art)+'" alt="">';
const pad=n=>String(n).padStart(2,'0'),clock=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const duration=t=>clock(Math.round(t.duration));
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('hkumusic.'+k))??def}catch{return def}};
const save=(k,v)=>{try{localStorage.setItem('hkumusic.'+k,JSON.stringify(v));return true}catch{return false}};
const favorites=new Set(read('like',[]).filter(id=>byId[id]));
const heroIds=['virtue','choir','piano'], categories=[['all','全部'],['hku','明我以德'],['round','再走一圈'],['lab','声乐实验']];
const sets={
 one:['再走一圈','一段告别词，三条旋律。播放中切换，会从新版本的同一句歌词开始。','piano choir folk'],
 song:['明我以德','留在相同的播放位置，切换完整合唱、人声与伴奏。可从 00:44 开始听第一段副歌。','virtue vocal backing early early-voices'],
 study:['一段副歌的六次变化','从粤语原唱到英文成品。第三段是自由生成的另一条旋律，其余片段可在相同进度切换。','take1 take2 take3 take4 take5 take6'],
 small:['合唱编制','同一段副歌，分别用十四轨、五轨和九轨演唱。切换纯人声，听清楚每个声部。','ensemble chamber lower ensemble-vocal chamber-vocal lower-vocal base'],
 band:['交响进行曲','从管弦乐队开始，再加入英文合唱。两版保持相同的播放位置。','march brass'],
 game:['张江的雨夜','《再走一圈》的早期游戏片尾曲。旋律改编自《明我以德》，与三版独立创作不同。','game box game-band'],
 dryb:['副歌音色','同一句副歌，比较起音和颤音。所有片段均去掉伴奏与混响。','dryb1 dryb2 dryb3 dryb4 dryb5'],
 drya:['主歌音色','听同一句主歌从六轨叠唱到独唱，再到三声部和声。','drya1 drya2 drya3 drya4 drya5']
};
let page='home',heroIndex=0,group='all',set='one',query='',selected=byId.virtue,queue=picks,shown=picks,shuffle=false,repeat=0,curPanel='',lineIndex=-1,notifyTimer,pending=null,held=0;
const seek=$('#seek'), search=$('#search'), panel=$('#panel');
function notice(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2750)}
function hero(){
 const t=byId[heroIds[heroIndex]],m=!heroIndex;
 return '<section class="hero '+(m?'':'alt')+'" aria-label="本期精选"><div class="heroArt" style="--picture:url('+(m?'art/campus.webp':art(t.art))+')"></div><div class="wrap heroInside"><div class="heroCopy"><div class="eyebrow"><b>本期精选</b><span>FEATURED</span></div>'+
 (m?'<h1>明我以德</h1><div class="heroSub" lang="en">Let Virtue Shine</div>':'<h1 class="roman" lang="en">One Last <i>Round</i></h1><div class="heroSub">再走一圈</div>')+
 '<div class="meta"><span>'+(m?'香港大学百周年纪念歌曲':'游戏片尾曲选段')+'</span><i></i><span>'+t.version+'版</span><i></i><time>'+duration(t)+'</time></div><div class="heroControls"><button class="primary" data-act="track" data-id="'+t.id+'">'+icon('play')+'立即播放</button><button class="secondary" data-act="lyrics" data-id="'+t.id+'">'+icon('lyrics')+'同步歌词</button></div></div>'+
 '<div class="pager"><div class="dots">'+heroIds.map((id,i)=>'<button aria-label="精选 '+(i+1)+' '+byId[id].version+'" class="'+(heroIndex===i?'active':'')+'" data-act="slide" data-id="'+i+'"></button>').join('')+'</div><div class="arrows">'+btn('slide','back','上一张',String((heroIndex+2)%3))+btn('slide','forward','下一张',String((heroIndex+1)%3))+'</div></div></div></section>'
}
function card(t){
 return '<article><button aria-label="播放 '+t.title+' '+t.version+'" class="cover" data-act="track" data-id="'+t.id+'">'+cover(t)+'<span class="over">'+icon('play')+'</span></button><button data-act="lyrics" data-id="'+t.id+'" class="cardTitle">'+t.title+'</button><div class="caption">'+t.version+'版<i class="dot"></i>'+duration(t)+'</div></article>'
}
function row(t,i,compact=false){
 const id=t.id;
 return '<div class="row" data-row="'+id+'"><button class="pos" data-act="track" aria-label="播放 '+t.version+'" data-id="'+id+'">'+pad(i+1)+'</button><button data-act="track" data-id="'+id+'" class="record">'+cover(t)+'<span><b>'+t.title+'</b><small>'+t.version+'</small></span></button><div class="rowRight">'+(compact?'':btn('lyrics','lyrics',lines[t.lyric]?'歌词与详情':'曲目详情',id))+btn('like','heart','收藏 '+t.version,id)+'<time>'+duration(t)+'</time>'+(compact?'':'<a class="download" aria-label="下载 '+t.version+'" title="下载 MP3" href="audio/'+id+'.mp3" download="'+t.title+' - '+t.version+'.mp3">'+icon('down')+'</a>')+'</div></div>'
}
const rows=arr=>arr.map((t,i)=>row(t,i)).join('');
const tags=(items,id,action)=>'<div class="tags">'+items.map(([k,v])=>'<button class="pill '+(id===k?'active':'')+'" data-act="'+action+'" data-id="'+k+'">'+v+'</button>').join('')+'</div>';
function heading(text,to){return '<div class="heading"><h2>'+text+'</h2><a class="all" href="#'+to+'">查看全部 '+icon('forward')+'</a></div>'}
function home(){
 shown=picks;
 return hero()+'<div class="wrap collection">'+heading('精选曲目','tracks')+'<div class="shelf">'+picks.map(card).join('')+'</div><div class="lower">'+heading('版本对比','studio')+
 ['one','song','study'].map(k=>'<div class="row"><a class="record" href="#studio/'+k+'">'+cover(byId[sets[k][2].split(' ')[0]])+'<span><b>'+sets[k][0]+'</b><small>'+sets[k][1]+'</small></span></a><a class="all" href="#studio/'+k+'">'+sets[k][2].split(' ').length+' 版'+icon('forward')+'</a></div>').join('')+'</div></div>';
}
const playall=()=>'<button class="pill" data-act="all">'+icon('play')+'播放全部</button>';
function listPage(){
 const likes=page==='likes';
 const norm=s=>s.toLowerCase().replace(/\s/g,'');
 shown=likes?named([...favorites].reverse()):tracks.filter(t=>(group==='all'||t.group===group)&&norm([t.title,t.version,t.detail,t.group==='round'?'One Last Round 再走一圈':'明我以德 Let Virtue Shine',t.id].join(' ')).includes(norm(query)));
 return '<div class="wrap page"><div class="heading"><h1>'+(likes?'我的收藏':query?'搜索结果':'全部曲目')+'</h1>'+(shown.length?playall():'')+'</div>'+
 (likes?'':tags(categories,group,'filter'))+
 (shown.length?rows(shown):'<div class="empty"><h2>'+(likes?'还没有收藏':'没有匹配的曲目')+'</h2>'+(likes?'点击曲目旁的爱心，在这台设备上保存收藏。':'试试搜索「合唱」或「钢琴」。')+'<br><button class="pill" style="margin-top:20px" data-act="reset">浏览全部曲目</button></div>')+'</div>';
}
function studio(){
 const [name,description,ids]=sets[set];
 shown=named(ids.split(' '));
 return '<div class="wrap page"><h1>对比试听</h1>'+tags(Object.entries(sets).map(([k,v])=>[k,v[0]]),set,'set')+'<div class="vHead">'+cover(shown[0])+'<div><h2>'+name+'</h2><p>'+description+'</p><div class="btns">'+playall()+(set==='song'?'<button class="pill" data-act="chorus">从副歌听起</button>':'')+'<button class="pill" data-act="loop" aria-pressed="'+(repeat===2)+'">'+icon('repeat')+(repeat===2?'关闭单曲循环':'单曲循环')+'</button></div></div></div>'+rows(shown)+'</div>'
}
function scoreLinks(k,keys){
 return keys.map(ext=>'<a href="scores/'+k+'.'+ext+'" '+(ext==='pdf'?'target="_blank" rel="noopener"':'download')+'>'+icon(ext==='pdf'?'lyrics':'down')+(ext==='mid'?'MIDI':ext.toUpperCase())+'</a>').join('')
}
function scores(){
 const books=[['english','英文合唱简谱','virtue',['pdf','lrc','txt']],['notation','粤语主旋律简谱','guide',['pdf','mid','png']],['march','交响进行曲简谱','march',['pdf','mid']],['adapt','早期英文填词简谱','early',['pdf','lrc']]];
 shown=named(['virtue','guide','march','early','piano','choir','folk','game']);
 return '<div class="wrap page"><h1>乐谱与下载</h1><p class="note">《明我以德》四份简谱。点击谱面阅读 PDF，播放音乐时也能翻阅。</p><a href="scores/follow.html" class="primary" style="margin-bottom:28px">'+icon('play')+'跟谱听钢琴</a><div class="gallery">'+books.map(([k,n,id,links])=>'<article><a class="sheet" href="scores/'+k+'.pdf" target="_blank" rel="noopener"><img src="scores/'+k+'.jpg" alt="'+n+'"></a><h3>'+n+'</h3><div class="lineTools">'+btn('track','play','试听 '+n,id)+scoreLinks(k,links)+'</div></article>').join('')+'</div><div class="lower"><h2>One Last Round</h2><p class="note" style="margin-top:10px">前两句的钢琴版听写与四声部合唱试排可下载为 MIDI。另有完整游戏片尾曲的分声部谱。</p>'+
 [['piano','钢琴独唱 · 前两句',['mid','lrc']],['choir','室内合唱 · 前两句',['mid','lrc']],['folk','木吉他民谣',['lrc']],['game','张江 · 游戏片尾曲',['mid','lrc']]].map(([id,n,links])=>'<div class="row"><button class="record" data-act="track" data-id="'+id+'">'+cover(byId[id])+'<span><b>'+n+'</b></span></button><div class="lineTools">'+scoreLinks(id,links)+'</div></div>').join('')+
 '<a class="pill" style="margin-top:18px" href="extras/OLR-Voice-Test.zip" download>'+icon('down')+'试唱谱与控制脚本 ZIP</a></div></div>';
}
function render(){
 view.innerHTML=page==='home'?home():page==='studio'?studio():page==='scores'?scores():listPage();
 all('nav a,#likes').forEach(a=>a.classList.toggle('current',a.hash==='#'+page));
 state();
}
function route(){
 const [key,arg]=location.hash.slice(1).split('/');
 page=['home','tracks','likes','scores','studio'].includes(key)?key:'home';
 if(page==='studio')set=Object.hasOwn(sets,arg)?arg:'one';
 if(page!=='tracks'){query=search.value='';group='all'}
 closePanel();render();window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);

function state(){
 const running=!audio.paused;
 const playing=t=>running&&t===selected;
 $('#play').innerHTML=icon(running?'pause':'play');$('#play').ariaLabel=running?'暂停':'播放';
 all('.heroControls .primary').forEach(b=>{const is=playing(byId[b.dataset.id]);b.innerHTML=icon(is?'pause':'play')+(is?'暂停播放':'立即播放')});
 all('[data-act="like"]').forEach(b=>{let on=favorites.has(b.dataset.id||selected.id);b.classList.toggle('liked',on);b.setAttribute('aria-pressed',String(on));b.title=on?'取消收藏':'收藏'});
 all('[data-row]').forEach(row=>{
   const is=row.dataset.row===selected.id;
   row.classList.toggle('chosen',is);
   const pos=row.querySelector('.pos');
   if(!pos.dataset.pos)pos.dataset.pos=pos.textContent;
   pos.innerHTML=is?icon(running?'eq':'play'):pos.dataset.pos;
 });
 all('.cover').forEach(b=>{const on=playing(byId[b.dataset.id]);b.classList.toggle('on',on);b.querySelector('.over').innerHTML=icon(on?'pause':'play')});
 const loop=$('[data-act="repeat"]');loop.classList.toggle('active',repeat!==0);loop.innerHTML=icon(repeat===2?'one':'repeat');loop.title=['列表播放','列表循环','单曲循环'][repeat];loop.ariaLabel=loop.title;
 $('[data-act="shuffle"]').classList.toggle('active',shuffle);
 $('[data-act="shuffle"]').setAttribute('aria-pressed',shuffle);
 $('.lyricsButton').classList.toggle('active',curPanel==='lyrics');
 $('[data-act="queue"]').classList.toggle('active',curPanel==='queue');
}
function progress(t){
 const s=Math.min(selected.duration,Math.max(0,t));
 seek.value=s;seek.style.setProperty('--pct',100*s/selected.duration+'%');
 $('#elapsed').textContent=clock(s);
 if(curPanel==='lyrics')markLine(s)
}
function markLine(t,force=false){
 const seq=lines[selected.lyric]||[],n=seq.findLastIndex(x=>x[0]<=t);
 if(!force&&n===lineIndex)return;
 lineIndex=n;const el=$('.lyrics');
 if(!el)return;
 let act;
 el.querySelectorAll('[data-act="seek"]').forEach((e,i)=>{e.classList.toggle('current',i===n);if(i===n)act=e});
 if(Date.now()<held&&!force)return;
 if(act)el.scrollTo({top:act.offsetTop-el.offsetTop-el.clientHeight*.36,behavior:force||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 else el.scrollTop=0;
}
function timeTo(t){
 pending=Number(t)||0;
 if(audio.readyState>=1){audio.currentTime=pending;pending=null}
 progress(t);
}
function start(){
 const src=audio.getAttribute('src');
 const request=audio.play();
 if(request)request.catch(e=>{if(e.name!=='AbortError'&&audio.getAttribute('src')===src)notice('暂时无法播放，请重试或下载音频。')})
}
function load(t,play=true,time=0){
 selected=t;pending=null;
 $('#playingName').textContent=t.title;$('#version').textContent=t.version;
 $('#thumb').src=art(t.art);seek.max=t.duration;$('#total').textContent=duration(t);
 audio.src='audio/'+t.id+'.mp3';
 if(curPanel)drawPanel();
 timeTo(time);state();
 if('mediaSession' in navigator&&window.MediaMetadata){
  navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.version,album:'HKU Musics',artwork:[{src:art(t.art),sizes:'510x510',type:'image/webp'}]})
 }
 if(play)start()
}
const toggle=()=>audio.paused?start():audio.pause();
function move(dir,automatic=false){
 let i=queue.indexOf(selected),j=i+dir;
 if(shuffle&&queue.length>1)j=(i+1+Math.floor(Math.random()*(queue.length-1)))%queue.length;
 if(automatic&&!repeat&&j>=queue.length){timeTo(0);state();return}
 load(queue[(j+queue.length)%queue.length])
}
function choose(t,inQueue=false){
 if(!inQueue)queue=shown.includes(t)?shown:[t];
 if(t===selected){toggle();return}
 let from=0;
 if(!inQueue&&page==='studio'&&selected.area===t.area){
  if(set==='one'){
   const i=lines[selected.lyric].findLastIndex(line=>line[0]<=audio.currentTime);
   from=i<0?0:Math.max(0,lines[t.lyric][i][0]-.12)
  }else from=Math.min(audio.currentTime,t.duration-.3);
 }
 load(t,true,from)
}
function like(t){
 const active=favorites.has(t.id);
 if(active)favorites.delete(t.id);else favorites.add(t.id);
 const saved=save('like',[...favorites]);notice(saved?(active?'已取消收藏':'已加入我的收藏'):'已更新本次会话的收藏');
 if(page==='likes')render();else state()
}
function setVol(e){
 const v=Math.min(1,Math.max(0,Number(e)));audio.volume=v;audio.muted=v===0;
 $('#volume').value=v;$('#volume').style.setProperty('--pct',v*100+'%');
 const b=$('[data-act="mute"]');b.innerHTML=icon(v?'sound':'mute');b.ariaLabel=b.title=v?'静音':'取消静音';if(v)save('vol',v)
}
$('#volume').oninput=e=>setVol(e.target.value);
audio.onplay=audio.onpause=state;
audio.onloadedmetadata=()=>{if(pending!==null)timeTo(pending)};
audio.ontimeupdate=()=>{if(pending===null)progress(audio.currentTime)};
audio.onended=()=>{if(repeat===2){timeTo(0);start()}else move(1,true)};
seek.oninput=()=>{held=0;timeTo(+seek.value)};
function drawPanel(){
 const t=selected;
 if(curPanel==='queue'){
  $('#panelName').textContent='播放队列 · '+queue.length;
  panel.innerHTML='<div class="panelScroll">'+queue.map((t,i)=>row(t,i,true)).join('')+'</div>';
  state();
  const current=$('#panel .chosen');if(current)current.parentElement.scrollTop=current.offsetTop-145;
 }else if(curPanel==='lyrics'){
  let lyric=lines[t.lyric]||[],has=lyric.length;
  $('#panelName').textContent=has?'同步歌词':'曲目详情';
  const pdf=t.score&&t.score!=='game'?'<a href="scores/'+t.score+'.pdf" target="_blank" rel="noopener">简谱</a>':'';
  panel.innerHTML='<div class="mini">'+cover(t)+'<span><b>'+t.title+'</b><small>'+t.version+'</small></span><div class="lineTools">'+pdf+'<a download="'+t.title+' - '+t.version+'.mp3" href="audio/'+t.id+'.mp3" title="下载音频">'+icon('down')+'MP3</a></div></div><div class="lyricAbout">'+t.detail+'</div>'+
  '<div class="panelScroll lyrics">'+lyric.map(([s,en,zh])=>'<button data-act="seek" data-id="'+s+'"><b lang="en">'+(en||'♪')+'</b><small>'+(zh||'')+'</small></button>').join('')+
  (!has?'<div class="btns"><button class="pill" data-act="play">'+icon('play')+'播放 / 暂停</button>'+(t.area&&sets[t.area]?'<a class="pill" href="#studio/'+t.area+'">版本对比</a>':'')+'</div>':'')+'</div>';
  held=0;lineIndex=-1;
  const hold=()=>{held=Date.now()+3600};
  $('.lyrics').onwheel=hold;$('.lyrics').ontouchmove=hold;
  markLine(pending??audio.currentTime,true)
 }else if(curPanel==='about'){
  $('#panelName').textContent='制作与署名';
  panel.innerHTML='<div class="panelScroll notes"><h3>HKU Musics</h3><p>一份独立制作的校园音乐作品集。页面插画为 AI 创作的校园想象，项目与香港大学没有官方隶属关系。</p><h3>明我以德</h3><p>香港大学百周年纪念歌曲。许冠杰作曲，林夕作词，周博贤编曲。<a href="https://100.hku.hk/galadinner/song/" target="_blank" rel="noopener">原作与粤语歌词 ↗</a></p><p>英文译唱 <i>Let Virtue Shine</i> 采用 Eleven Music 与 ElevenLabs Voice Changer 合成人声，配合从原录音分离的伴奏。早期改词与试唱采用 DiffSinger、CHiAKi、Piper 和 WORLD。简谱为听写与编配稿。</p><h3>One Last Round</h3><p>为游戏角色 GLITCH 写的告别词。室内合唱、钢琴独唱和木吉他民谣由 Eleven Music v2.5 分别生成，三版各有旋律。张江篇的英文导唱、八音盒与伴奏改编自《明我以德》。</p><h3>关于试听</h3><p>本页用于音乐创作交流。原作品、录音与声库的权利归各权利人。收藏和音量保存在本机浏览器。网站不要求登录。</p><p>题字字体 <a href="art/OFL.txt" target="_blank">马善政楷体 · SIL OFL</a></p></div>'
 }
}
function showPanel(kind){
 if(curPanel===kind){closePanel();return}
 curPanel=kind;drawer.hidden=$('#shade').hidden=false;
 document.body.style.overflow='hidden';view.inert=true;$('header').inert=true;$('footer').inert=true;
 drawPanel();state();$('.drawerTop button').focus({preventScroll:true});
}
function closePanel(){
 curPanel='';drawer.hidden=$('#shade').hidden=true;
 document.body.style.overflow='';view.inert=false;$('header').inert=false;$('footer').inert=false;
 panel.innerHTML='';state()
}
$('#shade').onclick=closePanel;
function filter(){
 query=search.value.trim();group='all';
 if(page!=='tracks')location.hash='tracks';else{render();window.scrollTo(0,0)}
}
search.oninput=filter;
$('#find').onsubmit=e=>{e.preventDefault();filter();search.blur();$('#find').classList.remove('expanded')};
document.addEventListener('click',e=>{
 if(!e.target.closest('#find'))$('#find').classList.remove('expanded');
 const a=e.target.closest('a');
 if(a&&a.hash===location.hash&&a.getAttribute('href').startsWith('#')){
   e.preventDefault();
   if(a.closest('nav')){group='all';search.value=query=''}
   route();
 }
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,id}=b.dataset,t=byId[id]||selected;
 switch(act){
 case 'slide':heroIndex=Number(id);$('.hero').outerHTML=hero();state();break;
 case 'play':toggle();break;
 case 'next':move(1);break;
 case 'prev':move(-1);break;
 case 'like':like(t);break;
 case 'track':choose(t,!!b.closest('#panel'));break;
 case 'all':queue=shown;load(shown[0]);break;
 case 'lyrics':
  if(id&&selected!==t){queue=shown.includes(t)?shown:[t];load(t,!audio.paused)}
  showPanel('lyrics');break;
 case 'queue':case 'about':showPanel(act);break;
 case 'close':closePanel();break;
 case 'seek':held=0;timeTo(+id);start();break;
 case 'mute':setVol(audio.muted||!audio.volume?read('vol',.8):0);break;
 case 'shuffle':shuffle=!shuffle;state();notice(shuffle?'随机播放':'顺序播放');break;
 case 'loop':case 'repeat':repeat=act==='loop'?(repeat===2?0:2):(repeat+1)%3;
  if(page==='studio')render();else state();
  notice(['列表播放','列表循环','单曲循环'][repeat]);break;
 case 'set':location.hash='studio/'+id;break;
 case 'chorus':queue=shown;load(shown.includes(selected)?selected:shown[0],true,43.52);break;
 case 'filter':group=id;render();break;
 case 'search':$('#find').classList.add('expanded');search.focus();break;
 case 'reset':query=search.value='';group='all';if(page==='tracks')render();else location.hash='tracks';break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(curPanel)closePanel();else{search.blur();$('#find').classList.remove('expanded')}
 }
 if(e.target.matches('input,button,a,textarea')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight')timeTo(Math.min(selected.duration,audio.currentTime+5));
 if(e.key==='ArrowLeft')timeTo(Math.max(0,audio.currentTime-5));
});
if('mediaSession'in navigator){
 navigator.mediaSession.setActionHandler('previoustrack',()=>move(-1));
 navigator.mediaSession.setActionHandler('nexttrack',()=>move(1));
}
setVol(read('vol',.8));load(selected,false);route();

