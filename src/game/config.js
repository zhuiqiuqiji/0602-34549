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
    size: 12
  },
  fast: {
    name: '快速病毒',
    health: 30,
    speed: 2.5,
    reward: 15,
    color: '#f39c12',
    size: 10
  },
  tank: {
    name: '坦克病毒',
    health: 200,
    speed: 0.6,
    reward: 30,
    color: '#8e44ad',
    size: 18
  },
  boss: {
    name: 'BOSS病毒',
    health: 500,
    speed: 0.4,
    reward: 100,
    color: '#c0392b',
    size: 25
  }
}

export const TOWER_TYPES = {
  macrophage: {
    name: '巨噬细胞',
    damage: 15,
    range: 100,
    fireRate: 1000,
    cost: 50,
    color: '#3498db',
    bulletColor: '#5dade2',
    bulletSpeed: 5,
    description: '基础防御单位，攻速适中'
  },
  tcell: {
    name: 'T细胞',
    damage: 40,
    range: 80,
    fireRate: 2000,
    cost: 100,
    color: '#2ecc71',
    bulletColor: '#58d68d',
    bulletSpeed: 6,
    description: '高伤害单位，攻速较慢'
  },
  bcell: {
    name: 'B细胞',
    damage: 8,
    range: 120,
    fireRate: 500,
    cost: 80,
    color: '#f1c40f',
    bulletColor: '#f7dc6f',
    bulletSpeed: 8,
    description: '远程快速攻击，适合群体敌人'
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
    description: '精英单位，对坦克病毒有特效'
  }
}

export const WAVES = [
  {
    viruses: [
      { type: 'common', count: 5, interval: 1500 }
    ]
  },
  {
    viruses: [
      { type: 'common', count: 8, interval: 1200 },
      { type: 'fast', count: 3, interval: 1000 }
    ]
  },
  {
    viruses: [
      { type: 'common', count: 10, interval: 1000 },
      { type: 'fast', count: 5, interval: 800 }
    ]
  },
  {
    viruses: [
      { type: 'tank', count: 3, interval: 3000 },
      { type: 'common', count: 8, interval: 1200 }
    ]
  },
  {
    viruses: [
      { type: 'fast', count: 10, interval: 600 },
      { type: 'tank', count: 5, interval: 2500 }
    ]
  },
  {
    viruses: [
      { type: 'common', count: 15, interval: 800 },
      { type: 'fast', count: 8, interval: 700 },
      { type: 'tank', count: 3, interval: 2000 }
    ]
  },
  {
    viruses: [
      { type: 'boss', count: 1, interval: 5000 },
      { type: 'tank', count: 5, interval: 2000 },
      { type: 'fast', count: 10, interval: 500 }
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
