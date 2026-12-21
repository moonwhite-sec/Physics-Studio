/* ============================================================
   模型注册表：按人教版教材大纲组织（必修一 / 必修二）
   ready=true 表示已实现交互演示；false 表示规划中
   ============================================================ */
window.CHAPTERS = [
  { book:'必修 第一册', key:'p1', accent:'blue', chapters:[
    { id:'p1c1', no:'01', name:'运动的描述', en:'DESCRIBING MOTION' },
    { id:'p1c2', no:'02', name:'匀变速直线运动的研究', en:'UNIFORM ACCELERATION' },
    { id:'p1c3', no:'03', name:'相互作用——力', en:'FORCES & EQUILIBRIUM' },
    { id:'p1c4', no:'04', name:'运动和力的关系', en:'NEWTON’S LAWS' },
  ]},
  { book:'必修 第二册', key:'p2', accent:'green', chapters:[
    { id:'p2c5', no:'05', name:'抛体运动', en:'PROJECTILE MOTION' },
    { id:'p2c6', no:'06', name:'圆周运动', en:'CIRCULAR MOTION' },
    { id:'p2c7', no:'07', name:'万有引力与宇宙航行', en:'GRAVITATION' },
    { id:'p2c8', no:'08', name:'机械能守恒定律', en:'WORK & ENERGY' },
  ]},
];

window.MODEL_META = [
  /* ---------- 必修一 ---------- */
  { id:'uniform-acceleration', title:'匀变速直线运动', icon:'📐', chapter:'p1c2', book:'p1', section:'§2.4-2.5',
    desc:'速度—时间、位移—时间关系，多情形叠加对比与 v-t / x-t 图像联动', tags:['直线运动','v-t图像','多情形'], ready:true },
  { id:'free-fall', title:'自由落体与竖直上抛', icon:'🪂', chapter:'p1c2', book:'p1', section:'§2.5',
    desc:'自由落体与竖直上抛运动对比，重力加速度可调，含速度分解与图像', tags:['落体','上抛','对比'], ready:true },
  { id:'chase-meet', title:'追及与相遇', icon:'🏃', chapter:'p1c2', book:'p1', section:'§2.5',
    desc:'追及相遇的临界条件，速度相等时刻与间距极值的动态演示', tags:['追及','临界','图像'], ready:true },
  { id:'force-composition', title:'力的合成与分解', icon:'⚖️', chapter:'p1c3', book:'p1', section:'§3.4-3.5',
    desc:'平行四边形定则与正交分解，实时矢量箭头分解标注', tags:['矢量','平行四边形','正交分解'], ready:true },
  { id:'dynamic-equilibrium', title:'力的动态平衡', icon:'🪢', chapter:'p1c3', book:'p1', section:'§3.5',
    desc:'活结/死结等典型平衡模型；合成法与分解法两种分析思路，拖动关键力观察三力此消彼长', tags:['三力平衡','合成法','分解法'], ready:true },
  { id:'newton-second', title:'牛顿第二定律', icon:'🛒', chapter:'p1c4', book:'p1', section:'§4.2',
    desc:'斜面与水平面上的牛二演示，力—加速度—运动的实时因果链', tags:['牛二','斜面','受力分析'], ready:true },
  { id:'block-model', title:'板块与连接体', icon:'🧱', chapter:'p1c4', book:'p1', section:'§4.3',
    desc:'板块相对运动与临界外力，整体法与隔离法的受力对照', tags:['板块','连接体','临界'], ready:true },
  { id:'overweight', title:'超重与失重', icon:'🛗', chapter:'p1c4', book:'p1', section:'§4.4',
    desc:'电梯升降中的视重变化，加速度方向与超失重状态的对应', tags:['超重','失重','电梯'], ready:true },

  /* ---------- 必修二 ---------- */
  { id:'curve-condition', title:'曲线运动的条件', icon:'🌀', chapter:'p2c5', book:'p2', section:'§5.1',
    desc:'拖动速度与合力箭头，实时改变轨迹；正交分解展示分力如何改变速度', tags:['曲线','矢量','分解'], ready:true },
  { id:'boat-crossing', title:'小船渡河', icon:'🛶', chapter:'p2c5', book:'p2', section:'§5.2',
    desc:'分运动独立性与矢量合成：最短时间、最短位移、双船对比等细分情形', tags:['渡河','矢量合成','情形对比'], ready:true },
  { id:'horizontal-projectile', title:'平抛运动', icon:'🏃', chapter:'p2c5', book:'p2', section:'§5.3',
    desc:'水平匀速 + 竖直自由落体的合成，频闪轨迹、速度分解与 v-t 图像', tags:['平抛','频闪','v-t图像'], ready:true },
  { id:'oblique-projectile', title:'斜抛运动', icon:'🏹', chapter:'p2c5', book:'p2', section:'§5.4',
    desc:'多角度轨迹叠加对比，射程/射高与速度分解的可调演示', tags:['斜抛','多角度','射程'], ready:true },
  { id:'circular-motion', title:'圆周运动与向心力', icon:'🎡', chapter:'p2c6', book:'p2', section:'§6.2-6.3',
    desc:'线速度、角速度、向心加速度关系；圆锥摆与竖直圆周临界', tags:['圆周','向心力','临界'], ready:true },
  { id:'gravitation', title:'万有引力与宇宙速度', icon:'🌕', chapter:'p2c7', book:'p2', section:'§7.2-7.4',
    desc:'牛顿大炮与三大宇宙速度，发射速度决定轨道形状', tags:['万有引力','宇宙速度','轨道'], ready:true },
  { id:'orbit-transfer', title:'卫星变轨（霍曼转移）', icon:'🛰️', chapter:'p2c7', book:'p2', section:'§7.4',
    desc:'三阶段开普勒驱动：低圆轨道→椭圆转移→高圆轨道，两次点火与近快远慢', tags:['卫星','变轨','开普勒'], ready:true },
  { id:'satellite-chase', title:'卫星的追及与对接', icon:'🛸', chapter:'p2c7', book:'p2', section:'§7.4',
    desc:'卫星相遇条件与两种对接方案：前星升轨等待、后星降轨追赶', tags:['卫星','追及','对接'], ready:true },
  { id:'binary-star', title:'双星系统', icon:'🌌', chapter:'p2c7', book:'p2', section:'§7',
    desc:'两星绕共同质心同角速度转动，验证 m₁r₁=m₂r₂ 与质量—半径关系', tags:['双星','质心','角速度'], ready:true },
  { id:'cosmic-velocity', title:'宇宙速度（牛顿大炮）', icon:'🚀', chapter:'p2c7', book:'p2', section:'§7.4',
    desc:'发射速度决定轨道形状：弹道、圆、椭圆、逃逸，三大宇宙速度数值模拟', tags:['宇宙速度','逃逸','轨道'], ready:true },
  { id:'mechanical-energy', title:'机械能守恒定律', icon:'⚡', chapter:'p2c8', book:'p2', section:'§8.4',
    desc:'动能与势能相互转化，含摩擦时功能关系的实时能量条', tags:['机械能','能量转化','功能关系'], ready:true },
];

/* 索引 */
window.MODEL_MAP = {};
window.MODEL_META.forEach(m => window.MODEL_MAP[m.id] = m);
