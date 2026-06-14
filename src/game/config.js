export const GAME_CONFIG = {
  canvasWidth: 900,
  canvasHeight: 600,
  initialHealth: 20,
  initialAntibodies: 100,
  cellSize: 40
}

export const VIRUS_TYPES = {
  common: {
    name: '普通病毒',
    health: 50,
    speed: 1.2,
    reward: 10,
    color: '#e74c3c',
    size: 12,
    damage: 1,
    canMutate: false,
    educationKey: 'commonVirus'
  },
  fast: {
    name: '快速病毒',
    health: 30,
    speed: 2.5,
    reward: 15,
    color: '#f39c12',
    size: 10,
    damage: 1,
    canMutate: false,
    educationKey: 'fastVirus'
  },
  tank: {
    name: '坦克病毒',
    health: 200,
    speed: 0.6,
    reward: 30,
    color: '#8e44ad',
    size: 18,
    damage: 2,
    canMutate: false,
    educationKey: 'tankVirus'
  },
  boss: {
    name: 'BOSS病毒',
    health: 500,
    speed: 0.4,
    reward: 100,
    color: '#c0392b',
    size: 25,
    damage: 3,
    canMutate: false,
    educationKey: 'bossVirus'
  },
  flu: {
    name: '流感病毒',
    health: 40,
    speed: 3.0,
    reward: 18,
    color: '#e67e22',
    size: 11,
    damage: 1,
    canMutate: false,
    educationKey: 'fluVirus'
  },
  hiv: {
    name: 'HIV病毒',
    health: 80,
    speed: 1.0,
    reward: 40,
    color: '#9b59b6',
    size: 14,
    damage: 2,
    canMutate: true,
    mutationInterval: 5000,
    educationKey: 'hivVirus'
  },
  ebola: {
    name: '埃博拉病毒',
    health: 300,
    speed: 0.8,
    reward: 50,
    color: '#c0392b',
    size: 20,
    damage: 4,
    canMutate: false,
    educationKey: 'ebolaVirus'
  }
}

export const TOWER_TYPES = {
  macrophage: {
    name: '巨噬细胞',
    damage: 20,
    range: 80,
    fireRate: 1200,
    cost: 50,
    color: '#3498db',
    bulletColor: '#5dade2',
    bulletSpeed: 5,
    attackType: 'devour',
    description: '吞噬附近病毒，近战高伤害',
    educationKey: 'macrophage',
    unlockWave: 0,
    upgradeable: true
  },
  tcell: {
    name: 'T细胞',
    damage: 30,
    range: 100,
    fireRate: 800,
    cost: 80,
    color: '#2ecc71',
    bulletColor: '#58d68d',
    bulletSpeed: 7,
    attackType: 'rapid',
    description: '快速攻击型，精准打击病毒',
    educationKey: 'tcell',
    unlockWave: 1,
    upgradeable: true
  },
  bcell: {
    name: 'B细胞',
    damage: 12,
    range: 120,
    fireRate: 1500,
    cost: 100,
    color: '#f1c40f',
    bulletColor: '#f7dc6f',
    bulletSpeed: 6,
    attackType: 'aoe',
    aoeRadius: 50,
    description: '发射抗体群，范围伤害',
    educationKey: 'bcell',
    unlockWave: 2,
    upgradeable: true
  },
  nkcell: {
    name: 'NK细胞',
    damage: 60,
    range: 90,
    fireRate: 1500,
    cost: 150,
    color: '#e91e63',
    bulletColor: '#f06292',
    bulletSpeed: 7,
    attackType: 'critical',
    description: '精英杀手，暴击几率高',
    educationKey: 'nkcell',
    unlockWave: 3,
    upgradeable: true
  },
  memorycell: {
    name: '记忆细胞',
    damage: 0,
    range: 60,
    fireRate: 3000,
    cost: 120,
    color: '#00bcd4',
    bulletColor: '#4dd0e1',
    bulletSpeed: 0,
    attackType: 'buff',
    buffRange: 100,
    buffMultiplier: 1.5,
    description: '强化周围免疫细胞攻速和伤害',
    educationKey: 'memorycell',
    unlockWave: 4,
    upgradeable: true
  }
}

