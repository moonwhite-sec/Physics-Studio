/* 必修二 §7.4 宇宙速度（牛顿大炮）—— 发射速度决定轨道形状 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
const GM=40, R=2.0; // 地球半径（归一化）

function solve(ctx){
  const v=ctx.p.v;
  const v1=Math.sqrt(GM/R);       // 第一宇宙速度（环绕）
  const v2=Math.sqrt(2)*v1;        // 第二宇宙速度（逃逸）
  const v3=Math.sqrt(3)*v1;        // 第三宇宙速度（近似）
  // 轨道类型判定
  let type,typeColor;
  if(v<v1*0.99){type='落回地面（弹道）';typeColor=C.red}
  else if(v<v1*1.01){type='近地圆轨道';typeColor=C.green}
  else if(v<v2){type='椭圆轨道';typeColor=C.blue}
  else if(v<v3){type='逃逸（抛物线）';typeColor=C.orange}
  else{type='飞出太阳系（双曲线）';typeColor=C.purple}
  return {v,v1,v2,v3,type,typeColor};
}

window.MODELS['cosmic-velocity']={
  title:'宇宙速度（牛顿大炮）',
  presets:[
    {name:'P0 · 第一宇宙速度',params:{v:4.48}},
    {name:'P1 · 椭圆轨道',params:{v:5.2}},
    {name:'P2 · 第二宇宙速度',params:{v:6.33}},
    {name:'P3 · 速度不足落回',params:{v:3.0}},
  ],
  cases:[
    {id:'launch',label:'发射与轨迹'},
    {id:'compare',label:'三种宇宙速度对比'},
  ],
  params:[
    {key:'v',label:'发射速度 v₀',unit:'',min:2,max:9,step:0.01,default:4.48,damping:[4.48,6.33,7.75]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'trail',label:'飞行轨迹',default:true},
    {key:'stars',label:'星空背景',default:true},
  ],
  graphTypes:[{id:'energy',label:'机械能—速度'}],
  graphVars:[{key:'e',label:'机械能 ε',color:C.green}],
  duration(ctx){return 10},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx);
    const ecx=-2,ecy=-R; // 地心位置
    const half=R*2.4;     // 视野以地心为中心，完整容纳圆轨道与椭圆轨道
    g.setWorld(ecx-half,ecx+half,ecy-half,ecy+half,{l:24,r:24,t:24,b:24});
    g.setAspect(true); // 等比坐标：地球圆与轨迹严格对齐
    g.begin('#ffffff');
    if(ctx.v.stars){const c=g.ctx;c.save();
      for(let i=0;i<44;i++){const a=i*2.4,rr=((i*47)%100)/100;
        const px=(Math.cos(a)*rr+1)/2*g.w,py=(Math.sin(a)*rr+1)/2*g.h;
        c.fillStyle=i%3===0?'rgba(58,127,196,.16)':'rgba(134,105,203,.12)';
        c.beginPath();c.arc(px,py,i%5===0?1.8:1.1,0,Math.PI*2);c.fill()}
      c.restore()}
    // 地球（视觉半径略小于轨道半径 R，让近地圆轨道清晰可见）
    g.earth(ecx,ecy,R*0.86,{label:''});
    const launchX=ecx+R,launchY=ecy; // 发射点在地球右侧
    g.dot(launchX,launchY,4,C.yellow,'#ffffff');
    g.textPx(g.P(launchX,launchY)[0]+8,g.P(launchX,launchY)[1]-8,'发射点','#b89324',10);
    // 数值积分轨迹（从发射点水平发射）
    const pts=this._trajectory(ctx,q,launchX,launchY);
    if(ctx.v.trail&&pts.length>1)g.curve(pts,q.typeColor,2.4);
    // 炮弹当前位置
    const idx=Math.min(pts.length-1,Math.floor(ctx.t/10*(pts.length-1)));
    const cur=pts[Math.max(0,idx)];
    if(cur){
      g.satellite(cur[0],cur[1],0.3,q.typeColor,0,{label:''});
      // 速度矢量
      if(ctx.v.vec&&idx<pts.length-1){
        const nx=pts[Math.min(pts.length-1,idx+2)],ny=pts[Math.min(pts.length-1,idx+2)][1];
        g.arrow(cur[0],cur[1],cur[0]+(nx[0]-cur[0])*3,cur[1]+(nx[1]-cur[1])*3,C.blue,'v',{width:2,head:7,labelOffset:10});
      }
    }
    // 三条参考速度标注
    if(ctx.caseId==='compare'){
      g.textPx(g.w-14,20,`v₁=${M.fmt(q.v1,2)}  v₂=${M.fmt(q.v2,2)}  v₃=${M.fmt(q.v3,2)}`,C.green,12,'right','middle','600');
    }else{
      g.textPx(g.w-14,20,q.type,q.typeColor,12,'right','middle','600');
    }
  },
  /* 数值积分：机械能守恒下的平面运动（极坐标 → 直角），步长自适应 */
  _trajectory(ctx,q,x0,y0){
    const pts=[];
    let x=R,y=0; // 相对地心：发射点在地球右侧 (R, 0)
    let vx=0,vy=q.v; // 切向发射（垂直半径），才会绕地心做圆/椭圆运动
    const dt=0.012,steps=900;
    const ecx=-2,ecy=-R;
    for(let i=0;i<steps;i++){
      pts.push([x+ecx,y+ecy]);
      const r=Math.hypot(x,y);
      if(r<R*0.9&&i>5)break; // 真正落回地面才终止（圆轨道 r≈R 不应被误判）
      if(r>60)break;
      const a=-GM/(r*r*r);
      vx+=a*x*dt;vy+=a*y*dt;
      x+=vx*dt;y+=vy*dt;
    }
    // 时间轴映射到轨迹索引：均匀采样
    return pts;
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    H.graphFrame(g,{xmin:0,xmax:q.v3*1.15,ymin:-GM/(R*1.5),ymax:GM/R*0.2,xlabel:'发射速度 v₀',title:'机械能 ε = v²/2 − GM/R',nx:6,ny:4,xDigits:1,yDigits:0});
    H.plot(g,v=>v*v/2-GM/R,0.5,q.v3*1.15,C.green,2.4);
    [[q.v1,'v₁',C.green],[q.v2,'v₂',C.orange],[q.v3,'v₃',C.purple]].forEach(([v,lab,col])=>{
      const[px]=g.P(v,0),[,py]=g.P(0,v*v/2-GM/R);
      g.dotPx(px,py,4,col);g.textPx(px+5,py-6,lab,col,10)});
    H.cursor(g,ctx.p.v,0,q.v3*1.15,C.yellow||C.yellow);
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const q=solve(ctx);
    return `v₀=${M.fmt(wx,2)}  ε=${M.fmt(wx*wx/2-GM/R,2)}`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'发射速度 v₀',value:q.v,unit:'',color:C.blue,digits:2},
    {label:'第一宇宙速度 v₁',value:q.v1,unit:'',color:C.green,digits:2},
    {label:'第二宇宙速度 v₂',value:q.v2,unit:'',color:C.orange,digits:2},
    {label:'第三宇宙速度 v₃',value:q.v3,unit:'',color:C.purple,digits:2},
    {label:'机械能 ε',value:q.v*q.v/2-GM/R,unit:'',color:C.yellow,digits:2},
    {label:'轨道类型',value:q.type,color:q.typeColor},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'v₁（环绕速度）',value:M.fmt(q.v1,2),unit:''},
    {label:'v₂（逃逸速度）',value:M.fmt(q.v2,2),unit:''},
    {label:'v₂ / v₁',value:M.fmt(q.v2/q.v1,2),unit:''},
    {label:'当前轨道',value:q.type,unit:''},
  ]},
  freeBody(ctx,g){const q=solve(ctx);g.setWorld(-6,6,-6,6);g.begin('#f6f9fb');g.setAspect(true);
    g.earth(0,0,2);
    g.satellite(2.4,0,0.4,C.green,Math.PI/2,{label:''});
    g.arrow(2.4,0,2.4,2,C.blue,'v',{labelOffset:12});
    g.arrow(2.4,0,0.5,0,C.red,'F引',{labelOffset:12})},
  formulas:[
    {title:'第一宇宙速度（环绕速度）',eq:'v_1=\\sqrt{\\frac{GM}{R}}',note:'近地圆轨道的环绕速度，约 7.9 km/s，也是最大环绕速度、最小发射速度。'},
    {title:'第二宇宙速度（逃逸速度）',eq:'v_2=\\sqrt{\\frac{2GM}{R}}=\\sqrt{2}\\,v_1',note:'挣脱地球引力束缚所需的最小发射速度，约 11.2 km/s。'},
    {title:'第三宇宙速度',eq:'v_3 \\approx 16.7\\,\\mathrm{km/s}',note:'挣脱太阳引力束缚、飞出太阳系所需的最小发射速度。'},
    {title:'发射速度与轨道',eq:'v<v_1:\\ 落回;\\; v=v_1:\\ 圆;\\; v_1<v<v_2:\\ 椭圆;\\; v\\ge v_2:\\ 逃逸',note:'发射速度决定轨道的形状。'},
    {title:'机械能判据',eq:'\\varepsilon=\\frac{v^2}{2}-\\frac{GM}{R}',note:'机械能 ε<0 为椭圆/圆轨道，ε≥0 为逃逸轨道。'},
  ],
  lesson:[
    {title:'牛顿大炮的思想实验',text:'在高山上水平发射炮弹，速度越大落点越远；当速度足够大时，炮弹将绕地球转动而不再落地。',formula:'v_1=\\sqrt{\\frac{GM}{R}}'},
    {title:'第一宇宙速度',text:'万有引力恰好提供近地圆周运动的向心力，得到环绕速度约 7.9 km/s。',formula:'\\frac{GMm}{R^2}=\\frac{mv_1^2}{R}'},
    {title:'第二宇宙速度',text:'由机械能守恒，动能恰好抵消引力势能时速度约 11.2 km/s，是 √(2) 倍的第一宇宙速度。',formula:'v_2=\\sqrt{2}\\,v_1'},
    {title:'发射速度决定轨道',text:'速度不同，轨道从弹道、圆、椭圆到逃逸各不相同——这正是宇宙速度的物理图像。',formula:'\\varepsilon=\\frac{v^2}{2}-\\frac{GM}{R}'},
  ],
  track(ctx){const q=solve(ctx);return this._trajectory(ctx,q,-1,0)},
};
})();
