import { SCENES, GAME_CONFIG, TOWER_TYPES } from './config.js'

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.width = canvas.width
    this.height = canvas.height
    this.hoverPosition = null
    this.selectedTowerType = null
    this.canPlace = false
    this.currentScene = 'lung'
    this.effects = []
  }

  setScene(sceneKey) {
    this.currentScene = sceneKey
  }

  getSceneConfig() {
    return SCENES[this.currentScene] || SCENES.lung
  }

  render(state) {
    this.ctx.clearRect(0, 0, this.width, this.height)
    
    this.drawBackground()
    this.drawDecorations()
    this.drawPath(state.pathPoints)
    this.drawEndPoints(state.pathPoints)
    this.drawEffects(state.effects)
    this.drawTowers(state.towers)
    this.drawViruses(state.viruses)
    this.drawBullets(state.bullets)
    this.drawPlacementPreview()
  }

  drawBackground() {
    const scene = this.getSceneConfig()
    const gradient = this.ctx.createRadialGradient(
      this.width / 2, this.height / 2, 0,
      this.width / 2, this.height / 2, this.width / 2
    )
    gradient.addColorStop(0, scene.bgColor1)
    gradient.addColorStop(1, scene.bgColor2)
    
    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    this.ctx.strokeStyle = scene.gridColor
    this.ctx.lineWidth = 1
    
    for (let x = 0; x < this.width; x += 40) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, this.height)
      this.ctx.stroke()
    }
    
    for (let y = 0; y < this.height; y += 40) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(this.width, y)
      this.ctx.stroke()
    }
    
    this.ctx.fillStyle = scene.cellColor
    for (let i = 0; i < 20; i++) {
      const x = (i * 137) % this.width
      const y = (i * 89) % this.height
      const r = 15 + (i * 13) % 25
      this.ctx.beginPath()
      this.ctx.arc(x, y, r, 0, Math.PI * 2)
      this.ctx.fill()
    }
  }

  drawDecorations() {
    const scene = this.getSceneConfig()
    const time = performance.now() / 1000
    
    this.ctx.save()
    for (let i = 0; i < 8; i++) {
      const x = (i * 120 + 50) % this.width
      const y = 50 + Math.sin(time + i) * 10
      const alpha = 0.1 + Math.sin(time * 0.5 + i) * 0.05
      
      this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
      this.ctx.beginPath()
      this.ctx.arc(x, y, 30 + i * 5, 0, Math.PI * 2)
      this.ctx.fill()
    }
    this.ctx.restore()
  }

  drawPath(pathPoints) {
    if (!pathPoints || pathPoints.length < 2) return
    
    const scene = this.getSceneConfig()
    
    this.ctx.beginPath()
    this.ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
    
    for (let i = 1; i < pathPoints.length; i++) {
      this.ctx.lineTo(pathPoints[i].x, pathPoints[i].y)
    }
    
    this.ctx.strokeStyle = scene.pathColor
    this.ctx.lineWidth = 50
    this.ctx.lineCap = 'round'
    this.ctx.lineJoin = 'round'
    this.ctx.stroke()
    
    this.ctx.beginPath()
    this.ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
    
    for (let i = 1; i < pathPoints.length; i++) {
      this.ctx.lineTo(pathPoints[i].x, pathPoints[i].y)
    }
    
    this.ctx.strokeStyle = scene.pathInnerColor
    this.ctx.lineWidth = 30
    this.ctx.stroke()
    
    this.ctx.beginPath()
    this.ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
    
    for (let i = 1; i < pathPoints.length; i++) {
      this.ctx.lineTo(pathPoints[i].x, pathPoints[i].y)
    }
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
    this.ctx.lineWidth = 2
    this.ctx.setLineDash([8, 8])
    this.ctx.stroke()
    this.ctx.setLineDash([])
  }

  drawEndPoints(pathPoints) {
    if (!pathPoints || pathPoints.length < 2) return
    
    const scene = this.getSceneConfig()
    const endPoint = pathPoints[pathPoints.length - 1]
    const startPoint = pathPoints[0]
    
    const endGlow = this.ctx.createRadialGradient(
      endPoint.x, endPoint.y, 0,
      endPoint.x, endPoint.y, 50
    )
    endGlow.addColorStop(0, 'rgba(231, 76, 60, 0.6)')
    endGlow.addColorStop(1, 'rgba(231, 76, 60, 0)')
    
    this.ctx.fillStyle = endGlow
    this.ctx.beginPath()
    this.ctx.arc(endPoint.x, endPoint.y, 50, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#e74c3c'
    this.ctx.beginPath()
    this.ctx.arc(endPoint.x, endPoint.y, 22, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.font = '20px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.fillText(scene.endpointIcon, endPoint.x, endPoint.y)
    
    const startGlow = this.ctx.createRadialGradient(
      startPoint.x, startPoint.y, 0,
      startPoint.x, startPoint.y, 35
    )
    startGlow.addColorStop(0, 'rgba(46, 204, 113, 0.6)')
    startGlow.addColorStop(1, 'rgba(46, 204, 113, 0)')
    
    this.ctx.fillStyle = startGlow
    this.ctx.beginPath()
    this.ctx.arc(startPoint.x, startPoint.y, 35, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#27ae60'
    this.ctx.beginPath()
    this.ctx.arc(startPoint.x, startPoint.y, 18, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.font = '16px Arial'
    this.ctx.fillText(scene.startpointIcon, startPoint.x, startPoint.y)
  }

  drawEffects(effects) {
    if (!effects) return
    
    for (const effect of effects) {
      if (effect.type === 'aoe') {
        this.ctx.save()
        this.ctx.globalAlpha = effect.alpha
        
        const gradient = this.ctx.createRadialGradient(
          effect.x, effect.y, 0,
          effect.x, effect.y, effect.radius
        )
        gradient.addColorStop(0, effect.color + '80')
        gradient.addColorStop(1, effect.color + '00')
        
        this.ctx.fillStyle = gradient
        this.ctx.beginPath()
        this.ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2)
        this.ctx.fill()
        
        this.ctx.strokeStyle = effect.color
        this.ctx.lineWidth = 2
        this.ctx.stroke()
        this.ctx.restore()
      }
    }
  }

  drawTowers(towers) {
    for (const tower of towers) {
      this.drawTower(tower)
    }
    
    for (const tower of towers) {
      if (tower.attackType === 'buff') {
        this.drawBuffAura(tower)
      }
    }
  }

  drawBuffAura(tower) {
    const time = performance.now() / 1000
    const pulseSize = Math.sin(time * 2) * 5
    
    const gradient = this.ctx.createRadialGradient(
      tower.x, tower.y, 0,
      tower.x, tower.y, tower.buffRange + pulseSize
    )
    gradient.addColorStop(0, 'rgba(0, 188, 212, 0.15)')
    gradient.addColorStop(0.5, 'rgba(0, 188, 212, 0.08)')
    gradient.addColorStop(1, 'rgba(0, 188, 212, 0)')
    
    this.ctx.fillStyle = gradient
    this.ctx.beginPath()
    this.ctx.arc(tower.x, tower.y, tower.buffRange + pulseSize, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.strokeStyle = 'rgba(0, 188, 212, 0.4)'
    this.ctx.lineWidth = 2
    this.ctx.setLineDash([5, 5])
    this.ctx.beginPath()
    this.ctx.arc(tower.x, tower.y, tower.buffRange + pulseSize, 0, Math.PI * 2)
    this.ctx.stroke()
    this.ctx.setLineDash([])
  }

  drawTower(tower) {
    if (tower.buffed) {
      const time = performance.now() / 1000
      const glowSize = 3 + Math.sin(time * 3) * 2
      
      const glowGradient = this.ctx.createRadialGradient(
        tower.x, tower.y, 15,
        tower.x, tower.y, 25 + glowSize
      )
      glowGradient.addColorStop(0, 'rgba(0, 188, 212, 0.6)')
      glowGradient.addColorStop(1, 'rgba(0, 188, 212, 0)')
      
      this.ctx.fillStyle = glowGradient
      this.ctx.beginPath()
      this.ctx.arc(tower.x, tower.y, 25 + glowSize, 0, Math.PI * 2)
      this.ctx.fill()
    }
    
    const rangeGradient = this.ctx.createRadialGradient(
      tower.x, tower.y, tower.range - 10,
      tower.x, tower.y, tower.range
    )
    rangeGradient.addColorStop(0, 'transparent')
    rangeGradient.addColorStop(1, tower.color + '20')
    
    this.ctx.fillStyle = rangeGradient
    this.ctx.beginPath()
    this.ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    this.ctx.beginPath()
    this.ctx.ellipse(tower.x, tower.y + 15, 18, 8, 0, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = tower.color
    this.ctx.beginPath()
    this.ctx.arc(tower.x, tower.y, 18, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    this.ctx.lineWidth = 2
    this.ctx.stroke()
    
    this.ctx.save()
    this.ctx.translate(tower.x, tower.y)
    this.ctx.rotate(tower.angle)
    
    this.ctx.fillStyle = tower.color
    this.ctx.fillRect(5, -4, 20, 8)
    
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    this.ctx.fillRect(20, -3, 6, 6)
    
    this.ctx.restore()
    
    this.ctx.fillStyle = '#fff'
    this.ctx.beginPath()
    this.ctx.arc(tower.x - 5, tower.y - 5, 5, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#fff'
    this.ctx.beginPath()
    this.ctx.arc(tower.x + 5, tower.y - 5, 5, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#000'
    this.ctx.beginPath()
    this.ctx.arc(tower.x - 4, tower.y - 5, 2, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#000'
    this.ctx.beginPath()
    this.ctx.arc(tower.x + 6, tower.y - 5, 2, 0, Math.PI * 2)
    this.ctx.fill()
  }

  drawViruses(viruses) {
    for (const virus of viruses) {
      this.drawVirus(virus)
    }
  }

  drawVirus(virus) {
    const wobble = Math.sin(performance.now() / 100 + virus.id) * 2
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    this.ctx.beginPath()
    this.ctx.ellipse(virus.x, virus.y + virus.size * 0.8, virus.size * 0.8, virus.size * 0.3, 0, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.strokeStyle = virus.color
    this.ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + performance.now() / 500
      const innerR = virus.size
      const outerR = virus.size * 1.4
      
      this.ctx.beginPath()
      this.ctx.moveTo(
        virus.x + Math.cos(angle) * innerR,
        virus.y + Math.sin(angle) * innerR + wobble
      )
      this.ctx.lineTo(
        virus.x + Math.cos(angle) * outerR,
        virus.y + Math.sin(angle) * outerR + wobble
      )
      this.ctx.stroke()
      
      this.ctx.fillStyle = virus.color
      this.ctx.beginPath()
      this.ctx.arc(
        virus.x + Math.cos(angle) * outerR,
        virus.y + Math.sin(angle) * outerR + wobble,
        3, 0, Math.PI * 2
      )
      this.ctx.fill()
    }
    
    this.ctx.fillStyle = virus.color
    this.ctx.beginPath()
    this.ctx.arc(virus.x, virus.y + wobble, virus.size, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    this.ctx.beginPath()
    this.ctx.arc(virus.x - virus.size * 0.3, virus.y - virus.size * 0.3 + wobble, virus.size * 0.4, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#fff'
    this.ctx.beginPath()
    this.ctx.arc(virus.x - 4, virus.y - 2 + wobble, 3, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.beginPath()
    this.ctx.arc(virus.x + 4, virus.y - 2 + wobble, 3, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#000'
    this.ctx.beginPath()
    this.ctx.arc(virus.x - 3, virus.y - 2 + wobble, 1.5, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.beginPath()
    this.ctx.arc(virus.x + 5, virus.y - 2 + wobble, 1.5, 0, Math.PI * 2)
    this.ctx.fill()
    
    const healthPercent = virus.health / virus.maxHealth
    const barWidth = virus.size * 2
    const barHeight = 4
    const barX = virus.x - barWidth / 2
    const barY = virus.y - virus.size - 10 + wobble
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    this.ctx.fillRect(barX, barY, barWidth, barHeight)
    
    const healthColor = healthPercent > 0.5 ? '#2ecc71' : healthPercent > 0.25 ? '#f39c12' : '#e74c3c'
    this.ctx.fillStyle = healthColor
    this.ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight)
  }

  drawBullets(bullets) {
    for (const bullet of bullets) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      this.ctx.beginPath()
      this.ctx.arc(bullet.x, bullet.y, bullet.size + 2, 0, Math.PI * 2)
      this.ctx.fill()
      
      this.ctx.fillStyle = bullet.color
      this.ctx.beginPath()
      this.ctx.arc(bullet.x, bullet.y, bullet.size, 0, Math.PI * 2)
      this.ctx.fill()
      
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      this.ctx.beginPath()
      this.ctx.arc(bullet.x - 1, bullet.y - 1, bullet.size * 0.5, 0, Math.PI * 2)
      this.ctx.fill()
    }
  }

  setPlacementPreview(type, position, canPlace) {
    this.selectedTowerType = type
    this.hoverPosition = position
    this.canPlace = canPlace
  }

  clearPlacementPreview() {
    this.selectedTowerType = null
    this.hoverPosition = null
    this.canPlace = false
  }

  drawPlacementPreview() {
    if (!this.selectedTowerType || !this.hoverPosition) return
    
    const config = TOWER_TYPES[this.selectedTowerType]
    const { x, y } = this.hoverPosition
    
    const rangeAlpha = this.canPlace ? '30' : '20'
    this.ctx.fillStyle = this.canPlace 
      ? config.color + rangeAlpha 
      : '#e74c3c' + rangeAlpha
    this.ctx.beginPath()
    this.ctx.arc(x, y, config.range, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.strokeStyle = this.canPlace ? config.color : '#e74c3c'
    this.ctx.lineWidth = 2
    this.ctx.setLineDash([5, 5])
    this.ctx.beginPath()
    this.ctx.arc(x, y, config.range, 0, Math.PI * 2)
    this.ctx.stroke()
    this.ctx.setLineDash([])
    
    this.ctx.globalAlpha = 0.7
    this.ctx.fillStyle = this.canPlace ? config.color : '#e74c3c'
    this.ctx.beginPath()
    this.ctx.arc(x, y, 18, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    this.ctx.lineWidth = 2
    this.ctx.stroke()
    this.ctx.globalAlpha = 1
  }
}
