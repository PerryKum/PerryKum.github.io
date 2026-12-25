(() => {
  const $ = selector=>document.querySelector(selector);
  const menu=$('.menu'),nav=$('nav');
  function expand(on){
    menu.setAttribute('aria-expanded',String(on));
    nav.classList.toggle('open',on);
  }
  menu.onclick=()=>expand(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
  for(const panel of document.querySelectorAll('dialog')){
    panel.querySelector('.close').onclick=()=>panel.close();
    panel.addEventListener('click',e=>{
      if(e.target!==panel || (panel===game && showingResult()))return;
      const {left,top,right,bottom}=panel.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)panel.close();
    });
  }
  for(const button of document.querySelectorAll('[data-download]'))
    button.onclick=()=>$('#downloads').showModal();

  const ponds=['荷花塘','冰晶泉','红枫潭','星月湖','珊瑚海'];
  const showcase=$('.showcase');
  const pictures=[$('.preview')];
  function preloadPond(index){
    const image=new Image();
    image.className='preview';
    image.src='./art/ponds'+index+'.webp';
    pictures[index]=image;
    return image;
  }
  for(let i=1;i<ponds.length;i++)preloadPond(i);
  let level=0,requested=0,revision=0;
  const dots=ponds.map((name,id)=>{
    const b=document.createElement('button');b.ariaLabel=name;
    b.setAttribute('aria-pressed',String(id===0));
    b.onclick=()=>showPond(id);$('.dots').append(b);return b;
  });
  async function showPond(i){
    const request=++revision;
    requested=(i+ponds.length)%ponds.length;
    const slot=requested;
    let image=pictures[slot];
    if(image.complete&&!image.naturalWidth)image=preloadPond(slot);
    showcase.setAttribute('aria-busy','true');
    try{
      await image.decode();
    }catch{
      if(request!==revision)return;
      requested=level;
      showcase.removeAttribute('aria-busy');
      return;
    }
    if(request!==revision)return;
    // Commit the decoded picture and its controls together, even on a slow connection.
    level=requested;
    image.alt=ponds[level];
    const current=showcase.querySelector('.preview');
    if(current!==image)current.replaceWith(image);
    $('.select-pond strong').textContent=ponds[level];
    dots.forEach((b,id)=>b.setAttribute('aria-pressed',String(level===id)));
    showcase.removeAttribute('aria-busy');
  }
  $('.select-pond button:first-child').onclick=()=>showPond(requested-1);
  $('.select-pond button:last-child').onclick=()=>showPond(requested+1);

  const src=i=>'./art/fish'+i+'.webp';
  // A single cast in the level-one pond. No cookies, keyboard hooks or player saves.
  const game=$('#demo'),pond=$('#pond'),reel=$('#reel'),indicator=$('.gauge i'),marker=$('.gauge img');
  let phase='idle',timer,frame,held=false,id,pos,half,bar,velocity,goal,turn,elapsed,gain,last;
  const showingResult=()=>phase==='win'||phase==='lost';
  const resultGuardMs=650;
  function guardResult(){
    // Wait for a pause in repeated taps before accepting a new cast.
    clearTimeout(timer);
    reel.setAttribute('aria-disabled','true');
    $('#keep').disabled=true;
    timer=setTimeout(()=>{reel.removeAttribute('aria-disabled');$('#keep').disabled=false},resultGuardMs);
  }
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function reset(){
    cancelAnimationFrame(frame);clearTimeout(timer);held=false;
    reel.removeAttribute('aria-disabled');
    pond.inert=false;
  }
  function setPhase(next,title,label){
    game.dataset.phase=phase=next;$('#status').textContent=title;
    reel.textContent=label;
    reel.classList.toggle('gold',next!=='win');
    if(showingResult()){
      pond.inert=true;
      reel.focus({preventScroll:true});
      guardResult();
    }
  }
  function cast(){
    reset();
    id=Math.random()<.8?0:1;
    setPhase('wait','已抛竿','等待咬钩');
    timer=setTimeout(()=>{
      setPhase('bite','鱼已咬钩','提竿');
      timer=setTimeout(lose,3400);
    },1300+Math.random()*1400);
  }
  function lose(){
    const missed=phase==='bite';
    reset();setPhase('lost',missed?'未及时提竿':'鱼已脱钩','重新抛竿');
  }
  function win(){
    reset();$('.prize').src=src(id);
    setPhase('win',fishNames[id],'重新抛竿');
  }
  function play(){
    clearTimeout(timer);
    setPhase('play','收线中','按住上浮');
    marker.src=src(id);last=performance.now();
    bar=pos=goal=.5;half=.196-.012*(id%4);gain=.42;
    velocity=elapsed=0;turn=.45;
    tick(last);
  }
  function tick(now){
    if(phase!=='play')return;
    const dt=clamp((now-last)/1000,0,.06);last=now;elapsed+=dt;turn-=dt;
    if(turn<=0){
      goal=clamp(pos+(Math.random()-.5)*.62,.13,.87);
      if(bar<=half+.02)goal=.65;
      if(bar>=.98-half)goal=.35;
      turn=.78+Math.random()*.52;
    }
    const speed=.29+.105*(id%4);
    pos+=clamp(3.6*(goal-pos),-speed,speed)*dt;
    velocity=clamp(velocity+dt*(held?2.65:-1.92),-.85,.9);
    bar+=velocity*dt;
    if(bar<half||bar>1-half){bar=clamp(bar,half,1-half);velocity*=-.24}
    const inside=Math.abs(bar-pos)<=half;
    gain+=dt*(inside?.24:-.105);
    indicator.style.bottom=100*(bar-half)+'%';
    indicator.style.height=half*200+'%';
    marker.style.bottom=pos*100+'%';
    $('.gauge b').style.setProperty('--gain',100*clamp(gain,0,1)+'%');
    if(gain>=1)return win();
    if(gain<=0||elapsed>40)return lose();
    frame=requestAnimationFrame(tick);
  }
  function press(){
    if(phase==='bite')play();
    else if(showingResult()){
      if(reel.hasAttribute('aria-disabled'))return guardResult();
      cast();
    }
    if(phase==='play')held=true;
  }
  for(const btn of [pond,reel]){
    btn.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      btn.setPointerCapture(e.pointerId);press();
    });
    btn.addEventListener('lostpointercapture',()=>{held=false});
    btn.addEventListener('click',e=>{if(e.detail===0){press();held=false}});
    btn.addEventListener('contextmenu',e=>e.preventDefault());
  }
  for(const btn of document.querySelectorAll('[data-try]')){
    btn.onclick=()=>{
      game.showModal();cast();reel.focus({preventScroll:true});
    };
  }
  game.addEventListener('keydown',e=>{
    if(e.target.matches('.close,#keep')||!['Space','Enter'].includes(e.code))return;
    e.preventDefault();if(!e.repeat)press();
  });
  game.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();held=false}});
  $('#keep').onclick=()=>{
    if(phase!=='win'||reel.hasAttribute('aria-disabled'))return;
    game.close();
    aquarium.addCatch(id);
  };
  window.addEventListener('blur',()=>{held=false});
  game.addEventListener('close',()=>{reset();phase='idle'});
})();
