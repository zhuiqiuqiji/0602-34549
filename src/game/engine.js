import { GAME_CONFIG, WAVES, PATH_POINTS, TOWER_TYPES } from './config.js'
import { Virus, Tower } from './entities.js'

export class GameEngine {
  constructor() {
    this.reset()
  }

  reset() {
    this.viruses = []
    this.towers = []
    this.bullets = []
    this.health = GAME_CONFIG.initialHealth
    this.antibodies = GAME_CONFIG.initialAntibodies
    this.currentWave = 0
    this.waveInProgress = false
    this.gameOver = false
    this.gameWon = false
    this.isPaused = false
    
    this.spawnQueue = []
    this.lastSpawnTime = 0
    this.lastUpdateTime = 0
    this.totalWaves = WAVES.length
    
    this.listeners = {}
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
    if (this.waveInProgress || this.currentWave >= this.totalWaves) return
    
    this.waveInProgress = true
    const wave = WAVES[this.currentWave]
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
    
    for (let i = 0; i < PATH_POINTS.length - 1; i++) {
      const p1 = PATH_POINTS[i]
      const p2 = PATH_POINTS[i + 1]
      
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
      xx = x1
      yy = y1
    } else if (param > 1) {
      xx = x2
      yy = y2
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
    
    const tower = new Tower(type, x, y)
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
    this.updateViruses(deltaTime)
    this.updateTowers(currentTime)
    this.updateBullets(deltaTime)
    this.checkWaveComplete()
    this.checkGameOver()
  }

  updateSpawning(currentTime) {
    if (!this.waveInProgress) return
    
    const elapsed = currentTime - this.lastSpawnTime
    
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].spawnTime <= elapsed) {
      const spawn = this.spawnQueue.shift()
      const virus = new Virus(spawn.type)
      this.viruses.push(virus)
      this.emit('virusSpawned', virus)
    }
  }

  updateViruses(deltaTime) {
    for (const virus of this.viruses) {
      virus.update(deltaTime)
      
      if (virus.reachedEnd && !virus.isDead) {
        this.health--
        virus.isDead = true
        this.emit('virusReachedEnd', virus)
      }
      
      if (virus.isDead && virus.reward > 0) {
        this.antibodies += virus.reward
        this.emit('virusKilled', virus)
        virus.reward = 0
      }
    }
    
    this.viruses = this.viruses.filter(v => !v.isDead || !v.reachedEnd)
    this.viruses = this.viruses.filter(v => !v.isDead)
  }

  updateTowers(currentTime) {
    for (const tower of this.towers) {
      const bullet = tower.update(this.viruses, currentTime)
      if (bullet) {
        this.bullets.push(bullet)
      }
    }
  }

  updateBullets(deltaTime) {
    for (const bullet of this.bullets) {
      bullet.update(deltaTime)
    }
    
    this.bullets = this.bullets.filter(b => !b.isDead)
  }

  checkWaveComplete() {
    if (this.waveInProgress && this.spawnQueue.length === 0 && this.viruses.length === 0) {
      this.waveInProgress = false
      this.currentWave++
      this.emit('waveComplete', this.currentWave)
      
      if (this.currentWave >= this.totalWaves) {
        this.gameWon = true
        this.gameOver = true
        this.emit('gameWon')
      }
    }
  }

  checkGameOver() {
    if (this.health <= 0) {
      this.health = 0
      this.gameOver = true
      this.gameWon = false
      this.emit('gameLost')
    }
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
      health: this.health,
      antibodies: this.antibodies,
      currentWave: this.currentWave,
      totalWaves: this.totalWaves,
      waveInProgress: this.waveInProgress,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      isPaused: this.isPaused
    }
  }
}
