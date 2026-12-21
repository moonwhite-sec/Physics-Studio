/* 必修一 §4.4 超重与失重（电梯模型） */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
/* 分阶段运动：先加速 a，再匀速，再减速 a，直到停止 */
function solve(ctx){
  const m=ctx.p.m,a=ctx.p.a,t1=ctx.p.t1,vmax=ctx.p.vmax,g=ctx.p.g;
  const tAcc=vmax/a;           // 加速到 vmax 所需时间
  const tDec=vmax/a;           // 减速到 0 所需时间
  const sAcc=.5*a*tAcc*tAcc;   // 加速段位移
  const sDec=.5*a*tDec*tDec;   // 减速段位移
  const T=2*tAcc+ctx.p.t2;     // 总时间
  return {m,a,t1,vmax,g,tAcc,tDec,sAcc,sDec,T};
}
/* 根据时刻返回加速度方向与视重 */
function phase(ctx,t){
  const q=solve(ctx),vmax=q.vmax,a=q.a,tAcc=q.tAcc;
  if(t<ctx.p.t1){
    // 阶段一：从静止开始
    const lt=t;
    if(lt<tAcc)return {a:q.a,label:'加速上升',state:'超重'};
    return {a:0,label:'匀速上升',state:'正常'};
  }
  // 阶段二：减速到停止
  const lt=t-ctx.p.t1;
  if(lt<tAcc)return {a:-q.a,label:'减速上升',state:'失重'};
  return {a:0,label:'静止',state:'正常'};
}
window.MODELS['overweight']={
  title:'超重与失重',
  presets:[
    {name:'P0 · 上升全程',params:{m:60,a:2,t1:6,vmax:4,t2:3,g:9.8}},
    {name:'P1 · 大加速度',params:{m:60,a:4,t1:6,vmax:4,t2:3,g:9.8}},
    {name:'P2 · 月球重力',params:{m:60,a:2,t1:6,vmax:4,t2:3,g:1.6}},
  ],
  cases:[
    {id:'up',label:'电梯上升'},
    {id:'down',label:'电梯下降'},
  ],
  params:[
    {key:'m',label:'人的质量 m',unit:'kg',min:30,max:120,step:5,default:60,damping:[60]},
    {key:'a',label:'加速度 a',unit:'m/s²',min:0.5,max:6,step:0.1,default:2,damping:[0,9.8]},
    {key:'t1',label:'加速时长',unit:'s',min:2,max:12,step:0.5,default:6,damping:[6]},
    {key:'vmax',label:'最大速度',unit:'m/s',min:1,max:8,step:0.5,default:4},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'受力矢量（N / G）',default:true},
    {key:'scale',label:'体重秤示数',default:true},
    {key:'trail',label:'运动轨迹',default:true},
  ],
  graphTypes:[{id:'vt',label:'速度—时间'},{id:'Nt',label:'视重—时间'}],
  graphVars:[{key:'N',label:'视重 N',color:C.orange}],
  duration(ctx){return solve(ctx).T},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),t=ctx.t;
    const ph=phase(ctx,t);
    const a=ctx.caseId==='down'?-ph.a:ph.a; // 下降时加速度反向
    const N=q.m*(q.g+a);  // 视重
    const state=a>0?'超重':a<0?'失重':'正常';
    // 电梯位置（简化）
    let y=0,v=0;
    const tAcc=q.tAcc;
    if(t<q.t1){v=Math.min(q.a*t,q.vmax);y=.5*Math.min(t,tAcc)*q.a*Math.min(t,tAcc)+(t>tAcc?q.vmax*(t-tAcc):0)}
    else{const lt=t-q.t1;y=q.sAcc+q.vmax*Math.min(lt,tAcc)-.5*q.a*Math.min(lt,tAcc)**2;v=Math.max(q.vmax-q.a*lt,0)}
    if(ctx.caseId==='down')y=-y;
    g.setWorld(-5,5,-14,14,{l:44,r:24,t:24,b:30});
    g.begin('#ffffff');
    // 电梯井
    g.line(-3,-14,-3,14,'#b8c8d6',1.4);
    g.line(3,-14,3,14,'#b8c8d6',1.4);
    for(let i=-14;i<14;i+=2){g.line(-3,i,-2.6,i,'#d6e1e9',1);g.line(3,i,2.6,i,'#d6e1e9',1)}
    // 电梯厢
    const ey=y;
    g.rect(-2,ey-1.5,4,3,'#7d9b5c','#edf4e4');
    g.line(-2,ey+1.5,2,ey+1.5,'#7d9b5c',2);
    // 人
    g.dot(0,ey-.2,6,C.green,'#ffffff');
    g.rect(-.5,ey-.6,1,1.2,C.green,'#e3f2ec');
    // 受力矢量
    if(ctx.v.vec){
      const sc=1.5/Math.max(N,q.m*q.g,1)*2;
      g.arrow(0,ey,N*sc,0,0,ey+N*sc,C.orange,'N',{width:2.6,head:9});
      g.arrow(0,ey,0,ey-q.m*q.g*sc,C.red,'G',{width:2.6,head:9});
      if(a!==0)g.arrow(1.5,ey,1.5,ey+a*1.2,C.yellow,'a',{width:2,head:7});
    }
    // 体重秤
    if(ctx.v.scale){
      const c=g.ctx;
      c.save();
      c.fillStyle='rgba(255,255,255,.85)';c.strokeStyle='#d6e1e9';c.lineWidth=1;
      c.fillRect(g.w-115,g.h-90,105,58);c.strokeRect(g.w-115,g.h-90,105,58);
      g.textPx(g.w-108,g.h-78,'体重秤示数',C.yellow,10,'left');
      g.textPx(g.w-108,g.h-52,`${M.fmt(N/q.g,1)} kg`,state==='超重'?C.orange:state==='失重'?C.blue:C.green,18,'left','middle','bold');
      c.restore();
    }
    H.badge(g,12,10,[
      `m = ${M.fmt(q.m,0)} kg   a = ${M.fmt(q.a,1)} m/s²   g = ${M.fmt(q.g,1)} m/s²`,
      `阶段：${ph.label}   加速度方向：${a>0?'向上':a<0?'向下':'无'}`,
      `视重 N = m(g+a) = ${M.fmt(N,1)} N   实际重力 mg = ${M.fmt(q.m*q.g,1)} N`,
      `状态：${state}${state==='正常'?'（实重=视重）':''}`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=q.T;
    const isV=ctx.graphType==='vt';
    if(isV){
      H.graphFrame(g,{xmin:0,xmax:T,ymin:0,ymax:q.vmax*1.2,xlabel:'时间 t (s)',ylabel:'速度 v (m/s)',title:'电梯速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
      const vAt=t=>t<q.t1?Math.min(q.a*t,q.vmax):Math.max(q.vmax-q.a*(t-q.t1),0);
      H.plot(g,vAt,0,T,C.green,2.4);
    }else{
      const Nmax=q.m*(q.g+q.a),Nmin=q.m*(q.g-q.a);
      H.graphFrame(g,{xmin:0,xmax:T,ymin:Math.max(0,Nmin*.9),ymax:Nmax*1.05,xlabel:'时间 t (s)',ylabel:'视重 N (N)',title:'视重—时间',nx:5,ny:4,xDigits:1,yDigits:0});
      const NAt=t=>{
        const ph=phase(ctx,t),a=ctx.caseId==='down'?-ph.a:ph.a;
        return q.m*(q.g+a);
      };
      H.plot(g,NAt,0,T,C.orange,2.4);
      const[mgLo]=g.P(0,q.m*q.g),mgY=mgLo;
      g.linePx(g.world.pad.l,g.P(0,q.m*q.g)[1],g.w-g.world.pad.r,g.P(0,q.m*q.g)[1],'#8fa0b0',1,[5,4]);
      g.textPx(g.w-g.world.pad.r-4,g.P(0,q.m*q.g)[1]-6,'mg',AUTO,10,'right');
    }
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,q.T);const ph=phase(ctx,t);
    const a=ctx.caseId==='down'?-ph.a:ph.a;
    return `t=${M.fmt(t,2)}s  ${ph.label}  视重=${M.fmt(q.m*(q.g+a),1)}N`},
  readouts(ctx){const q=solve(ctx),t=ctx.t,ph=phase(ctx,t);const a=ctx.caseId==='down'?-ph.a:ph.a;
    return [
      {label:'时刻 t',value:t,unit:'s',color:C.yellow},
      {label:'加速度 a',value:a,unit:'m/s²',color:C.yellow},
      {label:'视重 N',value:q.m*(q.g+a),unit:'N',color:C.orange},
      {label:'实重 mg',value:q.m*q.g,unit:'N',color:C.red},
      {label:'支持力/重力',value:(q.g+a)/q.g,unit:'倍',color:C.green},
    ]},
  features(ctx){const q=solve(ctx);return [
    {label:'超重视重',value:M.fmt(q.m*(q.g+q.a),1),unit:'N'},
    {label:'失重视重',value:M.fmt(q.m*(q.g-q.a),1),unit:'N'},
    {label:'完全失重条件',value:'a = g',unit:''},
    {label:'总时间',value:M.fmt(q.T,2),unit:'s'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.rect(-1.5,-1.5,3,3,C.green,'#e3f2ec');
    g.arrow(0,0,0,5,C.orange,'N',{labelOffset:13});
    g.arrow(0,0,0,-5,C.red,'G',{labelOffset:13})},
  formulas:[
    {title:'视重',eq:'N = m(g + a)',note:'支持力（或拉力）即视重，a 取向上为正。'},
    {title:'超重',eq:'a \\uparrow \\Rightarrow N > mg',note:'加速度向上时视重大于实重，与速度方向无关。'},
    {title:'失重',eq:'a \\downarrow \\Rightarrow N < mg',note:'加速度向下时视重小于实重。'},
    {title:'完全失重',eq:'a = g \\downarrow \\Rightarrow N = 0',note:'加速度等于重力加速度向下时，视重为零。'},
    {title:'关键结论',eq:'超失重只取决于加速度方向，与速度方向无关',note:'上升减速与下降加速都是失重；上升加速与下降减速都是超重。'},
  ],
  lesson:[
    {title:'视重与实重',text:'体重秤测的是支持力（视重），不是重力（实重）。重力始终为 mg 不变。',formula:'N = m(g+a)',demo:{m:60,a:2}},
    {title:'超重',text:'加速度向上时视重大于实重——可以是加速上升，也可以是减速下降。',formula:'a向上 → N>mg',demo:{a:4}},
    {title:'失重',text:'加速度向下时视重小于实重——可以是加速下降，也可以是减速上升。',formula:'a向下 → N<mg'},
    {title:'完全失重',text:'当向下的加速度等于 g 时，视重为零，人与秤之间无相互作用力。',formula:'a=g → N=0',demo:{a:9.8}},
  ],
  duration(ctx){return solve(ctx).T},
};
const AUTO='#8fa0b0';
})();
