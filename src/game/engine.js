import { GAME_CONFIG, SCENES, TOWER_TYPES, UPGRADE_TREE, DAILY_CHALLENGES, VIRUS_TYPES } from './config.js'
import { Virus, Tower } from './entities.js'

export class GameEngine {
  constructor() {
    this.currentScene = 'lung'
    this.gameMode = 'story'
    this.reset()
  }

  reset() {
    this.viruses = []
    this.towers = []
    this.bullets = []
    this.effects = []
    this.health = GAME_CONFIG.initialHealth
    this.antibodies = GAME_CONFIG.initialAntibodies
    this.currentWave = 0
    this.waveInProgress = false
    this.gameOver = false
    this.gameWon = false
    this.isPaused = false
    this.score = 0
    this.virusesKilled = 0
    
    this.spawnQueue = []
    this.lastSpawnTime = 0
    this.lastUpdateTime = 0
    
    this.upgradeLevels = {}
    for (const key of Object.keys(UPGRADE_TREE)) {
      this.upgradeLevels[key] = 0
    }
    
    this.modifier = null
    this.dailyChallenge = null
    this.endlessModifier = null
    
    const scene = SCENES[this.currentScene]
    this.pathPoints = scene ? scene.pathPoints : [{ x: 0, y: 300 }, { x: 900, y: 300 }]
    this.waves = scene ? scene.waves : []
    this.totalWaves = this.gameMode === 'endless' ? 999 : this.waves.length
    
    this.listeners = {}
  }

  setScene(sceneKey) {
    this.currentScene = sceneKey
    const scene = SCENES[sceneKey]
    if (scene) {
      this.pathPoints = scene.pathPoints
      this.waves = scene.waves
    }
  }

  setGameMode(mode) {
    this.gameMode = mode
    if (mode === 'endless') {
      this.totalWaves = 999
    } else {
      this.totalWaves = this.waves.length
    }
  }

  setDailyChallenge(challengeIndex) {
    const challenge = DAILY_CHALLENGES[challengeIndex]
    if (!challenge) return
    this.dailyChallenge = challenge
    this.currentScene = challenge.scene
    this.modifier = challenge.modifier
    const scene = SCENES[challenge.scene]
    this.pathPoints = scene.pathPoints
    this.waves = challenge.waves
    this.totalWaves = challenge.waves.length
    this.gameMode = 'daily'
  }

  getAvailableTowers() {
    const available = {}
    for (const [key, config] of Object.entries(TOWER_TYPES)) {
      if (this.gameMode === 'endless' || this.gameMode === 'daily' || this.currentWave >= config.unlockWave) {
        available[key] = config
      }
    }
    return available
  }

  canUpgrade(upgradeKey) {
    const upgrade = UPGRADE_TREE[upgradeKey]
    if (!upgrade) return false
    const currentLevel = this.upgradeLevels[upgradeKey] || 0
    if (currentLevel >= upgrade.maxLevel) return false
    const cost = upgrade.costPerLevel[currentLevel]
    return this.antibodies >= cost
  }

  purchaseUpgrade(upgradeKey) {
    if (!this.canUpgrade(upgradeKey)) return false
    const upgrade = UPGRADE_TREE[upgradeKey]
    const currentLevel = this.upgradeLevels[upgradeKey] || 0
    const cost = upgrade.costPerLevel[currentLevel]
    this.antibodies -= cost
    this.upgradeLevels[upgradeKey] = currentLevel + 1
    
    this.applyUpgradesToTowers()
    this.emit('upgradePurchased', { key: upgradeKey, level: this.upgradeLevels[upgradeKey] })
    return true
  }