export const UPGRADE_TREE = {
  damage: {
    name: '攻击强化',
    icon: '⚔️',
    maxLevel: 5,
    costPerLevel: [30, 50, 80, 120, 180],
    effectPerLevel: [0.1, 0.2, 0.35, 0.5, 0.7],
    description: '提升所有免疫细胞伤害',
    affects: 'all'
  },
  range: {
    name: '射程扩展',
    icon: '🎯',
    maxLevel: 5,
    costPerLevel: [30, 50, 80, 120, 180],
    effectPerLevel: [0.1, 0.2, 0.3, 0.4, 0.5],
    description: '提升所有免疫细胞攻击范围',
    affects: 'all'
  },
  speed: {
    name: '攻速提升',
    icon: '⚡',
    maxLevel: 5,
    costPerLevel: [40, 60, 100, 150, 220],
    effectPerLevel: [0.1, 0.2, 0.3, 0.4, 0.5],
    description: '提升所有免疫细胞攻击速度',
    affects: 'all'
  },
  devourPower: {
    name: '吞噬强化',
    icon: '🫁',
    maxLevel: 3,
    costPerLevel: [50, 100, 180],
    effectPerLevel: [0.3, 0.6, 1.0],
    description: '巨噬细胞吞噬伤害大幅提升',
    affects: 'macrophage'
  },
  rapidFire: {
    name: '极速射击',
    icon: '🔫',
    maxLevel: 3,
    costPerLevel: [60, 110, 200],
    effectPerLevel: [0.2, 0.4, 0.6],
    description: 'T细胞攻击速度大幅提升',
    affects: 'tcell'
  },
  aoeExpand: {
    name: '抗体扩散',
    icon: '💧',
    maxLevel: 3,
    costPerLevel: [50, 100, 180],
    effectPerLevel: [0.2, 0.4, 0.7],
    description: 'B细胞抗体范围伤害范围扩大',
    affects: 'bcell'
  },
  critBoost: {
    name: '致命一击',
    icon: '💀',
    maxLevel: 3,
    costPerLevel: [70, 130, 250],
    effectPerLevel: [0.15, 0.3, 0.5],
    description: 'NK细胞暴击率和暴击伤害提升',
    affects: 'nkcell'
  },
  buffEnhance: {
    name: '记忆强化',
    icon: '🧠',
    maxLevel: 3,
    costPerLevel: [60, 120, 200],
    effectPerLevel: [0.2, 0.4, 0.7],
    description: '记忆细胞增益效果增强',
    affects: 'memorycell'
  }
}

