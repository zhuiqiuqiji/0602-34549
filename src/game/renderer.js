import { PATH_POINTS, GAME_CONFIG, TOWER_TYPES } from './config.js'

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.width = canvas.width
    this.height = canvas.height
    this.hoverPosition = null
    this.selectedTowerType = null
    this.canPlace = false
  }

  render(state) {
    this.ctx.clearRect(0, 0, this.width, this.height)
    
    this.drawBackground()
    this.drawPath()
    this.drawEndPoint()
    this.drawTowers(state.towers)
    this.drawViruses(state.viruses)
    this.drawBullets(state.bullets)
    this.drawPlacementPreview()
  }

  drawBackground() {
    const gradient = this.ctx.createRadialGradient(
      this.width / 2, this.height / 2, 0,
      this.width / 2, this.height / 2, this.width / 2
    )
    gradient.addColorStop(0, '#2c3e50')
    gradient.addColorStop(1, '#1a252f')
    
    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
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
    
    this.ctx.fillStyle = 'rgba(52, 152, 219, 0.1)'
    for (let i = 0; i < 15; i++) {
      const x = (i * 137) % this.width
      const y = (i * 89) % this.height
      const r = 20 + (i * 13) % 30
      this.ctx.beginPath()
      this.ctx.arc(x, y, r, 0, Math.PI * 2)
      this.ctx.fill()
    }
  }

  drawPath() {
    this.ctx.beginPath()
    this.ctx.moveTo(PATH_POINTS[0].x, PATH_POINTS[0].y)
    
    for (let i = 1; i < PATH_POINTS.length; i++) {
      this.ctx.lineTo(PATH_POINTS[i].x, PATH_POINTS[i].y)
    }
    
    this.ctx.strokeStyle = 'rgba(231, 76, 60, 0.3)'
    this.ctx.lineWidth = 50
    this.ctx.lineCap = 'round'
    this.ctx.lineJoin = 'round'
    this.ctx.stroke()
    
    this.ctx.beginPath()
    this.ctx.moveTo(PATH_POINTS[0].x, PATH_POINTS[0].y)
    
    for (let i = 1; i < PATH_POINTS.length; i++) {
      this.ctx.lineTo(PATH_POINTS[i].x, PATH_POINTS[i].y)
    }
    
    this.ctx.strokeStyle = 'rgba(231, 76, 60, 0.5)'
    this.ctx.lineWidth = 30
    this.ctx.stroke()
    
    this.ctx.beginPath()
    this.ctx.moveTo(PATH_POINTS[0].x, PATH_POINTS[0].y)
    
    for (let i = 1; i < PATH_POINTS.length; i++) {
      this.ctx.lineTo(PATH_POINTS[i].x, PATH_POINTS[i].y)
    }
    
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    this.ctx.lineWidth = 2
    this.ctx.setLineDash([10, 10])
    this.ctx.stroke()
    this.ctx.setLineDash([])
  }

  drawEndPoint() {
    const endPoint = PATH_POINTS[PATH_POINTS.length - 1]
    
    const glowGradient = this.ctx.createRadialGradient(
      endPoint.x, endPoint.y, 0,
      endPoint.x, endPoint.y, 40
    )
    glowGradient.addColorStop(0, 'rgba(231, 76, 60, 0.8)')
    glowGradient.addColorStop(1, 'rgba(231, 76, 60, 0)')
    
    this.ctx.fillStyle = glowGradient
    this.ctx.beginPath()
    this.ctx.arc(endPoint.x, endPoint.y, 40, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#e74c3c'
    this.ctx.beginPath()
    this.ctx.arc(endPoint.x, endPoint.y, 20, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#fff'
    this.ctx.font = 'bold 14px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.fillText('❤', endPoint.x, endPoint.y)
    
    const startPoint = PATH_POINTS[0]
    this.ctx.fillStyle = '#27ae60'
    this.ctx.beginPath()
    this.ctx.arc(startPoint.x, startPoint.y, 15, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.fillStyle = '#fff'
    this.ctx.font = 'bold 12px Arial'
    this.ctx.fillText('入', startPoint.x, startPoint.y)
  }

  drawTowers(towers) {
    for (const tower of towers) {
      this.drawTower(tower)
    }
  }

  drawTower(tower) {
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
