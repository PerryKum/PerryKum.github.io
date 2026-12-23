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
    if(canvas.width===W&&canvas.height===H)return;
    seed=763;canvas.width=W;canvas.height=H;
    const lake=mobile?241:233,bank=mobile?282:271;
    rect(0,0,W,lake,palette(0,lake,['#60c7f7','#91deff','#c6f3ff','#fffde3']));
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
        let y=round(lake-43+14*i+sin(x*.022+i*2.2)*11+cos(x*.051-2*i)*5+noise(x,i)*.7
          -abs(x/W-.5)*46+20*Math.exp(-((x/W-.5)**2)/.046));
        let col=['#91d4e5','#64bcc7','#49aaa6'][i];
        rect(x,y,1,lake-y,col);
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
      const y=lake-6+sin(x*.02)*3;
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
    for(let x=-10;x<=W+12;x+=6+rnd()*7)leaves(x,lake-3,7+10*rnd(),round(4+9*rnd()),far);
    rect(0,lake-2,W,2,'#b1dd77');
    rect(0,lake,W,H-lake,palette(lake,55,['#5fbfb5','#7be5df','#47c6d1','#359fbc']));
    for(let i=0;i<W*1.3;i++){
      let x=rnd()*W,y=rnd()*48;
      rect(x,lake+y,1+rnd()*(y+5)*.43,1,pick(['#baf9dd','#ffffff8a','#fffef1','#00a2b851','#288f9a40']));
    }
    // Weathered fence and grass-covered banks.
    const ground=['#4eaa5d','#70c154','#a4db53','#c2eb65'];
    for(const dir of [1,-1]){
      c.save();if(dir===-1){c.translate(W,0);c.scale(-1,1)}
      let end=W*(dir===1?.235:.205);
      for(let x=0;x<end;x+=6){
        let y=lake+15-x/end*8;
        rect(x,y,9,4,'#31988e');rect(x,y-3,10,4,'#c2e861');
        if(x<end-10)leaves(x,y-10,10+8*rnd(),round((1-x/end)*16+5),['#237963','#389553','#6abb48','#abe553']);
      }
      c.restore();
    }
    for(let x=0;x<W;x++){
      const y=round(bank+5*cos(x/W*6.28+3)+noise(x,1)*.6);
      rect(x,y,1,H-y,palette(bank,H-bank,['#ccef65','#a3dc4b','#83cb43','#5db447']));
      rect(x,y-1-rnd()*3,1,4,pick(ground));
    }
    function tuft(x,y,colors,s=1){
      let col=pick(colors);
      rect(x,y,2*s,s,col);rect(x-s,y-2*s,s,2*s,col);
      rect(x+s,y-s,s,2*s,col);rect(x+2*s,y-3*s,s,2*s,col);
    }
    for(let i=0;i<W*2.4;i++){
      let x=rnd()*W,y=bank+8+rnd()*(H-bank);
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
      const s=mobile?.52:min(1.5,W/473);
      fence(Math.floor(W*.235/23),283);
      tree(-3,dir===1?282:297,s*(dir===1?.93:1.19));
      for(let i=0;i<14;i++){
        const x=rnd()*W*.17;
        leaves(x,304-16*(1-x/(W*.17))+rnd()*5,8+rnd()*12,round(5+rnd()*13),bush);
      }
      for(let i=0;i<W*.08;i++)flower(rnd()*W*.18,286+rnd()*22,pick(['#fffed9','#ff9170','#ffdb2b']),1);
      c.restore();
    }
    for(let i=0;i<W*.12;i++){
      const x=rnd()*W,y=bank+15+rnd()*67;
      if(abs(x-W*.5)>W*.29)flower(x,y,pick(['#fffdeb','#ffe832','#fffdeb','#ff8f95']),1);
    }
    for(let x=0;x<W+18;x+=7){
      const slope=(abs(x/W-.5)*2)**3;
      leaves(x,H+12-36*slope+rnd()*9,13+rnd()*11,round(10+rnd()*13),bush);
      if(rnd()<.57)flower(x,H-12-37*slope+rnd()*9,pick(['#ffbd2b','#fffada','#fffada','#ff909d']),rnd()<.6?1:2);
    }
  }
  new ResizeObserver(paint).observe(canvas); paint();
})();
