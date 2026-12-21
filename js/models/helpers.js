/* ============================================================
   模型共享工具：通用绘图（坐标轴、图线、运动矢量、标注）
   ============================================================ */
(function(){
'use strict';
const M=window.PM;
window.H = {

  /* 通用图像坐标系：设置 world 并画带刻度的网格 */
  graphFrame(g,opt){
    const {xmin,xmax,ymin,ymax}=opt;
    g.setWorld(xmin,xmax,ymin,ymax,{l:52,r:22,t:16,b:30});
    const c=g.ctx,{pad}=g.world;
    // 网格线
    const nx=opt.nx||5,ny=opt.ny||4;
    for(let i=0;i<=nx;i++){
      const x=xmin+(xmax-xmin)*i/nx,[px]=g.P(x,0);
      g.linePx(px,pad.t,px,g.h-pad.b,'#e9eff4',1);
      if(opt.xLabels!==false){
        const v=M.fmt(x,opt.xDigits||0);
        g.textPx(px,g.h-pad.b+14,v,'#7c8fa1',10,'center');
      }
    }
    for(let j=0;j<=ny;j++){
      const y=ymin+(ymax-ymin)*j/ny,[,py]=g.P(0,y);
      g.linePx(pad.l,py,g.w-pad.r,py,'#e9eff4',1);
      if(opt.yLabels!==false){
        const v=M.fmt(y,opt.yDigits||0);
        g.textPx(pad.l-7,py,v,'#7c8fa1',10,'right');
      }
    }
    // 坐标轴
    g.linePx(pad.l,g.h-pad.b,g.w-pad.r,g.h-pad.b,'#b8c8d6',1.4);
    g.linePx(pad.l,pad.t,pad.l,g.h-pad.b,'#b8c8d6',1.4);
    if(opt.xlabel)g.textPx(g.w-pad.r+2,g.h-pad.b+13,opt.xlabel,'#6c7e91',11,'right');
    if(opt.title)g.textPx(pad.l+8,pad.t+12,opt.title,'#6c7e91',11,'left');
  },

  /* 画函数曲线（世界坐标 x 范围） */
  plot(g,fn,xmin,xmax,color,width=2,dash,n=100){
    const pts=[];for(let i=0;i<=n;i++){const x=xmin+(xmax-xmin)*i/n;pts.push([x,fn(x)])}
    g.curve(pts,color,width,dash);return pts;
  },

  /* 在时间轴上画当前时刻游标 */
  cursor(g,t,xmin,xmax,color='#b89324'){
    const[,y0]=g.P(0,g.world.ymin),[,y1]=g.P(0,g.world.ymax);
    const[px]=g.P(t,0);
    g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,color,1,[4,4]);
    g.dotPx(px,g.h-g.world.pad.b,3,color);
  },

  /* 通用运动矢量绘制：从点画速度/加速度矢量并标注 */
  motionVector(g,x,y,vx,vy,color,label,scale=1,opt={}){
    const ex=x+vx*scale,ey=y+vy*scale;
    g.arrow(x,y,ex,ey,color,label,opt);
    return [ex,ey];
  },

  /* 分量分解虚线 */
  components(g,x,y,vx,vy,scale=1,color='#8fa0b0'){
    g.decompose(x,y,vx*scale,vy*scale,color);
  },

  /* 标注角度圆弧（世界坐标） */
  angleArc(g,cx,cy,r,a1,a2,color,label){
    g.arc(cx,cy,r,a1,a2,color,1.5);
    const am=(a1+a2)/2;
    const lx=cx+r*1.5*Math.cos(am),ly=cy+r*1.5*Math.sin(am);
    if(label)g.text(lx,ly,label,color,12,'center');
  },

  /* 地面斜线阴影 */
  ground(g,y,x1,x2,color='#c2ced9'){
    g.line(x1,y,x2,y,color,2);
    for(let x=x1;x<x2;x+=0.4)g.line(x,y,x+0.3,y-0.35,'#d6e1e9',1);
  },

  /*  checkbox 状态快捷读取 */
  on:(ctx,key)=>!!ctx.v[key],

  /* 保存轨迹点序列 */
  makeTrail(gen,n=100){const a=[];for(let i=0;i<=n;i++)a.push(gen(i/n));return a},

  /* 在画布上叠加已保存轨迹 */
  savedTrails(ctx,g){
    (ctx.savedTrails||[]).forEach(t=>g.trail(t.pts,t.color,2));
  },

  /* 通用"信息角标"绘制 —— 已停用：右侧实时读数面板已覆盖这些信息，
     画布保持纯净不遮挡演示。保留接口以兼容各模型调用。 */
  badge(g,px,py,lines){ return this; },
};
})();
