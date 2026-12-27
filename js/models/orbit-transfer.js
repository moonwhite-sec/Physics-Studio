/* 必修二 §7.4 卫星变轨（霍曼转移）—— 三阶段开普勒驱动 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};

/* 归一化单位：GM=40，中心天体在原点，低轨 r1，高轨 r2 */
function solve(ctx){
  const GM=40,r1=ctx.p.r1,r2=ctx.p.r2;
  const v1=Math.sqrt(GM/r1),v2=Math.sqrt(GM/r2);
  const aT=(r1+r2)/2;
  const vp=Math.sqrt(GM*(2/r1-1/aT)); // 近地点速度
  const va=Math.sqrt(GM*(2/r2-1/aT)); // 远地点速度
  const T1=2*Math.PI*Math.sqrt(r1*r1*r1/GM);
  const T2=2*Math.PI*Math.sqrt(r2*r2*r2/GM);
  const Ttrans=Math.PI*Math.sqrt(aT*aT*aT/GM); // 半椭圆周期
  return {GM,r1,r2,v1,v2,aT,vp,va,T1,T2,Ttrans,dv1:vp-v1,dv2:v2-va,e:(r2-r1)/(r2+r1)};
}
/* 开普勒方程：由时间反解偏近点角 E，M=E−e·sinE，半个椭圆 M∈[0,π] */
function EFromTime(frac,e){
  const Ma=Math.PI*M.clamp(frac,0,1);
  let E=Ma;
  for(let i=0;i<8;i++){const f=E-e*Math.sin(E)-Ma,fp=1-e*Math.cos(E);E-=f/(fp||1e-6)}
  return E;
}
/* 三阶段状态：由时间轴 t 直接决定（参数/拖动/播放全联动，无累积误差、不会卡住） */
function phaseState(ctx){
  const q=solve(ctx);
  if(q.r2<=q.r1) return {phase:'invalid',q};
  const warm=Math.min(1.2,q.T1*0.35);
  const t1=warm, t2=warm+q.Ttrans, t3=t2+Math.min(1.6,q.T2*0.3);
  const T=t3+0.4;
  let t=ctx.t,phase,angle1=0,E=0,angle2=0,prog=0;
  if(t<t1){
    phase=1;
    const omega=Math.sqrt(q.GM/(q.r1**3));
    angle1=Math.PI+omega*Math.max(0,t); // 从点火点对侧出发
    prog=t/t1;
  }else if(t<t2){
    phase=2;
    const frac=(t-t1)/q.Ttrans;
    E=EFromTime(frac,q.e);prog=frac;
  }else{
    phase=3;
    const omega=Math.sqrt(q.GM/(q.r2**3));
    angle2=Math.PI+omega*(t-t2); // 远地点在左 = π
    prog=(t-t2)/(t3-t2);
  }
  return {phase,q,t1,t2,t3,T,angle1,E,angle2,prog};
}