export const SCENES = {
  lung: {
    name: '肺部',
    icon: '🫁',
    description: '呼吸道防线，病毒从鼻腔入侵',
    bgColor1: '#1a3a4a',
    bgColor2: '#0d2230',
    pathColor: 'rgba(231, 76, 60, 0.3)',
    pathInnerColor: 'rgba(231, 76, 60, 0.5)',
    cellColor: 'rgba(52, 152, 219, 0.1)',
    gridColor: 'rgba(255, 255, 255, 0.05)',
    endpointIcon: '🫁',
    startpointIcon: '👃',
    pathPoints: [
      { x: 0, y: 300 },
      { x: 150, y: 300 },
      { x: 150, y: 150 },
      { x: 350, y: 150 },
      { x: 350, y: 450 },
      { x: 550, y: 450 },
      { x: 550, y: 200 },
      { x: 750, y: 200 },
      { x: 750, y: 400 },
      { x: 900, y: 400 }
    ],
    waves: [
      { viruses: [{ type: 'common', count: 5, interval: 1500 }] },
      { viruses: [{ type: 'common', count: 8, interval: 1200 }, { type: 'fast', count: 3, interval: 1000 }] },
      { viruses: [{ type: 'common', count: 10, interval: 1000 }, { type: 'fast', count: 5, interval: 800 }] },
      { viruses: [{ type: 'flu', count: 8, interval: 700 }, { type: 'tank', count: 3, interval: 3000 }] },
      { viruses: [{ type: 'flu', count: 12, interval: 500 }, { type: 'hiv', count: 2, interval: 4000 }] },
      { viruses: [{ type: 'hiv', count: 5, interval: 2500 }, { type: 'tank', count: 5, interval: 2000 }] },
      { viruses: [{ type: 'ebola', count: 2, interval: 5000 }, { type: 'hiv', count: 5, interval: 2000 }, { type: 'flu', count: 10, interval: 400 }] }
    ]
  },
  intestine: {
    name: '肠道',
    icon: '🦠',
    description: '消化系统防线，病菌随食物入侵',
    bgColor1: '#2d1f0e',
    bgColor2: '#1a1208',
    pathColor: 'rgba(211, 84, 0, 0.3)',
    pathInnerColor: 'rgba(211, 84, 0, 0.5)',
    cellColor: 'rgba(230, 126, 34, 0.1)',
    gridColor: 'rgba(255, 255, 255, 0.04)',
    endpointIcon: '🫀',
    startpointIcon: '🍽',
    pathPoints: [
      { x: 0, y: 100 },
      { x: 200, y: 100 },
      { x: 200, y: 300 },
      { x: 400, y: 300 },
      { x: 400, y: 100 },
      { x: 600, y: 100 },
      { x: 600, y: 500 },
      { x: 800, y: 500 },
      { x: 800, y: 300 },
      { x: 900, y: 300 }
    ],
    waves: [
      { viruses: [{ type: 'common', count: 8, interval: 1200 }] },
      { viruses: [{ type: 'common', count: 10, interval: 1000 }, { type: 'fast', count: 5, interval: 800 }] },
      { viruses: [{ type: 'fast', count: 10, interval: 600 }, { type: 'tank', count: 2, interval: 3000 }] },
      { viruses: [{ type: 'hiv', count: 3, interval: 3000 }, { type: 'common', count: 12, interval: 800 }] },
      { viruses: [{ type: 'ebola', count: 2, interval: 5000 }, { type: 'fast', count: 12, interval: 500 }] },
      { viruses: [{ type: 'hiv', count: 5, interval: 2000 }, { type: 'ebola', count: 2, interval: 4000 }] },
      { viruses: [{ type: 'ebola', count: 3, interval: 3500 }, { type: 'hiv', count: 8, interval: 1500 }, { type: 'fast', count: 15, interval: 400 }] }
    ]
  },
  blood: {
    name: '血液',
    icon: '🩸',
    description: '血液循环防线，病毒随血流扩散',
    bgColor1: '#3a0e0e',
    bgColor2: '#220808',
    pathColor: 'rgba(192, 57, 43, 0.35)',
    pathInnerColor: 'rgba(192, 57, 43, 0.55)',
    cellColor: 'rgba(231, 76, 60, 0.12)',
    gridColor: 'rgba(255, 255, 255, 0.04)',
    endpointIcon: '❤️',
    startpointIcon: '🩸',
    pathPoints: [
      { x: 0, y: 300 },
      { x: 100, y: 200 },
      { x: 250, y: 150 },
      { x: 400, y: 200 },
      { x: 450, y: 350 },
      { x: 350, y: 450 },
      { x: 500, y: 500 },
      { x: 650, y: 350 },
      { x: 750, y: 200 },
      { x: 900, y: 300 }
    ],
    waves: [
      { viruses: [{ type: 'common', count: 6, interval: 1300 }] },
      { viruses: [{ type: 'fast', count: 8, interval: 800 }, { type: 'common', count: 6, interval: 1000 }] },
      { viruses: [{ type: 'hiv', count: 3, interval: 3000 }, { type: 'fast', count: 8, interval: 600 }] },
      { viruses: [{ type: 'tank', count: 5, interval: 2000 }, { type: 'hiv', count: 3, interval: 2500 }] },
      { viruses: [{ type: 'ebola', count: 2, interval: 4500 }, { type: 'hiv', count: 5, interval: 2000 }] },
      { viruses: [{ type: 'ebola', count: 3, interval: 3500 }, { type: 'tank', count: 5, interval: 1800 }] },
      { viruses: [{ type: 'ebola', count: 4, interval: 3000 }, { type: 'hiv', count: 8, interval: 1500 }, { type: 'fast', count: 12, interval: 400 }] }
    ]
  },
  brain: {
    name: '大脑',
    icon: '🧠',
    description: '中枢神经防线，终极防御战场',
    bgColor1: '#1a1a3e',
    bgColor2: '#0d0d22',
    pathColor: 'rgba(155, 89, 182, 0.3)',
    pathInnerColor: 'rgba(155, 89, 182, 0.5)',
    cellColor: 'rgba(155, 89, 182, 0.1)',
    gridColor: 'rgba(255, 255, 255, 0.05)',
    endpointIcon: '🧠',
    startpointIcon: '⚠️',
    pathPoints: [
      { x: 0, y: 300 },
      { x: 120, y: 200 },
      { x: 250, y: 350 },
      { x: 350, y: 150 },
      { x: 500, y: 300 },
      { x: 550, y: 450 },
      { x: 650, y: 150 },
      { x: 780, y: 350 },
      { x: 850, y: 250 },
      { x: 900, y: 300 }
    ],
    waves: [
      { viruses: [{ type: 'hiv', count: 3, interval: 3000 }, { type: 'fast', count: 6, interval: 800 }] },
      { viruses: [{ type: 'hiv', count: 5, interval: 2000 }, { type: 'ebola', count: 1, interval: 5000 }] },
      { viruses: [{ type: 'ebola', count: 2, interval: 4000 }, { type: 'hiv', count: 6, interval: 1500 }] },
      { viruses: [{ type: 'ebola', count: 3, interval: 3000 }, { type: 'tank', count: 5, interval: 2000 }] },
      { viruses: [{ type: 'ebola', count: 4, interval: 2500 }, { type: 'hiv', count: 8, interval: 1200 }] },
      { viruses: [{ type: 'ebola', count: 5, interval: 2000 }, { type: 'hiv', count: 10, interval: 1000 }] },
      { viruses: [{ type: 'ebola', count: 6, interval: 1800 }, { type: 'hiv', count: 12, interval: 800 }, { type: 'fast', count: 15, interval: 300 }] }
    ]
  }
}

