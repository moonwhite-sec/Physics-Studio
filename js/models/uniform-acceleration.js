/* 必修一 §2.4-2.5 匀变速直线运动 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb',cyan:'#299aa8'};
window.MODELS=window.MODELS||{};

/* 情形：加速/减速/先减后加(反向) */
function solve(ctx){
  const v0=ctx.p.v0,a=ctx.p.a,T=ctx.p.T;
  const vt=v0+a*T, x=v0*T+.5*a*T*T;
  const tStop=a!==0?-v0/a:Infinity;
  return {v0,a,T,vt,x,tStop};
}
window.MODELS['uniform-acceleration']={
  title:'匀变速直线运动',
  presets:[
    {name:'P0 · 匀加速',params:{v0:2,a:3,T:5}},
    {name:'P1 · 匀减速',params:{v0:20,a:-4,T:5}},
    {name:'P2 · 减速到零再反向',params:{v0:10,a:-4,T:6}},
    {name:'P3 · 刹车问题',params:{v0:20,a:-5,T:4}},
  ],
  cases:[
    {id:'single',label:'单物体'},
    {id:'compareA',label:'不同加速度对比'},
    {id:'compareV',label:'不同初速度对比'},
  ],
  params:[
    {key:'v0',label:'初速度 v₀',unit:'m/s',min:-10,max:30,step:0.5,default:2,damping:[0]},
    {key:'a',label:'加速度 a',unit:'m/s²',min:-8,max:8,step:0.5,default:3,damping:[0]},
    {key:'T',label:'研究时长 T',unit:'s',min:1,max:12,step:0.5,default:5,damping:[4]},
  ],
  toggles:[
    {key:'vec',label:'速度 / 加速度矢量',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'proj',label:'v-t 图面积（位移）',default:true},
  ],
  graphTypes:[
    {id:'vt',label:'速度—时间 v-t'},
    {id:'xt',label:'位移—时间 x-t'},
    {id:'at',label:'加速度—时间 a-t'},
  ],
  graphVars:[
    {key:'main',label:'主物体',color:C.green},
  ],
  duration(ctx){return Math.max(ctx.p.T,.5)},
  init(ctx){},

  draw(ctx,g){
    const q=solve(ctx),t=ctx.t;
    const x=q.v0*t+.5*q.a*t*t, v=q.v0+q.a*t;
    const xmin=Math.min(0,q.x,x)-2,xmax=Math.max(0,q.x,x)+2;
    g.setWorld(xmin,xmax,-3,3,{l:24,r:24,t:26,b:26});
    g.begin('#ffffff');
    // 轨道
    g.line(xmin,0,xmax,0,'#b8c8d6',2);
    for(let x=Math.ceil(xmin/2)*2;x<xmax;x+=2)g.line(x,0,x,-.4,'#d6e1e9',1);
    g.line(0,-1.4,0,1.4,'#c2ced9',1,[4,4]);
    g.text(0,2,'O','#7c8fa1',11,'center');
    // 对比轨迹（用色块表示不同加速度的物体位置）
    if(ctx.caseId==='compareA'){
      [q.a*.5,q.a*1.5].forEach((a,i)=>{
        const xa=q.v0*t+.5*a*t*t;g.dot(xa,i?1.2:-1.2,7,i?'rgba(134,105,203,.7)':'rgba(58,127,196,.7)')});
    }else if(ctx.caseId==='compareV'){
      [q.v0*.6,q.v0*1.4].forEach((v0,i)=>{
        const xa=v0*t+.5*q.a*t*t;g.dot(xa,i?1.2:-1.2,7,i?'rgba(134,105,203,.7)':'rgba(58,127,196,.7)')});
    }
    // 轨迹标记
    if(ctx.v.trail){
      const pts=[];for(let k=0;k<=60;k++){const tt=q.T*k/60;pts.push([q.v0*tt+.5*q.a*tt*tt,0])}
      g.curve(pts,'rgba(36,143,114,.35)',2);
    }
    H.savedTrails(ctx,g);
    // 物体（用方块）
    g.rect(x-.9,-.7,1.8,1.4,'#248f72','#e3f2ec');
    g.text(x,1.5,'物体','#248f72',11,'center');
    // 矢量
    if(ctx.v.vec){
      const vs=Math.min(xmax-xmin,10)/Math.max(Math.abs(v),1)*.16;
      g.arrow(x,0,x+v*vs,0,C.green,'v',{width:2.6,head:9});
      const as=Math.min(xmax-xmin,10)/Math.max(Math.abs(q.a),.5)*.12;
      g.arrow(x,-1.1,x+q.a*as,-1.1,C.orange,'a',{width:2.2,head:8});
    }
    H.badge(g,12,10,[
      `v₀ = ${M.fmt(q.v0,1)} m/s    a = ${M.fmt(q.a,1)} m/s²    T = ${M.fmt(q.T,1)} s`,
      `t = ${M.fmt(t,2)} s    x = ${M.fmt(x,2)} m    v = ${M.fmt(v,2)} m/s`,
      q.a<0&&q.tStop>0&&q.tStop<q.T?`拐点：t = ${M.fmt(q.tStop,2)} s 速度减为零后反向`:'',
    ].filter(Boolean));
  },

  drawGraph(ctx,g){
    const q=solve(ctx),T=q.T,type=ctx.graphType||'vt';
    let ymin,ymax,ylabel;
    if(type==='vt'){const vs=[q.v0,q.vt];if(q.tStop>0&&q.tStop<T)vs.push(0);
      ymin=Math.min(...vs,-2)-2;ymax=Math.max(...vs,2)+2;ylabel='速度 v (m/s)'}
    else if(type==='xt'){ymin=Math.min(0,q.x)-2;ymax=Math.max(0,q.x)+2;ylabel='位移 x (m)'}
    else{ymin=Math.min(q.a,-1)-1;ymax=Math.max(q.a,1)+1;ylabel='加速度 a (m/s²)'}
    H.graphFrame(g,{xmin:0,xmax:T,ymin,ymax,xlabel:'时间 t (s)',ylabel,title:{vt:'速度—时间',xt:'位移—时间',at:'加速度—时间'}[type],nx:5,ny:4,xDigits:1,yDigits:0});
    // 主曲线
    if(type==='vt'){
      const fn=t=>q.v0+q.a*t;
      // 面积
      if(ctx.v.proj&&ctx.graphVars.main){
        const c=g.ctx,[ox]=g.P(0,0),[oy]=g.P(0,0);
        c.save();c.beginPath();const[,y0]=g.P(0,0);
        c.moveTo(...g.P(0,0));
        for(let i=0;i<=60;i++){const tt=T*i/60;c.lineTo(...g.P(tt,fn(tt)))}
        c.lineTo(...g.P(T,0));c.closePath();c.fillStyle='rgba(36,143,114,.12)';c.fill();c.restore();
      }
      H.plot(g,fn,0,T,C.green,2.4);
      if(q.tStop>0&&q.tStop<T){const[px]=g.P(q.tStop,0);g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.orange,1,[4,4])}
    }else if(type==='xt') H.plot(g,t=>q.v0*t+.5*q.a*t*t,0,T,C.green,2.4);
    else H.plot(g,t=>q.a,0,T,C.orange,2.4);
    // 对比
    if(ctx.caseId==='compareA'&&type==='vt'){H.plot(g,t=>q.v0+.5*q.a*t,0,T,C.blue,1.6,[5,4]);H.plot(g,t=>q.v0+1.5*q.a*t,0,T,C.purple,1.6,[5,4])}
    if(ctx.caseId==='compareV'&&type==='vt'){H.plot(g,t=>.6*q.v0+q.a*t,0,T,C.blue,1.6,[5,4]);H.plot(g,t=>1.4*q.v0+q.a*t,0,T,C.purple,1.6,[5,4])}
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,q.T);
    return `t=${M.fmt(t,2)}s  v=${M.fmt(q.v0+q.a*t,2)}m/s  x=${M.fmt(q.v0*t+.5*q.a*t*t,2)}m`},

  readouts(ctx){const q=solve(ctx),t=ctx.t;
    return [
      {label:'时刻 t',value:t,unit:'s',color:C.yellow},
      {label:'位移 x',value:q.v0*t+.5*q.a*t*t,unit:'m',color:C.green},
      {label:'速度 v',value:q.v0+q.a*t,unit:'m/s',color:C.blue},
      {label:'加速度 a',value:q.a,unit:'m/s²',color:C.orange},
      {label:'平均速度',value:q.v0+.5*q.a*t,unit:'m/s',color:C.purple},
    ]},
  features(ctx){const q=solve(ctx);return [
    {label:'末速度 vt',value:M.fmt(q.vt,2),unit:'m/s'},
    {label:'总位移 x',value:M.fmt(q.x,2),unit:'m'},
    {label:'速度变化量',value:M.fmt(q.a*q.T,2),unit:'m/s'},
    {label:'速度为零时刻',value:q.tStop>0&&q.tStop<q.T?M.fmt(q.tStop,2):'—',unit:'s'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.rect(-2,-1.2,4,2.4,C.green,'#e3f2ec');
    g.arrow(0,0,5,0,C.orange,'F=ma',{labelOffset:13});
    g.arrow(0,0,0,4,C.blue,'N',{labelOffset:13});
    g.arrow(0,0,0,-4,C.red,'G',{labelOffset:13})},
  formulas:[
    {title:'速度—时间关系',eq:'v = v₀ + at',note:'加速度恒定时，速度随时间线性变化。'},
    {title:'位移—时间关系',eq:'x = v₀t + ½at²',note:'由 v-t 图像面积（梯形面积）推导得出。'},
    {title:'速度—位移关系',eq:'v² − v₀² = 2ax',note:'不含时间的推论，适合已知位移求速度。'},
    {title:'中间时刻速度',eq:'v(t/2) = (v₀+v)/2 = x̄',note:'匀变速运动中，中间时刻的瞬时速度等于全程平均速度。'},
    {title:'逐差法（相等时间位移差）',eq:'Δx = aT²',note:'连续相等时间间隔内的位移之差为恒量，是纸带求加速度的依据。'},
  ],
  lesson:[
    {title:'三个基本公式',text:'匀变速直线运动的三个公式相互关联，解题时按"知求什么选哪个"的原则选用。',formula:'v=v₀+at; x=v₀t+½at²; v²−v₀²=2ax'},
    {title:'v-t 图像的意义',text:'v-t 图像是一条倾斜直线，斜率表示加速度，图线与时间轴围成的面积表示位移。',formula:'斜率 k = a；面积 S = x'},
    {title:'减速与刹车',text:'刹车问题中速度减到零后就停止，不会反向运动；而一般的匀减速（如竖直上抛全程）会反向。',formula:'t停 = v₀/|a|',demo:{v0:20,a:-5}},
    {title:'逆向思维',text:'末速度为零的匀减速运动，可等效为初速度为零、加速度大小相等的反向匀加速运动。',formula:'x = ½at²'},
  ],
  track(ctx){const q=solve(ctx),pts=[];for(let i=0;i<=60;i++){const t=q.T*i/60;pts.push([q.v0*t+.5*q.a*t*t,0])}return pts},
  exportData(ctx){const q=solve(ctx),header=['t','x','v','a'],rows=[];
    for(let i=0;i<=100;i++){const t=q.T*i/100;rows.push([M.fmt(t,3),M.fmt(q.v0*t+.5*q.a*t*t,3),M.fmt(q.v0+q.a*t,3),M.fmt(q.a,3)])}
    return {header,rows}},
};
})();
