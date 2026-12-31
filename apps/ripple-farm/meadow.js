// A low-resolution landscape, composed at the actual viewport aspect ratio.
(() => {
  const canvas=document.querySelector('#meadow'), c=canvas.getContext('2d',{alpha:false});
  let seed;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const {sin,cos,round,sqrt,max,min,abs}=Math;
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
  function oval(x,y,w,h,col) {
    for(let i=-h;i<=h;i++){
      const d=round(w*sqrt(1-i*i/(h*h)));
      rect(x-d,y+i,2*d+1,1,col);
    }
  }
  const pick=a=>a[Math.floor(rnd()*a.length)];
  function palette(y,h,colors) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function paint(){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    const H=368,W=round(width*H/height),mobile=W<345;
    const field=document.querySelector('.farm').getBoundingClientRect();
    const fieldWidth=field.width*H/height;
    const fieldTop=(field.top-canvas.getBoundingClientRect().top)*H/height;
    const shape=[W,round(fieldWidth),round(fieldTop)].join('-');
    if(canvas.dataset.shape===shape)return;
    canvas.dataset.shape=shape;
    seed=763;canvas.width=W;canvas.height=H;
    const horizon=mobile?227:222,bank=mobile?274:268;
    rect(0,0,W,horizon,palette(0,horizon,['#60c7f7','#91deff','#c6f3ff','#fffde3']));
    function cloud(x,y,s) {
      let plan=[[0,0,50,7],[-30,-5,14,8],[-17,-10,12,12],[0,-14,15,17],[15,-8,11,10],[26,-5,7,6]];
      for(let i=0;i<16;i++)plan.push([rnd()*82-41,-rnd()*5,4+8*rnd(),3+6*rnd()]);
      for(const [a,b,u,v] of plan)oval(x+a*s,y+b*s,u*s,round(v*s),'#d1f4ff');
      for(const [a,b,u,v] of plan)oval(x+(a-1)*s,y+(b-3)*s,u*s,round(v*s),'#fffef0');
      for(let i=0;i<19;i++)rect(x+(rnd()*130-65)*s,y+(rnd()*10-3)*s,rnd()*27*s,1+2*rnd(),'#fffef0');
    }
    for(let i=0;i<19;i++)rect(rnd()*W,rnd()*154+28,8+rnd()*33,1,'#ffffff38');
    cloud(W*.04,113,mobile?.62:1.76);cloud(W*.945,94,mobile?.66:1.44);
    cloud(W*.22,mobile?55:76,mobile?.33:.52);cloud(W*.71,51,.37);
    cloud(W*.78,mobile?181:150,mobile?.62:.8);cloud(W*.18,174,mobile?.7:1.22);
    for(let i=0;i<W/47;i++)cloud(rnd()*W,205-rnd()*14,.55+rnd()*.64);
    const noise=(x,k)=>sin(x*.11+k)*2+sin(x*.23-k)*1.4+sin(x*.77+k)+sin(x*1.2);
    // Peaks have distinct lit and shaded slopes, with trees in the foreground.
    for(let i=0;i<3;i++){
      let h=0;
      for(let x=0;x<W;x++){
        let y=round(horizon-43+14*i+sin(x*.022+i*2.2)*11+cos(x*.051-2*i)*5+noise(x,i)*.7
          -abs(x/W-.5)*46+20*Math.exp(-((x/W-.5)**2)/.046));
        let col=['#91d4e5','#64bcc7','#49aaa6'][i];
        rect(x,y,1,horizon-y,col);
        if(y<h) rect(x,y,1,rnd()*6+4,['#ade7ee','#8dd8cd','#67c3a5'][i]);
        h=y;
        if(i===2&&rnd()>.52){
          let size=2+rnd()*8;
          for(let j=0;j<size;j++)rect(x-j*.23,y-size+j,j*.46+.7,1,col);
        }
      }
    }
    function pine(x,y,h,shade,lit){
      rect(x-1,y-h,2,h,shade);
      for(let i=0;i<5;i++){
        let v=h*(.18+.152*i);
        for(let j=0;j<=v*.5+2;j++){
          let w=round(j*.47+rnd()*1.4);
          rect(x-w,y-h+v*.55+j,2*w,1,shade);
          rect(x-w,y-h+v*.55+j,w*rnd()+.7,1,lit);
        }
      }
    }
    for(let x=0;x<W;x+=2+rnd()*5){
      const y=horizon-6+sin(x*.02)*3;
      pine(x,y,6+rnd()*12+abs(x/W-.5)*23,'#338f8b','#55b595');
    }
    function leaves(x,y,w,h,colors) {
      const [shade,mid,leaf,lit]=colors;
      oval(x,y,w,h,shade);oval(x-w*.09,y-h*.24,w*.97,round(h*.8),mid);
      for(let i=0;i<w*h*.46;i++){
        let a=rnd()*6.28,r=sqrt(rnd()),u=cos(a)*r,v=sin(a)*r,px=x+u*w,py=y+v*h;
        let t=v+.32*u+.55*rnd();
        let color=t<-.53?lit:t<-.05?leaf:t<.55?mid:shade;
        rect(px,py,2+rnd()*4,2,color);rect(px+1,py-1,rnd()*3+1,1,color);
      }
    }
    const far=['#247f76','#329573','#66bc6b','#99d96b'];
    for(let x=-10;x<=W+12;x+=6+rnd()*7)leaves(x,horizon-3,7+10*rnd(),round(4+9*rnd()),far);
    rect(0,horizon-2,W,2,'#b1dd77');
    // Farmland rolls from the treeline into the foreground grass.
    rect(0,horizon,W,H-horizon,'#91c947');
    for(let band=0;band<3;band++){
      for(let x=0;x<W;x++){
        const start=round(horizon+band*14+sin(x*.024+band*2)*3);
        const w=7+3*band;
        const section=Math.floor(x/w);
        const field=sin(x*.018+band*2)>.1;
        const colors=field ? ['#ffe26a','#ffcb43','#edab34','#ca8d31'] :
          ['#cfed72','#aede50','#8ec73f','#6daa37'];
        rect(x,start,1,19,colors[1]);
        rect(x,start,1,2,colors[0]);
        if(section%3===0)rect(x,start+3,1,15,colors[0]);
        if(x%w<2)for(let j=0;j<17;j++){
          const a=x+(x/W-.5)*j*1.5;
          rect(a,start+2+j,2,1,colors[2]);
          rect(a+2,start+2+j,1,1,colors[3]);
        }
        for(let i=0;i<3;i++)rect(x,start+2+15*rnd(),2,1,pick(colors));
      }
    }
    // The red tiled roofs and white mill are kept low, clear of the title.
    function cottage(x,y,s) {
      c.save();c.translate(round(x),round(y));c.scale(s,s);
      rect(-24,-17,46,17,'#884732');
      rect(-22,-15,40,14,'#f6ab52');rect(-21,-14,35,13,'#ffe19a');
      rect(8,-33,5,12,'#aa5d39');rect(7,-34,7,3,'#734232');
      for(let row=0;row<13;row++){
        rect(-14-row,-28+row,30+row*2,2,'#7b4030');
        rect(-12-row,-27+row,26+row*2,1,row%4===0?'#d0452b':'#fa7037');
        rect(-12-row,-27+row,9,1,'#ffab42');
      }
      rect(-27,-15,54,3,'#7b4030');
      rect(-5,-10,9,10,'#965036');rect(-3,-9,5,9,'#523837');
      for(const u of [-16,8]){
        rect(u,-10,6,6,'#995435');rect(u+1,-9,4,4,'#447583');rect(u,-5,6,1,'#fff3b0');
      }
      c.restore();
    }
    function mill(x,y,s) {
      c.save();c.translate(round(x),round(y));c.scale(s,s);
      for(let j=0;j<33;j++){
        const d=round(7+j*.18);
        rect(-d,j-33,2*d,1,'#8d5836');
        rect(-d+1,j-33,2*d-2,1,'#f5bc6c');
        rect(-d+1,j-33,round(1.36*d),1,'#fff2bb');
      }
      for(let j=0;j<12;j++){
        rect(-j,-45+j,2*j+1,2,'#9d4232');
        rect(-j+1,-44+j,j+2,1,'#ff773f');
      }
      rect(-12,-33,25,2,'#783832'); rect(-3,-9,6,9,'#835133');rect(-2,-8,4,8,'#4c3832');
      rect(-2,-20,4,6,'#916440');rect(-1,-19,2,4,'#346466');
      for(let blade=0;blade<4;blade++){
        const a=.61+blade*Math.PI/2;
        for(let j=0;j<26;j++){
          const u=round(cos(a)*j),v=round(sin(a)*j)-30;
          if(j>7)for(let width=0;width<=5;width++)
            rect(u-sin(a)*width,v+cos(a)*width,2,2,width===5?'#ac7141':j%5?'#fffcea':'#f6d287');
          rect(u,v,2,2,'#82442e');
        }
      }
      oval(0,-30,3,3,'#6e3c30');oval(0,-31,2,2,'#e78b3a');
      c.restore();
    }
    const size=min(1.1,W/525);
    if(!mobile){
      cottage(W*.786,horizon+10,size*.9);cottage(W*.846,horizon+13,size*.62);
      mill(W*.244,horizon+14,size);
    } else {
      mill(W*.115,horizon+2,.5);cottage(W*.89,horizon+6,.43);
    }
    for(let x=-10;x<W;x+=4+rnd()*9){
      if(abs(x/W-.5)>(mobile?.36:.28))leaves(x,horizon+14+sin(x*.031)*3,5+6*rnd(),round(3+6*rnd()),far);
    }
    const ground=['#4eaa5d','#70c154','#a4db53','#c2eb65'];

    // Frame the field with grass. Keep the distant wheat behind the scarecrow.
    const back=max(horizon+4,round(fieldTop)-5);
    const grass=palette(back,H-back,['#d4ee77','#b7e858','#93d347','#5db447']);
    const edge=x=>bank-(bank-back)*Math.exp(-((abs(x-W/2)/(fieldWidth*.5))**2));
    for(let x=0;x<W;x++){
      const y=round(edge(x)+noise(x,1)*.6);
      rect(x,y,1,H-y,grass);
      rect(x,y-1-rnd()*3,1,4,pick(ground));
    }
    function tuft(x,y,colors,s=1){
      let col=pick(colors);
      rect(x,y,2*s,s,col);rect(x-s,y-2*s,s,2*s,col);
      rect(x+s,y-s,s,2*s,col);rect(x+2*s,y-3*s,s,2*s,col);
    }
    for(let i=0;i<W*2.4;i++){
      let x=rnd()*W,y=edge(x)+6+rnd()*(H-edge(x));
      if(rnd()<.4)tuft(x,y,['#85c642','#9cd84d','#d4f36a','#75bc44']);
      else rect(x,y,rnd()*7+1,1+rnd(),pick(['#c8ed57','#8dd243','#a2de49','#79c346']));
    }
    function fence(n,y) {
      for(let i=0;i<n*23;i++){
        let v=y+round(i*.09);
        rect(i,v-10,1,6,'#764231');rect(i,v-9,1,3,'#cb8043');rect(i,v-9,1,1,'#ffcf6b');
      }
      for(let i=0;i<=n;i++){
        const x=i*23,v=y+round(x*.09);
        rect(x-3,v-14,8,16,'#63392a');rect(x-2,v-13,6,14,'#b56836');rect(x-2,v-12,2,13,'#ea9745');
        rect(x-2,v-15,6,3,'#77452b');rect(x-2,v-14,6,2,'#ffd772');rect(x+1,v-9,2,2,'#714831');
        for(let j=0;j<14;j++)tuft(x+rnd()*16-8,v-3+rnd()*7,ground);
      }
    }
    function flower(x,y,col,s){
      rect(x,y,1,4*s,'#398043');rect(x-2*s,y+2*s,2*s,s,'#4f932e');
      rect(x-s,y-2*s,2*s,5*s,col);rect(x-2*s,y-s,5*s,3*s,col);
      rect(x-s,y-s,3*s,3*s,'#f79930');rect(x-s,y-s,2*s,2*s,'#ffe453');
    }
    const bush=['#126458','#21884b','#55ad37','#94cf3d'];
    function tree(x,y,s) {
      c.save();c.translate(x,y);c.scale(s,s);
      for(let i=0;i<=139;i++){
        const u=sin(i*.041)*6+max(i-83,0)*.45, w=11+5*Math.exp(-i*.2);
        rect(u-w,-i,2*w,1,'#50302d');rect(u-w+1,-i,2*w-4,1,'#804131');
        rect(u+1,-i,w-3,1,'#ae5b35');
        if(rnd()<.62)rect(u+w-4,-i,2,3,'#d48b44');
        if(i>30&&i<78)rect(u+(i-30)*.95,-i,12,2,'#62382d');
        if(i>32&&i<78)rect(u+(i-30)*.95+8,-i,6,2,'#a35935');
      }
      for(let j=0;j<5;j++){
        const u=3+rnd()*15-10;
        for(let i=0;i<55;i++)rect(u+sin(i*.041)*6,-i,1,2,'#633129');
      }
      for(let i=0;i<7;i++)leaves(1+i*10,-75-8*rnd(),18,16,bush);
      for(let i=0;i<7;i++)leaves(1+i*10,-94-12*rnd(),19,19,['#237646','#429536','#77bd36','#bcdf40']);
      for(let i=0;i<6;i++)leaves(i*9,-125-10*rnd(),22,20,['#287040','#569b36','#87cb38','#caed4e']);
      for(let i=0;i<26;i++){
        let u=rnd()*65,z=-74+rnd()*22;
        rect(u,z,2,3,'#237646');
      }
      c.restore();
    }
    for(const dir of [1,-1]){
      c.save();if(dir<0){c.translate(W,0);c.scale(-1,1)}
      const s=mobile?.23:min(1.42,W/505);
      const room=W*.5-fieldWidth*(dir===1?.42:.60);
      if(!mobile)fence(Math.floor(min(W*.22,room-9)/23),283);
      if(!mobile)tree(-3,dir===1?282:297,s*(dir===1?.93:1.19));
      // Leave room for the basket and the farmer at the right edge.
      if(dir===-1)c.translate(min(0,room-W*(mobile?.12:.21)),0);
      for(let i=0;i<14;i++){
        const x=mobile?rnd()*W*.08-6:rnd()*W*.17;
        leaves(x,304-16*(1-x/(W*.17))+rnd()*5,(mobile?4:8)+rnd()*(mobile?6:12),round(5+rnd()*13),bush);
      }
      for(let i=0;i<W*.08;i++)flower(rnd()*W*(mobile?.09:.18),286+rnd()*22,pick(['#fffed9','#ff9170','#ffdb2b']),1);
      c.restore();
    }
    for(let i=0;i<W*.12;i++){
      const x=rnd()*W,y=bank+15+rnd()*67;
      if(abs(x-W*.5)>max(W*(mobile?.445:.29),fieldWidth*(x>W*.5 ? .59 : .41)))flower(x,y,pick(['#fffdeb','#ffe832','#fffdeb','#ff8f95']),1);
    }
    for(let x=0;x<W+18;x+=7){
      const slope=(abs(x/W-.5)*2)**3;
      leaves(x,H+12-36*slope+rnd()*9,13+rnd()*11,round(10+rnd()*13),bush);
      if(rnd()<.57)flower(x,H-12-37*slope+rnd()*9,pick(['#ffbd2b','#fffada','#fffada','#ff909d']),rnd()<.6?1:2);
    }
  }
  new ResizeObserver(paint).observe(canvas); paint();
})();