export const EDUCATION_DATA = {
  macrophage: {
    title: '巨噬细胞 (Macrophage)',
    content: '巨噬细胞是免疫系统中的"清道夫"。它们能够吞噬和消化病原体、凋亡细胞及其他外来物质。巨噬细胞属于先天免疫系统，是最早响应感染的细胞之一。它们通过吞噬作用（phagocytosis）直接消灭入侵者，同时还能释放细胞因子来激活其他免疫细胞。',
    funFact: '一个巨噬细胞每小时可以吞噬约100个细菌！'
  },
  tcell: {
    title: 'T细胞 (T Cell)',
    content: 'T细胞是适应性免疫系统的核心。它们在胸腺（Thymus）中发育成熟，因此得名"T"细胞。细胞毒性T细胞（CD8+）能直接杀死被病毒感染的细胞；辅助T细胞（CD4+）则协调免疫反应，激活B细胞和巨噬细胞。T细胞具有高度特异性，能识别特定的抗原。',
    funFact: '人体内约有1万亿个T细胞在巡逻，比地球人口多100倍！'
  },
  bcell: {
    title: 'B细胞 (B Cell)',
    content: 'B细胞是体液免疫的主力军。它们在骨髓（Bone marrow）中成熟，因此得名"B"细胞。B细胞能产生抗体（antibody），这些Y型蛋白能特异性结合病原体，中和毒素并标记病原体以便其他免疫细胞清除。一个B细胞每秒可产生约2000个抗体分子！',
    funFact: 'B细胞产生的抗体种类超过10亿种，几乎能识别任何入侵者！'
  },
  nkcell: {
    title: 'NK细胞 (Natural Killer Cell)',
    content: 'NK细胞是先天免疫系统的精英杀手。它们不需要预先接触病原体就能识别并杀死异常细胞，包括病毒感染细胞和肿瘤细胞。NK细胞通过释放穿孔素和颗粒酶来诱导目标细胞凋亡。它们还能分泌干扰素γ来激活其他免疫细胞。',
    funFact: 'NK细胞能在6分钟内杀死一个肿瘤细胞，是真正的"极速杀手"！'
  },
  memorycell: {
    title: '记忆细胞 (Memory Cell)',
    content: '记忆B细胞和记忆T细胞是免疫系统"记住"入侵者的关键。在首次感染后，部分B细胞和T细胞会转化为记忆细胞，长期存活。当相同的病原体再次入侵时，记忆细胞能迅速激活，产生比首次免疫更快更强的反应。这就是疫苗发挥作用的基本原理。',
    funFact: '记忆细胞可以存活数十年，这就是为什么你一生只需接种一次某些疫苗！'
  },
  commonVirus: {
    title: '普通病毒',
    content: '病毒是最简单的微生物之一，由遗传物质（DNA或RNA）和蛋白质外壳组成。病毒不能独立生存，必须寄生在宿主细胞内才能复制。常见的感冒病毒属于鼻病毒属，有超过200种血清型，这就是为什么感冒如此常见。',
    funFact: '地球上病毒的数量比所有其他生物体加起来还多，估计有10³¹个！'
  },
  fluVirus: {
    title: '流感病毒 (Influenza Virus)',
    content: '流感病毒属于正黏病毒科，分为甲(A)、乙(B)、丙(C)三型。甲型流感病毒最易变异，常引起大流行。流感病毒表面有两种重要蛋白：血凝素(HA)帮助病毒进入细胞，神经氨酸酶(NA)帮助新病毒从细胞释放。流感病毒通过抗原漂移(antigenic drift)不断变异，逃避免疫系统。',
    funFact: '1918年西班牙流感大流行感染了全球5亿人，比一战死亡人数还多！'
  },
  hivVirus: {
    title: 'HIV病毒 (Human Immunodeficiency Virus)',
    content: 'HIV是一种逆转录病毒，专门攻击人体免疫系统中的CD4+ T细胞。HIV将自身的RNA逆转录为DNA并整合到宿主基因组中，形成潜伏感染。HIV的高突变率使其能不断逃避免疫系统，这也是开发疫苗如此困难的原因。如果不治疗，HIV会发展为艾滋病(AIDS)。',
    funFact: 'HIV每天可产生约100亿个新病毒颗粒，突变率比DNA病毒高1000倍！'
  },
  ebolaVirus: {
    title: '埃博拉病毒 (Ebola Virus)',
    content: '埃博拉病毒属于丝状病毒科，致死率高达50-90%。它通过直接接触感染者的体液传播。埃博拉病毒能抑制免疫系统的早期响应，同时引起严重的炎症反应和血管损伤，导致内出血和多器官衰竭。GP蛋白是埃博拉病毒的关键毒力因子。',
    funFact: '埃博拉病毒以刚果民主共和国的埃博拉河命名，1976年首次在该地区发现。'
  },
  immuneSystem: {
    title: '免疫系统概述',
    content: '免疫系统是人体最复杂的防御系统，分为先天免疫和适应性免疫两大部分。先天免疫是第一道防线，包括皮肤黏膜屏障、吞噬细胞、NK细胞等，反应迅速但无特异性。适应性免疫包括T细胞和B细胞，反应较慢但具有高度特异性和记忆性。两系统协同工作，共同保护机体免受病原体侵害。',
    funFact: '如果把免疫系统的细胞排成一行，它们的长度可以绕地球两圈！'
  }
}