  applyUpgradesToTowers() {
    const levels = {}
    for (const [key, level] of Object.entries(this.upgradeLevels)) {
      if (level > 0) {
        levels[key] = {
          currentLevel: level,
          effectPerLevel: UPGRADE_TREE[key].effectPerLevel
        }
      }
    }
    for (const tower of this.towers) {
      tower.applyUpgrades(levels)
    }
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data))
    }
  }

  startWave() {
    if (this.waveInProgress) return
    if (this.gameMode !== 'endless' && this.currentWave >= this.totalWaves) return
    
    this.waveInProgress = true
    
    let wave
    if (this.gameMode === 'endless') {
      const waveData = this.generateEndlessWave(this.currentWave)
      wave = waveData
      this.endlessModifier = {
        healthMultiplier: 1 + this.currentWave * 0.1,
        speedMultiplier: 1 + this.currentWave * 0.03
      }
    } else {
      wave = this.waves[this.currentWave]
      this.endlessModifier = null
    }
    
    if (!wave) return
    
    this.spawnQueue = []
    let delay = 0
    for (const group of wave.viruses) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          type: group.type,
          spawnTime: delay
        })
        delay += group.interval
      }
    }
    
    this.lastSpawnTime = performance.now()
    this.emit('waveStart', this.currentWave + 1)
  }

  generateEndlessWave(waveNum) {
    const virusKeys = Object.keys(VIRUS_TYPES).filter(k => k !== 'boss')
    const difficulty = 1 + waveNum * 0.15
    const viruses = []
    
    const mainTypeIndex = Math.min(Math.floor(waveNum / 2), virusKeys.length - 1)
    const mainType = virusKeys[mainTypeIndex]
    viruses.push({
      type: mainType,
      count: Math.floor(5 + waveNum * 1.5),
      interval: Math.max(250, 1400 - waveNum * 50)
    })
    
    if (waveNum >= 2) {
      const secondaryIndex = Math.min(Math.floor((waveNum - 2) / 3), virusKeys.length - 1)
      const secondaryType = virusKeys[secondaryIndex]
      viruses.push({
        type: secondaryType,
        count: Math.floor(3 + waveNum * 0.8),
        interval: Math.max(350, 1100 - waveNum * 40)
      })
    }
    
    if (waveNum >= 5) {
      const eliteTypes = ['ebola', 'hiv']
      const eliteType = eliteTypes[waveNum % eliteTypes.length]
      viruses.push({
        type: eliteType,
        count: Math.floor(1 + waveNum / 4),
        interval: Math.max(1200, 3500 - waveNum * 100)
      })
    }
    
    if (waveNum >= 10 && waveNum % 5 === 0) {
      viruses.push({
        type: 'boss',
        count: 1,
        interval: 5000
      })
    }
    
    return { viruses, difficulty }
  }

  canPlaceTower(x, y) {
    if (this.isOnPath(x, y)) return false
    
    for (const tower of this.towers) {
      const dx = tower.x - x
      const dy = tower.y - y
      if (Math.sqrt(dx * dx + dy * dy) < 35) return false
    }
    
    if (x < 30 || x > GAME_CONFIG.canvasWidth - 30 || y < 30 || y > GAME_CONFIG.canvasHeight - 30) {
      return false
    }
    
    return true
  }

  isOnPath(x, y) {
    const pathWidth = 35
    
    for (let i = 0; i < this.pathPoints.length - 1; i++) {
      const p1 = this.pathPoints[i]
      const p2 = this.pathPoints[i + 1]
      
      const dist = this.pointToLineDistance(x, y, p1.x, p1.y, p2.x, p2.y)
      if (dist < pathWidth) return true
    }
    
    return false
  }

  pointToLineDistance(px, py, x1, y1, x2, y2) {
    const A = px - x1
    const B = py - y1
    const C = x2 - x1
    const D = y2 - y1
    
    const dot = A * C + B * D
    const lenSq = C * C + D * D
    let param = -1
    
    if (lenSq !== 0) param = dot / lenSq
    
    let xx, yy
    
    if (param < 0) {
      xx = x1; yy = y1
    } else if (param > 1) {
      xx = x2; yy = y2
    } else {
      xx = x1 + param * C
      yy = y1 + param * D
    }
    
    const dx = px - xx
    const dy = py - yy
    return Math.sqrt(dx * dx + dy * dy)
  }

  placeTower(type, x, y) {
    const config = TOWER_TYPES[type]
    if (this.antibodies < config.cost) return false
    if (!this.canPlaceTower(x, y)) return false
    
    const levels = {}
    for (const [key, level] of Object.entries(this.upgradeLevels)) {
      if (level > 0) {
        levels[key] = {
          currentLevel: level,
          effectPerLevel: UPGRADE_TREE[key].effectPerLevel
        }
      }
    }
    
    const tower = new Tower(type, x, y, levels)
    this.towers.push(tower)
    this.antibodies -= config.cost
    this.emit('towerPlaced', tower)
    return true
  }

  update(currentTime) {
    if (this.gameOver || this.isPaused) return
    
    const deltaTime = this.lastUpdateTime ? (currentTime - this.lastUpdateTime) / 16.67 : 1
    this.lastUpdateTime = currentTime
    
    this.updateSpawning(currentTime)
    this.updateViruses(deltaTime, currentTime)
    this.updateTowers(currentTime)
    this.updateBullets(deltaTime)
    this.updateEffects(deltaTime)
    this.checkWaveComplete()
    this.checkGameOver()
  }

  updateSpawning(currentTime) {
    if (!this.waveInProgress) return
    
    const elapsed = currentTime - this.lastSpawnTime
    
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].spawnTime <= elapsed) {
      const spawn = this.spawnQueue.shift()
      let modifier = this.modifier
      if (this.gameMode === 'endless' && this.endlessModifier) {
        modifier = {
          healthMultiplier: (this.modifier?.healthMultiplier || 1) * this.endlessModifier.healthMultiplier,
          speedMultiplier: (this.modifier?.speedMultiplier || 1) * this.endlessModifier.speedMultiplier
        }
      }
      const virus = new Virus(spawn.type, this.pathPoints, modifier)
      this.viruses.push(virus)
      this.emit('virusSpawned', virus)
    }
  }

  updateViruses(deltaTime, currentTime) {
    for (const virus of this.viruses) {
      virus.update(deltaTime, currentTime)
      
      if (virus.reachedEnd && !virus.isDead) {
        this.health -= virus.damage
        virus.isDead = true
        virus.reward = 0
        this.emit('virusReachedEnd', virus)
      }
      
      if (virus.isDead && virus.reward > 0) {
        let reward = virus.reward
        if (this.gameMode === 'daily') {
          reward = Math.floor(reward * 1.5)
        }
        this.antibodies += reward
        this.score += reward
        this.virusesKilled++
        this.emit('virusKilled', virus)
        virus.reward = 0
      }
    }
    
    this.viruses = this.viruses.filter(v => !v.isDead)
  }

  updateTowers(currentTime) {
    for (const tower of this.towers) {
      const bullet = tower.update(this.viruses, currentTime, this.towers)
      if (bullet) {
        this.bullets.push(bullet)
      }
    }
  }

  updateBullets(deltaTime) {
    for (const bullet of this.bullets) {
      bullet.update(deltaTime, this.viruses)
    }
    
    for (const bullet of this.bullets) {
      if (bullet.bulletType === 'aoe' && bullet.isDead && bullet.aoeRadius) {
        this.effects.push({
          type: 'aoe',
          x: bullet.target ? bullet.target.x : bullet.x,
          y: bullet.target ? bullet.target.y : bullet.y,
          radius: bullet.aoeRadius,
          maxRadius: bullet.aoeRadius,
          alpha: 0.6,
          color: bullet.color,
          life: 20
        })
      }
    }
    
    this.bullets = this.bullets.filter(b => !b.isDead)
  }

  updateEffects(deltaTime) {
    for (const effect of this.effects) {
      effect.life--
      effect.alpha = Math.max(0, effect.alpha - 0.03)
    }
    this.effects = this.effects.filter(e => e.life > 0)
  }

  checkWaveComplete() {
    if (this.waveInProgress && this.spawnQueue.length === 0 && this.viruses.length === 0) {
      this.waveInProgress = false
      this.currentWave++
      this.emit('waveComplete', this.currentWave)
      
      if (this.gameMode !== 'endless' && this.currentWave >= this.totalWaves) {
        this.gameWon = true
        this.gameOver = true
        this.saveScore()
        this.emit('gameWon')
      }
    }
  }

  checkGameOver() {
    if (this.health <= 0) {
      this.health = 0
      this.gameOver = true
      this.gameWon = false
      this.saveScore()
      this.emit('gameLost')
    }
  }

  saveScore() {
    try {
      const leaderboard = this.getLeaderboard()
      leaderboard.push({
        score: this.score,
        wave: this.currentWave,
        scene: this.currentScene,
        mode: this.gameMode,
        virusesKilled: this.virusesKilled,
        date: new Date().toLocaleDateString('zh-CN'),
        timestamp: Date.now()
      })
      leaderboard.sort((a, b) => b.score - a.score)
      const trimmed = leaderboard.slice(0, 20)
      localStorage.setItem('virusDefenseLeaderboard', JSON.stringify(trimmed))
    } catch (e) {
      // ignore storage errors
    }
  }

  getLeaderboard() {
    try {
      const data = localStorage.getItem('virusDefenseLeaderboard')
      return data ? JSON.parse(data) : []
    } catch (e) {
      return []
    }
  }

  getShareText() {
    const scene = SCENES[this.currentScene]
    let modeText = '故事模式'
    if (this.gameMode === 'endless') modeText = '无尽模式'
    if (this.gameMode === 'daily') modeText = '每日挑战'
    
    return `🦠 病毒防御战战报 🦠\n` +
      `📍 战场: ${scene ? scene.name : this.currentScene}\n` +
      `🎮 模式: ${modeText}\n` +
      `🌊 波次: ${this.currentWave}\n` +
      `⚔️ 消灭: ${this.virusesKilled}个病毒\n` +
      `🏆 得分: ${this.score}\n` +
      `💪 来挑战我的纪录吧！`
  }

  togglePause() {
    this.isPaused = !this.isPaused
    return this.isPaused
  }

  getState() {
    return {
      viruses: this.viruses,
      towers: this.towers,
      bullets: this.bullets,
      effects: this.effects,
      health: this.health,
      antibodies: this.antibodies,
      currentWave: this.currentWave,
      totalWaves: this.totalWaves,
      waveInProgress: this.waveInProgress,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      isPaused: this.isPaused,
      score: this.score,
      virusesKilled: this.virusesKilled,
      currentScene: this.currentScene,
      gameMode: this.gameMode,
      upgradeLevels: { ...this.upgradeLevels },
      pathPoints: this.pathPoints,
      dailyChallenge: this.dailyChallenge
    }
  }
}
