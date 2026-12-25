const aquarium=(()=>{
  const tank=document.querySelector('.tank'), surface=tank.querySelector('.water-surface');
  const canvas=tank.querySelector('canvas'),ctx=canvas.getContext('2d');
  const label=tank.querySelector('output'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const school=[],food=[],bursts=[];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const H=400;
  let W=980,scale=1,time=0,frame=0,previous=0,visible=false,marked=null,until=0,nextFeed=0;
  function request(){
    if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(update);
  }
  function select(f){
    marked=f;until=time+1.65;
    label.textContent=fishNames[f.id];
    request();
  }
  function add(id,x,y,size,speed,z){
    const node=document.createElement('button'),img=new Image();
    node.className='swimmer';node.ariaLabel=fishNames[id];
    img.alt='';img.draggable=false;img.src='./art/fish'+id+'.webp';
    node.append(img);tank.insertBefore(node,canvas);
    const f={id,node,img,x:x*W,y,home:y,size,speed:Math.abs(speed),vx:speed,vy:0,
      dir:Math.sign(speed),face:Math.sign(speed),phase:school.length*2.4,depth:z,goal:null,rest:0};
    school.push(f);
    node.onclick=()=>select(f);
    node.onfocus=()=>{if(node.matches(':focus-visible'))select(f)};
    img.onload=()=>{layout(f);request()};
    layout(f);
    return f;
  }
  function layout(f){
    const w=f.size*Math.min(1,W/830);
    f.width=w;
    f.height=w*(f.img.naturalHeight||2)/(f.img.naturalWidth||3);
    f.node.style.width=w*scale+'px';
    f.node.style.height=f.height*scale+'px';
  }
  function resize(){
    const bounds=tank.getBoundingClientRect(),old=W;
    if(!bounds.height)return;
    scale=bounds.height/H;W=bounds.width/scale;
    const dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(bounds.width*dpr);
    canvas.height=Math.round(bounds.height*dpr);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    for(const f of school){f.x*=W/old;layout(f)}
    for(const p of [...food,...bursts])p.x*=W/old;
    request();
  }
  function feed(x){
    if(time<nextFeed||food.length>9)return;
    nextFeed=time+.42;
    x=clamp(x,18,W-18);
    bursts.push({x,y:13,start:time,kind:'ripple'});
    const candidates=school.filter(f=>!f.goal&&time>=f.rest);
    for(let i=0;i<5;i++){
      const offset=x<100?i*20:x>W-100?-i*20:[0,42,-45,83,-79][i];
      const p={x,y:9,offset,start:time+.068*i,speed:33+i*7};
      food.push(p);
      if(i>=3||!candidates.length)continue;
      const score=f=>Math.abs(f.x-x-offset)+Math.abs(f.y-55)*.65;
      candidates.sort((a,b)=>score(a)-score(b));
      candidates.shift().goal=p;
    }
    request();
  }
  surface.onclick=e=>{
    const rect=tank.getBoundingClientRect();
    feed(e.detail===0?W/2:(e.clientX-rect.left)/scale);
  };
  function move(f,dt){
    const p=f.goal;
    if(p&&time-p.start>5.6)f.goal=null;
    const active=f.goal&&time>p.start;
    const z=active ? .08 : .46+.43*Math.sin(f.depth+time*(.37+.05*Math.sin(f.phase)));
    f.z=(f.z??z)+(z-(f.z??z))*Math.min(1,dt*1.55);
    const k=1.2/(1+.84*f.z),r=f.width*k*.5,h=f.height*k*.5;
    const wall=r+9,top=h+15,bottom=H-h-24;
    let speed=f.speed*k,target=f.home+(k-.9)*68+Math.sin(f.phase+time*.78)*23;
    if(active){
      const dx=p.px-f.x;
      if(Math.abs(dx)>r*.65)f.dir=dx>0?1:-1;
      if(p.px<2*r+10)f.dir=-1;
      if(p.px>W-2*r-10)f.dir=1;
      speed=clamp((dx*f.dir-r*.86)*4,-55,178);
      target=p.y+p.speed*.2;
      const reach=Math.hypot(dx-f.dir*r*.86,p.y-f.y);
      if(reach<14&&f.face*f.dir>.9){
        p.eaten=true;f.goal=null;f.rest=time+1.45;f.dir*=-1;
        bursts.push({x:p.px,y:p.y,start:time,kind:'heart'});
      }
    }else{
      if(f.x<wall+17)f.dir=1;
      if(f.x>W-wall-17)f.dir=-1;
      for(const other of school){
        if(other===f||Math.abs(f.z-other.z)>.37)continue;
        const dx=(other.x-f.x)*f.dir,dy=f.y-other.y;
        const gap=r+other.width*.53+35,span=h+other.height*.5+18;
        if(dx<0||dx>gap||Math.abs(dy)>span)continue;
        target+=(dy>=0?1:-1)*(1-dx/gap)*(span-Math.abs(dy))*1.7;
        if(other.dir===f.dir)speed*=.75;
      }
    }
    const vy=clamp((clamp(target,top,bottom)-f.y)*(active?5:1),-158,135);
    f.vx+=(speed*f.dir-f.vx)*Math.min(1,dt*4.5);
    f.vy+=(vy-f.vy)*Math.min(1,dt*5);
    f.face+=clamp(f.dir-f.face,-dt*5,dt*5);
    f.x=clamp(f.x+f.vx*dt,wall,W-wall);
    f.y=clamp(f.y+f.vy*dt,top,bottom);
    const face=-Math.sign(f.face||f.dir)*(.2+.8*Math.abs(f.face));
    const angle=clamp(f.face*f.vy*.16,-16,16)+Math.sin(time*2+f.phase)*1.8;
    f.node.style.transform='translate3d('+(f.x-f.width/2)*scale+'px,'+(f.y-f.height/2)*scale+'px,0) rotate('+angle+'deg) scale('+face*k+','+k+')';
    f.node.style.zIndex=Math.round(100-92*f.z);
    f.node.style.opacity=1-.23*f.z*f.z;
    f.node.style.filter=f.z>.54?'blur('+((f.z-.54)*2.6*scale).toFixed(2)+'px)':'none';
    if(marked===f){
      label.style.left=clamp(f.x*scale,50,W*scale-50)+'px';
      label.style.top=Math.max(40,(f.y-h-12)*scale)+'px';
    }
  }
  function circle(x,y,r,color,stroke=false){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(stroke){ctx.strokeStyle=color;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  function draw(dt){
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<24;i++){
      const u=(i*.618+time*(.05+.012*(i%4)))%1;
      const x=W*(.07+.86*((i*.37)%1))+7*Math.sin(10*u+i),y=369-u*370,r=2+i%5;
      ctx.globalAlpha=Math.sin(Math.PI*u)*.72;
      circle(x,y,r,'#d1fcff',true);circle(x-r*.36,y-r*.4,1.3,'#fff');
    }
    for(let i=food.length-1;i>=0;i--){
      const p=food[i],t=time-p.start;
      if(t<0)continue;
      if(t>6||p.eaten){food.splice(i,1);continue}
      p.px=p.x+p.offset*(1-Math.exp(-4*t))+Math.sin(2.8*t+i)*5;
      p.y=Math.min(H-27,10+t*p.speed+27*(1-Math.exp(-5*t)));
      ctx.globalAlpha=Math.min(1,6-t);
      circle(p.px,p.y,7,'#703c25');circle(p.px,p.y,5,'#ffc242');circle(p.px-2,p.y-2,2,'#fffbe0');
    }
    for(const f of school)move(f,dt);
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i],t=(time-b.start)/.9;
      if(t>=1){bursts.splice(i,1);continue}
      ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=Math.min(1,2*(1-t));
      if(b.kind==='ripple'){
        ctx.scale(1,.19);ctx.lineWidth=3;
        circle(0,0,10+75*t,'#d2ffff',true);circle(0,0,4+48*t,'#fff',true);
      }else{
        ctx.translate(0,-42*t);ctx.fillStyle='#ff6183';ctx.strokeStyle='#9b294e';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-22,-5,-6,-16,0,-7);
        ctx.bezierCurveTo(6,-16,22,-5,0,7);ctx.stroke();ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
    if(marked&&time>until){marked=null;label.textContent=''}
  }
  function update(now){
    frame=0;
    const dt=previous?Math.min(.05,(now-previous)/1000):0;
    previous=now;time+=dt;
    const playing=food.length||bursts.length||marked;
    draw(reduced.matches&&!playing?0:dt);
    if(!reduced.matches||playing)request();
  }
  function visibility(){
    if(!visible||document.hidden){cancelAnimationFrame(frame);frame=0;previous=0}
    else request();
  }
  for(const fish of [[3,.67,177,178,-42,-1],[14,.22,110,98,35,.1],[1,.42,230,102,-41,-.6],
    [5,.81,90,77,-29,.48],[30,.49,77,91,37,1.6],[64,.76,265,86,-38,.08]])add(...fish);
  new ResizeObserver(resize).observe(tank);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}).observe(tank);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',request);
  resize();
  return {addCatch(id){
    if(school.length>=8){
      const [old]=school.splice(6,1);
      old.node.remove();
    }
    const f=add(id,.47,146,id===0?91:105,49,-1.45);
    tank.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});
    f.node.focus({preventScroll:true});
    select(f);
  }};
})();
