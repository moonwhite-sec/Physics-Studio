/* 必修一 §2.5 追及与相遇 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
/* 甲在前匀速 vA，乙在后从原点以 a 加速追（初速 vB） */
function solve(ctx){
  const vA=ctx.p.vA,vB=ctx.p.vB,a=ctx.p.a,d0=ctx.p.d0;
  // 乙位置 xB=vB t+.5a t²，甲位置 xA=d0+vA t
  // 相遇：.5a t²+(vB-vA)t-d0=0
  let tMeet=null;
  if(Math.abs(a)<1e-3){ if(vB>vA)tMeet=d0/(vB-vA); }
  else{
    const A=.5*a,B=vB-vA,Cc=-d0,disc=B*B-4*A*Cc;
    if(disc>=0){const t1=(-B+Math.sqrt(disc))/(2*A),t2=(-B-Math.sqrt(disc))/(2*A);
      tMeet=[t1,t2].filter(t=>t>=0).sort((x,y)=>x-y)[0]??null}
  }
  // 速度相等时刻（间距极值）
  const tEqual=a>0?(vA-vB)/a:null;
  const xEqual=tEqual&&tEqual>0?vB*tEqual+.5*a*tEqual*tEqual:null;
  const gapMin=xEqual!==null?d0+vA*tEqual-xEqual:null;
  return {vA,vB,a,d0,tMeet,tEqual,xEqual,gapMin};
}
function duration(ctx){const q=solve(ctx);return Math.max(q.tMeet||10,8,ctx.p.T||8)}
window.MODELS['chase-meet']={
  title:'追及与相遇',
  presets:[
    {name:'P0 · 加速追匀速',params:{vA:10,vB:0,a:2,d0:50}},
    {name:'P1 · 匀速追匀速（能追上）',params:{vA:8,vB:15,a:0,d0:40}},
    {name:'P2 · 匀速追匀速（追不上）',params:{vA:15,vB:8,a:0,d0:40}},
    {name:'P3 · 临界不相撞',params:{vA:12,vB:0,a:1.44,d0:50}},
  ],
  cases:[
    {id:'chase',label:'加速追及'},
    {id:'uniform',label:'匀速追及'},
    {id:'critical',label:'临界条件'},
  ],
  params:[
    {key:'vA',label:'前车速度 vₐ',unit:'m/s',min:0,max:30,step:0.5,default:10,damping:[10]},
    {key:'vB',label:'后车初速 vᵦ',unit:'m/s',min:0,max:30,step:0.5,default:0,damping:[0]},
    {key:'a',label:'后车加速度 a',unit:'m/s²',min:0,max:8,step:0.1,default:2,damping:[0]},
    {key:'d0',label:'初始间距 d₀',unit:'m',min:5,max:150,step:5,default:50,damping:[50]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'trail',label:'位置标记',default:true},
    {key:'gap',label:'间距标注',default:true},
  ],
  graphTypes:[{id:'xt',label:'位置—时间 x-t'},{id:'vt',label:'速度—时间 v-t'}],
  graphVars:[{key:'A',label:'前车 A',color:C.blue},{key:'B',label:'后车 B',color:C.orange}],
  duration:duration,
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),t=ctx.t;
    const xA=q.d0+q.vA*t,xB=q.vB*t+.5*q.a*t*t;
    const xmax=Math.max(xA,xB,q.d0+q.vA*duration(ctx))*1.1+10;
    g.setWorld(-5,xmax,-3,4,{l:40,r:24,t:24,b:30});
    g.begin('#ffffff');
    g.ground(0,-5,xmax);
    // 前车A
    g.rect(xA-.8,-.1,1.6,1.4,C.blue,'#1a2e4a');
    g.text(xA,1.7,'前车 A','#3a7fc4',11,'center');
    // 后车B
    g.rect(xB-.8,-.1,1.6,1.4,C.orange,'#e0c89a');
    g.text(xB,1.7,'后车 B','#df7f3c',11,'center');
    // 速度矢量
    if(ctx.v.vec){
      g.arrow(xA,.6,xA+q.vA*.4,.6,C.blue,'vₐ',{width:2,head:7});
      const vB=q.vB+q.a*t;
      g.arrow(xB,.6,xB+vB*.4,.6,C.orange,'vᵦ',{width:2,head:7});
    }
    // 间距
    if(ctx.v.gap){
      const gap=xA-xB;
      g.line(xB,-1,xA,-1,'#8fa0b0',1.4);
      g.line(xB,-1.3,xB,-.7,'#8fa0b0',1.4);
      g.line(xA,-1.3,xA,-.7,'#8fa0b0',1.4);
      g.text((xA+xB)/2,-1.6,`Δx = ${M.fmt(gap,1)} m`,gap<0?'#cf5454':'#b89324',11,'center');
    }
    H.badge(g,12,10,[
      `前车 A：vₐ = ${M.fmt(q.vA,1)} m/s（匀速）   后车 B：vᵦ₀ = ${M.fmt(q.vB,1)} m/s，a = ${M.fmt(q.a,1)} m/s²`,
      `t = ${M.fmt(t,2)} s   xₐ = ${M.fmt(xA,1)} m   xᵦ = ${M.fmt(xB,1)} m`,
      q.tMeet?`相遇时刻 t = ${M.fmt(q.tMeet,2)} s`:'本条件下不会相遇',
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=duration(ctx),isX=ctx.graphType==='xt';
    const xmax=Math.max(q.d0+q.vA*T,q.vB*T+.5*q.a*T*T)*1.1;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:isX?0:0,ymax:isX?xmax:Math.max(q.vA,q.vB+q.a*T)*1.2,
      xlabel:'时间 t (s)',ylabel:isX?'位置 (m)':'速度 (m/s)',title:isX?'位置—时间':'速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    if(isX){
      if(ctx.graphVars.A)H.plot(g,t=>q.d0+q.vA*t,0,T,C.blue,2.2);
      if(ctx.graphVars.B)H.plot(g,t=>q.vB*t+.5*q.a*t*t,0,T,C.orange,2.2);
    }else{
      if(ctx.graphVars.A)H.plot(g,t=>q.vA,0,T,C.blue,2.2);
      if(ctx.graphVars.B)H.plot(g,t=>q.vB+q.a*t,0,T,C.orange,2.2);
    }
    if(q.tEqual&&q.tEqual>0&&q.tEqual<T){const[px]=g.P(q.tEqual,0);
      g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1,[4,4]);
      g.textPx(px+5,g.world.pad.t+12,'速度相等',C.yellow,10)}
    if(q.tMeet&&q.tMeet<T){const[px]=g.P(q.tMeet,0);
      g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.red,1,[4,4])}
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,duration(ctx));
    return `t=${M.fmt(t,2)}s  xₐ=${M.fmt(q.d0+q.vA*t,1)}m  xᵦ=${M.fmt(q.vB*t+.5*q.a*t*t,1)}m`},
  readouts(ctx){const q=solve(ctx),t=ctx.t,vB=q.vB+q.a*t;
    return [
      {label:'时刻 t',value:t,unit:'s',color:C.yellow},
      {label:'前车位置 xₐ',value:q.d0+q.vA*t,unit:'m',color:C.blue},
      {label:'后车位置 xᵦ',value:q.vB*t+.5*q.a*t*t,unit:'m',color:C.orange},
      {label:'两车间距',value:q.d0+q.vA*t-(q.vB*t+.5*q.a*t*t),unit:'m',color:C.green},
      {label:'后车速度 vᵦ',value:vB,unit:'m/s',color:C.orange},
    ]},
  features(ctx){const q=solve(ctx);return [
    {label:'相遇时刻',value:q.tMeet?M.fmt(q.tMeet,2):'不相遇',unit:'s'},
    {label:'速度相等时刻',value:q.tEqual&&q.tEqual>0?M.fmt(q.tEqual,2):'—',unit:'s'},
    {label:'最小间距',value:q.gapMin!==null?M.fmt(q.gapMin,2):'—',unit:'m'},
    {label:'追及条件',value:q.vB+q.a*duration(ctx)>q.vA?'能追上':'需判断',unit:''},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.rect(-3,-1,2.4,2,C.blue,'#e8f0fa');
    g.rect(2,-1,2.4,2,C.orange,'#e0c89a');
    g.arrow(-1.8,0,2,0,C.blue,'vₐ',{labelOffset:13});
    g.arrow(3.2,0,-2,0,C.orange,'vᵦ',{labelOffset:13})},
  formulas:[
    {title:'位置方程',eq:'xₐ = d₀ + vₐt，  xᵦ = vᵦt + ½at²',note:'分别写出两物体的位置随时间变化关系。'},
    {title:'相遇条件',eq:'xₐ = xᵦ（同一时刻位置相同）',note:'令两物体位置相等解出相遇时刻。'},
    {title:'速度相等（间距极值）',eq:'vᵦ = vₐ → 间距最大或最小',note:'追及问题中，速度相等时两物体间距取极值，是临界条件的突破口。'},
    {title:'临界不相撞',eq:'速度相等时恰好追上：Δx = 0',note:'若速度相等时还没追上且间距最小，则之后距离拉大，永远追不上。'},
    {title:'判别式法',eq:'Δ = b²−4ac 判断是否有解',note:'相遇方程无正实数解时，说明追不上。'},
  ],
  lesson:[
    {title:'相遇条件',text:'两物体在同一时刻到达同一位置即相遇。写出两者的位置方程令其相等。',formula:'xₐ = xᵦ',demo:{vA:10,vB:0,a:2,d0:50}},
    {title:'速度相等是关键',text:'追及中速度相等时刻往往对应间距的极值，是判断能否追上、是否相撞的临界点。',formula:'vᵦ = vₐ → 极值',demo:{vA:12,vB:0,a:1.44,d0:50}},
    {title:'临界条件',text:'恰好不相撞的临界：速度相等时恰好追上。若此时还有间距，则永远追不上。',formula:'速度相等时 Δx = 0',demo:{vA:15,vB:0,a:1,d0:50}},
    {title:'图像法',text:'x-t 图的交点即相遇时刻，v-t 图的面积差即相对位移，图像法直观清晰。',formula:'v-t 面积差 = 相对位移'},
  ],
};
})();
