const $ = selector => document.querySelector(selector);
const garden = $('#garden'), cover = $('#cover'), gallery = $('#gallery');
const dialog = $('dialog'), sound = $('#sound');
const ns = 'http://www.w3.org/2000/svg';

// These miniature line drawings are interpretive illustrations of the works.
function illustration(body){
  return '<svg xmlns="'+ns+'" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">'+body+'</svg>';
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const lily=illustration('<g stroke="#933849"><path d="M0 2Q-7 42 6 78" stroke-width="2"/>'+
  repeat(8,i=>'<g transform="rotate('+(i*45-13)+')"><path d="M0 0C-18 -37 3 -54 19 -43C-11 -45 19 -12 0 0M0 0Q-18 -48 31 -64M0 0Q-6 -40 42 -48M0 0C8 -24 25 -36 23 -56" fill="#be444717"/><circle cx="31" cy="-64" r="2"/><circle cx="42" cy="-48" r="1.5"/></g>')+'</g>');
const bodyPulse=illustration(repeat(15,i=>'<ellipse rx="'+(16+i*3.7)+'" ry="'+(8+i*2.1)+'" transform="translate(0 '+(Math.sin(i*.45)*14)+') rotate('+(i*8-60)+')" opacity=".8"/>'));
const bond=illustration(repeat(11,i=>'<g transform="rotate('+(i*6-30)+')"><path d="M-69 0Q-28 '+(-92+i*2)+' 0 0T69 0Q28 '+(82-i*2)+' 0 0T-69 0" opacity=".66"/></g>')+'<path stroke-width="1.6" d="M-80 0H-20L-13 -13L-7 13L1 -31L8 18L14 -8L20 0H80"/>');
const projects=[
  {art:lily,title:['Holding On and Letting Go','紧握与放手'],type:['Interactive narrative','交互叙事'],
    text:['A red spider lily breathes beneath a row of IV bags. Open a clamp and a single drop travels down the tube. For a moment, the flower breathes more deeply.','一朵彼岸花在一排输液袋下呼吸。打开阀门，一滴液体沿着管道缓缓落下。短暂的片刻，花的呼吸变深了。'],
    end:['The flower will still wilt. You can give it another bag, stop the infusion, or simply stay beside it. What does it mean to care for someone when you can no longer change the outcome?','花依然会枯萎。你可以再挂上一袋，停止输液，或只是留在它身边。当我们无法改变结局时，照护意味着什么？']},
  {art:bodyPulse,title:['Under the Surface','表面之下'],type:['Interactive installation · Heartbeat sensor','交互装置 · 心率传感器'],
    text:['What would a heartbeat look like without a number beside it? A sensor picks up one person’s pulse and translates it into a changing field of light.','如果没有旁边的数字，心跳看起来会是什么样子？传感器捕捉一个人的脉搏，将它转化为一片变化的光影。'],
    end:['As the rhythm quickens, the image grows brighter and denser. As it slows, space opens between the marks. A private sensation becomes visible to the people standing nearby.','节奏加快时，光影变得明亮而密集。节奏放缓时，纹理之间又有了空隙。原本私密的身体感受，在身旁的人眼前显现。']},
  {art:bond,title:['BOND','BOND'],type:['Physical computing · Arduino, light and vibration','实体交互 · Arduino、灯光与振动'],
    text:['How close can you feel to someone through the rhythm of their heart?','通过对方的心跳，我们能感到多近？'],
    end:['An Arduino translates each beat into a flash of light and a vibration. The same pulse can be seen at a distance and felt against the skin.','Arduino 将每一次心跳转化为灯光和振动。同一阵脉搏，既可以从远处看见，也可以贴近皮肤感受。']}
];
const bio={
  art:'<img src="dragonfly.svg" alt="">',title:['Julia Yang','Julia Yang'],
  type:['Digital artist','数字艺术创作者'],
  text:['I make interactive artworks about how we feel the presence of another person. My starting points are often small bodily changes, like a heartbeat under a fingertip or a pause between breaths.','我通过交互艺术探索我们如何感受另一个人的存在。创作常常从身体的细微变化开始，比如指尖下的心跳，或两次呼吸之间的停顿。'],
  end:['I work with code, drawing and physical installations. In these pieces, a visitor can change what happens by touching, waiting or choosing to let go.','我用代码、绘画和实体装置创作。观众可以通过触碰、等待或选择放手，影响作品的变化。']
};
let lang=0, current=-1, open=false, progress=0, animation, gesture;
const cards=projects.map((project,i)=>{
  const button=document.createElement('button');
  button.className='piece';
  button.innerHTML='<span class="orb">'+project.art+'</span><span></span>';
  button.onclick=()=>show(i);
  $('.pieces').append(button);
  return button;
});
function show(i){
  current=i;
  const item=projects[i]||bio;
  $('#detail').innerHTML=item.art+'<h2 id="heading">'+item.title[lang]+'</h2><p class="medium">'+item.type[lang]+'</p><p>'+item.text[lang]+'</p><p>'+item.end[lang]+'</p>';
  $('#next').textContent=i<0?['View works','查看作品'][lang]:['Next work','下一件作品'][lang];
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#dismiss').focus({preventScroll:true});
}
$('#next').onclick=()=>{
  if(current===-1){dialog.close();move(true,true)}
  else show((current+1)%projects.length);
};
$('#dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom){
    if(e.target===dialog)dialog.close();
  }
};
$('#about').onclick=()=>show(-1);
$('#works').onclick=e=>move(true,e.detail===0);
$('#home').onclick=()=>move(false);
$('#closeCurtain').onclick=e=>move(false,e.detail===0);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!dialog.open&&open)move(false,true);
});