window.MODELS['orbit-transfer']={
  title:'卫星变轨（霍曼转移）',
  presets:[
    {name:'P0 · 标准霍曼转移',params:{r1:3,r2:6}},
    {name:'P1 · 高轨道',params:{r1:3,r2:9}},
    {name:'P2 · 小幅变轨',params:{r1:4,r2:5.5}},
  ],
  cases:[
    {id:'auto',label:'全自动演示'},
    {id:'step',label:'分步点火'},
    {id:'compare',label:'变轨轨道对比'},
  ],
  params:[
    {key:'r1',label:'低轨道半径 r₁',unit:'',min:2,max:6,step:0.1,default:3,damping:[3]},
    {key:'r2',label:'高轨道半径 r₂',unit:'',min:4,max:12,step:0.1,default:6,damping:[6]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'burn',label:'点火标注',default:true},
    {key:'orbit',label:'轨道线',default:true},
    {key:'trail',label:'飞行轨迹',default:true},
    {key:'stars',label:'星空背景',default:true},
  ],
  graphTypes:[{id:'scan',label:'圆轨道速度 v–r'}],
  graphVars:[{key:'v',label:'轨道速度',color:C.green}],
  duration(ctx){return phaseState(ctx).T||12},
  init(ctx){},
  draw(ctx,g){
    const st=phaseState(ctx),q=st.q;
    if(st.phase==='invalid'){g.setWorld(-8,8,-8,8);g.begin('#ffffff');g.textPx(40,40,'高轨道半径 r₂ 必须大于 r₁','#cf5454',14);return}
    const span=q.r2*1.25;
    g.setWorld(-span,span,-span,span,{l:24,r:24,t:24,b:24});
    g.setAspect(true); // 等比坐标：轨道圆与卫星位置严格对齐
    g.begin('#ffffff');
    const nearLabel='① 近地点加速',farLabel='② 远地点加速';
    const cText=g.ctx;cText.save();cText.font=`11px ${g.fontFamily()}`;
    const labelW=Math.max(cText.measureText(nearLabel).width,cText.measureText(farLabel).width);cText.restore();
    const [nearAnchor]=g.P(q.r1+0.9,0),[farAnchor]=g.P(-q.r2-0.9,0);
    const tightLabels=!(farAnchor-labelW>=8&&nearAnchor+labelW<=g.w-8);
    // 星空点缀（浅色主题：淡青灰小点）
    if(ctx.v.stars){
      const c=g.ctx;c.save();
      for(let i=0;i<44;i++){
        const a=i*2.39996,rr=((i*47)%100)/100;
        const px=(Math.cos(a)*rr+1)/2*g.w, py=(Math.sin(a)*rr+1)/2*g.h;
        c.fillStyle=i%3===0?'rgba(58,127,196,.16)':'rgba(134,105,203,.12)';
        c.beginPath();c.arc(px,py,i%5===0?1.8:1.1,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    const cx=-(q.r2-q.r1)/2,bT=Math.sqrt(q.r1*q.r2);
    if(ctx.v.orbit){
      g.circle(0,0,q.r1,'rgba(58,127,196,.5)',1.8,[5,4]);
      g.circle(0,0,q.r2,'rgba(134,105,203,.5)',1.8,[5,4]);
      const pts=[];for(let i=0;i<=140;i++){const th=2*Math.PI*i/140;pts.push([cx+q.aT*Math.cos(th),bT*Math.sin(th)])}
      g.curve(pts,C.green,2.4);
    }
    g.earth(0,0,0.85,{label:'地球'});
    let sx,sy,vx,vy,flameDir=null,label='卫星';
    if(st.phase===1){
      sx=q.r1*Math.cos(st.angle1);sy=q.r1*Math.sin(st.angle1);
      vx=-Math.sin(st.angle1);vy=Math.cos(st.angle1);label='① 低轨';
    }else if(st.phase===2){
      sx=cx+q.aT*Math.cos(st.E);sy=bT*Math.sin(st.E);
      vx=-q.aT*Math.sin(st.E);vy=bT*Math.cos(st.E);label='转移中';
      if(st.prog<0.07)flameDir=[-vx,-vy];
    }else{
      sx=q.r2*Math.cos(st.angle2);sy=q.r2*Math.sin(st.angle2);
      vx=-Math.sin(st.angle2);vy=Math.cos(st.angle2);label='③ 高轨';
      if(st.prog<0.05)flameDir=[-vx,-vy];
    }
    if(ctx.v.trail&&st.phase>=2){
      const pts=[];const Eend=st.phase===2?st.E:Math.PI;
      const n=Math.max(2,Math.round(Eend/Math.PI*80));
      for(let i=0;i<=n;i++){const E=Math.PI*i/Math.max(1,n);pts.push([cx+q.aT*Math.cos(E),bT*Math.sin(E)])}
      g.curve(pts,'rgba(36,143,114,.5)',2.6);
    }
    if(ctx.v.burn){
      g.dot(q.r1,0,4,C.orange);g.dot(-q.r2,0,4,C.orange);
      if(!tightLabels){
        g.text(q.r1+0.9,0.9,nearLabel,C.orange,11,'left');
        g.text(-q.r2-0.9,0.9,farLabel,C.orange,11,'right');
      }else{
        // 窄屏两侧留白不足时改为画布左上角图例，避免文字被裁切。
        g.textPx(14,20,nearLabel,C.orange,11,'left','middle','600');
        g.textPx(14,36,farLabel,C.orange,11,'left','middle','600');
      }
    }
    if(ctx.v.vec){
      const len=Math.hypot(vx,vy)||1;
      g.arrow(sx,sy,sx+vx/len*1.4,sy+vy/len*1.4,C.blue,'v',{width:2.4,head:8,labelOffset:13});
    }
    // 窄屏阶段标题已给出轨道阶段；省去卫星旁的文字，避免与速度箭头重叠。
    g.satellite(sx,sy,0.34,C.green,Math.atan2(-vy,vx),{label:tightLabels?'':label});
    if(flameDir)g.flame(sx,sy,flameDir[0],flameDir[1],C.orange);
    const stageTxt=st.phase===1?'阶段一 · 低圆轨道运行':st.phase===2?'阶段二 · 椭圆转移（近快远慢）':'阶段三 · 高圆轨道运行';
    g.textPx(g.w-14,20,stageTxt,C.green,12,'right','middle','600');
  },
  drawGraph(ctx,g){
    const q=solve(ctx),rmax=Math.max(q.r2*1.2,8);
    H.graphFrame(g,{xmin:0,xmax:rmax,ymin:0,ymax:Math.sqrt(q.GM/2)*1.2,xlabel:'轨道半径 r',title:'圆轨道速度 v=√(GM/r)',nx:6,ny:4,xDigits:0,yDigits:1});
    H.plot(g,r=>Math.sqrt(q.GM/r),.5,rmax,C.green,2.4);
    [[q.r1,q.v1,C.blue,'低轨 v₁'],[q.r2,q.v2,C.purple,'高轨 v₂']].forEach(([r,v,col,lab])=>{
      const[px]=g.P(r,0),[,py]=g.P(0,v);g.dotPx(px,py,4,col);g.textPx(px+6,py-6,lab,col,10)});
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const q=solve(ctx);
    return `r=${M.fmt(Math.max(wx,.1),2)}  v=${M.fmt(Math.sqrt(q.GM/Math.max(wx,.1)),2)}`},
  readouts(ctx){const q=solve(ctx),st=phaseState(ctx);return [
    {label:'阶段',value:st.phase===1?'① 低轨':st.phase===2?'② 转移':'③ 高轨',color:C.green},
    {label:'低轨速度 v₁',value:q.v1,unit:'',color:C.blue,digits:2},
    {label:'高轨速度 v₂',value:q.v2,unit:'',color:C.purple,digits:2},
    {label:'近地点速度',value:q.vp,unit:'',color:C.green,digits:2},
    {label:'第一次点火 Δv₁',value:q.dv1,unit:'',color:C.orange,digits:2},
    {label:'第二次点火 Δv₂',value:q.dv2,unit:'',color:C.orange,digits:2},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'总速度增量',value:M.fmt(Math.abs(q.dv1)+Math.abs(q.dv2),3),unit:''},
    {label:'转移时间',value:M.fmt(q.Ttrans,2),unit:''},
    {label:'转移椭圆半长轴',value:M.fmt(q.aT,2),unit:''},
    {label:'高轨速度 < 低轨速度',value:q.v2<q.v1?'是':'否',unit:''},
  ]},
  freeBody(ctx,g){g.setWorld(-8,8,-8,8);g.begin('#f6f9fb');g.setAspect(true);
    g.circle(0,0,6,'rgba(58,127,196,.5)',1.6);
    g.circle(0,0,7.5,'rgba(134,105,203,.5)',1.6);
    g.earth(0,0,1.4);
    g.satellite(5.5,0,0.42,C.green,Math.PI/2);
    g.arrow(5.5,0,2.5,0,C.red,'F引',{labelOffset:14})},
  formulas:[
    {title:'圆轨道速度',eq:'v = \\sqrt{\\frac{GM}{r}}',note:'轨道半径越大，环绕速度越小。'},
    {title:'第一次点火（近地点加速）',eq:'v_{\\text{近}} = \\sqrt{GM\\left(\\frac{2}{r_1}-\\frac{1}{a}\\right)} > v_1',note:'在低轨某点加速，卫星进入椭圆转移轨道。'},
    {title:'转移椭圆半长轴',eq:'a = \\frac{r_1+r_2}{2}',note:'霍曼转移椭圆的半长轴。'},
    {title:'第二次点火（远地点加速）',eq:'v_2 = \\sqrt{\\frac{GM}{r_2}} > v_{\\text{远}}',note:'到达远地点再次加速，卫星进入高圆轨道。'},
    {title:'变轨本质',eq:'\\Delta v_1+\\Delta v_2 \\Rightarrow \\Delta E>0 \\Rightarrow r \\uparrow',note:'点火改变机械能，机械能越大轨道越高。'},
  ],
  lesson:[
    {title:'为什么要两次点火',text:'第一次点火进入椭圆转移轨道，第二次点火在高轨道处圆化。两次加速缺一不可。',formula:'\\Delta v_1+\\Delta v_2',demo:{r1:3,r2:6}},
    {title:'低轨速度反而更大',text:'由 v=√(GM/r)，高轨道的环绕速度比低轨道小——但升高轨道需要点火加速，因为要克服引力做功。',formula:'v=\\sqrt{\\frac{GM}{r}}',demo:{r2:9}},
    {title:'转移椭圆',text:'转移轨道是相切于两个圆轨道的椭圆，地球位于椭圆的一个焦点。近地点快、远地点慢。',formula:'a=\\frac{r_1+r_2}{2}'},
    {title:'变轨的本质',text:'点火改变速度即改变机械能，机械能越大轨道越高。',formula:'E=-\\frac{GMm}{2a}'},
  ],
  track(ctx){const q=solve(ctx),aT=q.aT,bT=Math.sqrt(q.r1*q.r2),cx=-(q.r2-q.r1)/2,pts=[];
    for(let i=0;i<=120;i++){const th=2*Math.PI*i/120;pts.push([cx+aT*Math.cos(th),bT*Math.sin(th)])}return pts},
};
})();