export const DAILY_CHALLENGES = [
  {
    name: '流感爆发',
    description: '大量流感病毒同时入侵，速度极快！',
    scene: 'lung',
    modifier: { speedMultiplier: 1.3, healthMultiplier: 0.8 },
    waves: [
      { viruses: [{ type: 'flu', count: 20, interval: 400 }] },
      { viruses: [{ type: 'flu', count: 30, interval: 300 }] },
      { viruses: [{ type: 'flu', count: 40, interval: 200 }] }
    ]
  },
  {
    name: 'HIV潜伏',
    description: 'HIV病毒不断变异，防不胜防！',
    scene: 'blood',
    modifier: { speedMultiplier: 1.0, healthMultiplier: 1.5 },
    waves: [
      { viruses: [{ type: 'hiv', count: 5, interval: 3000 }] },
      { viruses: [{ type: 'hiv', count: 8, interval: 2000 }] },
      { viruses: [{ type: 'hiv', count: 12, interval: 1500 }] }
    ]
  },
  {
    name: '埃博拉危机',
    description: '致命的埃博拉病毒来袭，生命值告急！',
    scene: 'brain',
    modifier: { speedMultiplier: 1.2, healthMultiplier: 1.3 },
    waves: [
      { viruses: [{ type: 'ebola', count: 3, interval: 4000 }] },
      { viruses: [{ type: 'ebola', count: 5, interval: 3000 }] },
      { viruses: [{ type: 'ebola', count: 8, interval: 2000 }] }
    ]
  },
  {
    name: '混合感染',
    description: '多种病毒同时入侵，全面战争！',
    scene: 'intestine',
    modifier: { speedMultiplier: 1.1, healthMultiplier: 1.1 },
    waves: [
      { viruses: [{ type: 'flu', count: 8, interval: 600 }, { type: 'hiv', count: 2, interval: 4000 }] },
      { viruses: [{ type: 'ebola', count: 2, interval: 5000 }, { type: 'fast', count: 15, interval: 400 }] },
      { viruses: [{ type: 'ebola', count: 3, interval: 3500 }, { type: 'hiv', count: 6, interval: 1500 }, { type: 'flu', count: 20, interval: 300 }] }
    ]
  }
]

export const PATH_POINTS = [
  { x: 0, y: 300 },
  { x: 150, y: 300 },
  { x: 150, y: 150 },
  { x: 350, y: 150 },
  { x: 350, y: 450 },
  { x: 550, y: 450 },
  { x: 550, y: 200 },
  { x: 750, y: 200 },
  { x: 750, y: 400 },
  { x: 900, y: 400 }
]

export const WAVES = SCENES.lung.waves