function position(value){
  progress=Math.max(0,Math.min(1,value));
  garden.style.setProperty('--open',progress);
}
function move(target,focus=false){
  cancelAnimationFrame(animation);
  if(target!==open)chime(target?392:293.66);
  open=target;
  cover.inert=target;
  gallery.inert=!target;
  if(open)$('#works').setAttribute('aria-current','page');
  else $('#works').removeAttribute('aria-current');
  const from=progress, change=Number(target)-from, start=performance.now();
  const duration=motion.matches?0:Math.abs(change)*1050;
  function step(now){
    const t=duration?Math.max(0,Math.min(1,(now-start)/duration)):1;
    position(from+change*(t*t*(3-2*t)));
    if(t<1)animation=requestAnimationFrame(step);
    else if(focus)(target?cards[0]:$('#draw')).focus({preventScroll:true});
  }
  step(start);
}
const draw=$('#draw');
draw.onclick=e=>{if(!e.detail)move(true,true)};
garden.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  const fabric=e.target.closest('.fabric');
  if(fabric||e.target.closest('#draw')){
    cancelAnimationFrame(animation);
    const handle=fabric||draw;
    handle.setPointerCapture(e.pointerId);
    gesture={id:e.pointerId,from:progress,x:e.clientX,side:fabric?(fabric.matches('.left')?-1:1):0};
    garden.classList.add('dragging');
  }else if(!e.target.closest('button')){
    ripple(e.clientX,e.clientY);
    chime([293.66,349.23,392,440,523.25][Math.min(4,Math.floor(5*e.clientX/innerWidth))]);
  }
});
garden.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x;
  const delta=gesture.side?dx*gesture.side:Math.abs(dx);
  position(gesture.from+delta/(garden.clientWidth*.25));
});
function endDrag(e){
  if(e.pointerId!==gesture?.id)return;
  const click=Math.abs(e.clientX-gesture.x)<6;
  gesture=null;
  garden.classList.remove('dragging');
  move(e.type==='pointercancel'?open:click?!open:progress>(open ? .76 : .24));
}
garden.addEventListener('pointerup',endDrag);
garden.addEventListener('pointercancel',endDrag);

let audio,volume,timer;
function chime(hz){
  if(!audio||!timer)return;
  const t=audio.currentTime;
  for(const ratio of [1,2.01,3]){
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=hz*ratio;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.075/(ratio*ratio),t+.08);
    gain.gain.exponentialRampToValueAtTime(.00001,t+4);
    osc.connect(gain).connect(volume);
    osc.start(t);osc.stop(t+4.2);
  }
}
function soundText(){
  sound.setAttribute('aria-pressed',String(!!timer));
  const label=(timer?['Sound on','声音已开']:['Sound off','声音已关'])[lang];
  $('#soundLabel').textContent=label;
  sound.setAttribute('aria-label',label);
}
sound.onclick=()=>{
  if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    volume=audio.createGain();
    volume.connect(audio.destination);
  }
  if(timer){
    volume.gain.setTargetAtTime(0,audio.currentTime,.035);
    clearInterval(timer);timer=null;
  }else{
    audio.resume();
    volume.gain.setTargetAtTime(1,audio.currentTime,.035);
    const notes=[196,293.66,392,261.63,220,349.23];
    let count=0;
    timer=setInterval(()=>{if(!document.hidden)chime(notes[count++%notes.length])},3600);
    chime(523.25);
  }
  soundText();
};
const labels=[...document.querySelectorAll('[data-zh]')].map(el=>[el,el.innerHTML]);
const languages=[...document.querySelectorAll('#language button')];
function translate(index){
  lang=index;
  document.documentElement.lang=lang?'zh-CN':'en';
  for(const [el,english] of labels)el.innerHTML=lang?el.dataset.zh:english;
  languages.forEach((button,i)=>button.setAttribute('aria-pressed',String(lang===i)));
  cards.forEach((button,i)=>button.lastElementChild.textContent=projects[i].title[lang]);
  $('#home').setAttribute('aria-label',['Julia Yang — Home','Julia Yang 首页'][lang]);
  $('#dismiss').setAttribute('aria-label',['Close','关闭'][lang]);
  soundText();
}
languages.forEach((button,i)=>button.onclick=()=>translate(i));
translate(0);
