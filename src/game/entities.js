import { PATH_POINTS, VIRUS_TYPES, TOWER_TYPES } from './config.js'

let idCounter = 0
const generateId = () => ++idCounter

export class Virus {
  constructor(type) {
    const config = VIRUS_TYPES[type]
    this.id = generateId()
    this.type = type
    this.maxHealth = config.health
    this.health = config.health
    this.speed = config.speed
    this.reward = config.reward
    this.color = config.color
    this.size = config.size
    
    this.pathIndex = 0
    this.x = PATH_POINTS[0].x
    this.y = PATH_POINTS[0].y
    this.progress = 0
    this.isDead = false
    this.reachedEnd = false
  }

  update(deltaTime) {
    if (this.isDead || this.reachedEnd) return

    const currentPoint = PATH_POINTS[this.pathIndex]
    const nextPoint = PATH_POINTS[this.pathIndex + 1]
    
    if (!nextPoint) {
      this.reachedEnd = true
      return
    }

    const dx = nextPoint.x - currentPoint.x
    const dy = nextPoint.y - currentPoint.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    this.progress += (this.speed * deltaTime) / distance
    
    if (this.progress >= 1) {
      this.pathIndex++
      this.progress = 0
      if (this.pathIndex >= PATH_POINTS.length - 1) {
        this.reachedEnd = true
      }
    } else {
      this.x = currentPoint.x + dx * this.progress
      this.y = currentPoint.y + dy * this.progress
    }
  }

  takeDamage(damage) {
    this.health -= damage
    if (this.health <= 0) {
      this.isDead = true
    }
  }
}

export class Tower {
  constructor(type, x, y) {
    const config = TOWER_TYPES[type]
    this.id = generateId()
    this.type = type
    this.damage = config.damage
    this.range = config.range
    this.fireRate = config.fireRate
    this.cost = config.cost
    this.color = config.color
    this.bulletColor = config.bulletColor
    this.bulletSpeed = config.bulletSpeed
    
    this.x = x
    this.y = y
    this.lastFireTime = 0
    this.target = null
    this.angle = 0
  }

  update(viruses, currentTime) {
    this.target = this.findTarget(viruses)
    
    if (this.target) {
      const dx = this.target.x - this.x
      const dy = this.target.y - this.y
      this.angle = Math.atan2(dy, dx)
      
      if (currentTime - this.lastFireTime >= this.fireRate) {
        this.lastFireTime = currentTime
        return this.fire()
      }
    }
    return null
  }

  findTarget(viruses) {
    let closest = null
    let closestProgress = -1
    
    for (const virus of viruses) {
      if (virus.isDead || virus.reachedEnd) continue
      
      const dx = virus.x - this.x
      const dy = virus.y - this.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance <= this.range) {
        const virusProgress = virus.pathIndex + virus.progress
        if (virusProgress > closestProgress) {
          closestProgress = virusProgress
          closest = virus
        }
      }
    }
    return closest
  }

  fire() {
    return new Bullet(
      this.x,
      this.y,
      this.target,
      this.damage,
      this.bulletSpeed,
      this.bulletColor
    )
  }
}

export class Bullet {
  constructor(x, y, target, damage, speed, color) {
    this.id = generateId()
    this.x = x
    this.y = y
    this.target = target
    this.damage = damage
    this.speed = speed
    this.color = color
    this.isDead = false
    this.size = 4
  }

  update(deltaTime) {
    if (this.isDead || !this.target || this.target.isDead) {
      this.isDead = true
      return
    }

    const dx = this.target.x - this.x
    const dy = this.target.y - this.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < this.target.size + this.size) {
      this.target.takeDamage(this.damage)
      this.isDead = true
      return
    }

    const moveDistance = this.speed * deltaTime
    const ratio = moveDistance / distance
    
    this.x += dx * ratio
    this.y += dy * ratio
  }
}
