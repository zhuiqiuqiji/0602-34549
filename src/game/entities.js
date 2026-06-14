import { VIRUS_TYPES, TOWER_TYPES } from './config.js'

let idCounter = 0
const generateId = () => ++idCounter

export class Virus {
  constructor(type, pathPoints, modifier = null) {
    const config = VIRUS_TYPES[type]
    this.id = generateId()
    this.type = type
    this.baseHealth = config.health * (modifier?.healthMultiplier || 1)
    this.maxHealth = this.baseHealth
    this.health = this.baseHealth
    this.speed = config.speed * (modifier?.speedMultiplier || 1)
    this.baseSpeed = this.speed
    this.reward = config.reward
    this.color = config.color
    this.size = config.size
    this.damage = config.damage
    this.canMutate = config.canMutate
    this.mutationInterval = config.mutationInterval || 0
    this.lastMutationTime = 0
    this.mutationCount = 0
    this.educationKey = config.educationKey
    
    this.pathPoints = pathPoints
    this.pathIndex = 0
    this.x = pathPoints[0].x
    this.y = pathPoints[0].y
    this.progress = 0
    this.isDead = false
    this.reachedEnd = false
  }

  update(deltaTime, currentTime) {
    if (this.isDead || this.reachedEnd) return

    if (this.canMutate && currentTime && this.mutationInterval > 0) {
      if (!this.lastMutationTime) this.lastMutationTime = currentTime
      if (currentTime - this.lastMutationTime >= this.mutationInterval) {
        this.mutate()
        this.lastMutationTime = currentTime
      }
    }

    const currentPoint = this.pathPoints[this.pathIndex]
    const nextPoint = this.pathPoints[this.pathIndex + 1]
    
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
      if (this.pathIndex >= this.pathPoints.length - 1) {
        this.reachedEnd = true
      }
    } else {
      this.x = currentPoint.x + dx * this.progress
      this.y = currentPoint.y + dy * this.progress
    }
  }

  mutate() {
    this.mutationCount++
    const speedBoost = 1 + this.mutationCount * 0.15
    const healthBoost = 1 + this.mutationCount * 0.1
    this.speed = this.baseSpeed * speedBoost
    this.maxHealth = this.baseHealth * healthBoost
    this.health = Math.min(this.health + 20, this.maxHealth)
    
    const hueShift = (this.mutationCount * 30) % 360
    this.color = this.shiftHue(VIRUS_TYPES[this.type].color, hueShift)
  }

  shiftHue(hexColor, degrees) {
    const r = parseInt(hexColor.slice(1, 3), 16) / 255
    const g = parseInt(hexColor.slice(3, 5), 16) / 255
    const b = parseInt(hexColor.slice(5, 7), 16) / 255
    
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    let h, s, l = (max + min) / 2
    
    if (max === min) {
      h = s = 0
    } else {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
        case g: h = ((b - r) / d + 2) / 6; break
        case b: h = ((r - g) / d + 4) / 6; break
      }
    }
    
    h = ((h * 360 + degrees) % 360) / 360
    
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    
    let rr, gg, bb
    if (s === 0) {
      rr = gg = bb = l
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      rr = hue2rgb(p, q, h + 1/3)
      gg = hue2rgb(p, q, h)
      bb = hue2rgb(p, q, h - 1/3)
    }
    
    return '#' + [rr, gg, bb].map(x => {
      const hex = Math.round(x * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }).join('')
  }

  takeDamage(damage) {
    this.health -= damage
    if (this.health <= 0) {
      this.isDead = true
    }
  }
}

export class Tower {
  constructor(type, x, y, upgradeLevels = {}) {
    const config = TOWER_TYPES[type]
    this.id = generateId()
    this.type = type
    this.baseDamage = config.damage
    this.damage = config.damage
    this.baseRange = config.range
    this.range = config.range
    this.baseFireRate = config.fireRate
    this.fireRate = config.fireRate
    this.cost = config.cost
    this.color = config.color
    this.bulletColor = config.bulletColor
    this.bulletSpeed = config.bulletSpeed
    this.attackType = config.attackType
    this.aoeRadius = config.aoeRadius || 0
    this.buffRange = config.buffRange || 0
    this.buffMultiplier = config.buffMultiplier || 1
    this.educationKey = config.educationKey
    
    this.x = x
    this.y = y
    this.lastFireTime = 0
    this.target = null
    this.angle = 0
    this.buffed = false
    this.buffMultiplierActive = 1
    
    this.applyUpgrades(upgradeLevels)
  }

  applyUpgrades(levels) {
    if (levels.damage) {
      const effect = levels.damage.effectPerLevel[levels.damage.currentLevel - 1] || 0
      this.damage = this.baseDamage * (1 + effect)
    }
    if (levels.range) {
      const effect = levels.range.effectPerLevel[levels.range.currentLevel - 1] || 0
      this.range = this.baseRange * (1 + effect)
    }
    if (levels.speed) {
      const effect = levels.speed.effectPerLevel[levels.speed.currentLevel - 1] || 0
      this.fireRate = this.baseFireRate / (1 + effect)
    }
    
    if (this.type === 'macrophage' && levels.devourPower) {
      const effect = levels.devourPower.effectPerLevel[levels.devourPower.currentLevel - 1] || 0
      this.damage = this.baseDamage * (1 + effect)
    }
    if (this.type === 'tcell' && levels.rapidFire) {
      const effect = levels.rapidFire.effectPerLevel[levels.rapidFire.currentLevel - 1] || 0
      this.fireRate = this.baseFireRate / (1 + effect)
    }
    if (this.type === 'bcell' && levels.aoeExpand) {
      const effect = levels.aoeExpand.effectPerLevel[levels.aoeExpand.currentLevel - 1] || 0
      this.aoeRadius = (TOWER_TYPES.bcell.aoeRadius || 50) * (1 + effect)
    }
    if (this.type === 'nkcell' && levels.critBoost) {
      const effect = levels.critBoost.effectPerLevel[levels.critBoost.currentLevel - 1] || 0
      this.critChance = 0.15 + effect
      this.critMultiplier = 2.0 + effect
    }
    if (this.type === 'memorycell' && levels.buffEnhance) {
      const effect = levels.buffEnhance.effectPerLevel[levels.buffEnhance.currentLevel - 1] || 0
      this.buffMultiplier = (TOWER_TYPES.memorycell.buffMultiplier || 1.5) * (1 + effect)
    }
  }

  update(viruses, currentTime, towers) {
    if (this.attackType === 'buff') {
      this.applyBuff(towers)
      return null
    }

    this.target = this.findTarget(viruses)
    
    if (this.target) {
      const dx = this.target.x - this.x
      const dy = this.target.y - this.y
      this.angle = Math.atan2(dy, dx)
      
      const effectiveFireRate = this.buffed ? this.fireRate / this.buffMultiplierActive : this.fireRate
      
      if (currentTime - this.lastFireTime >= effectiveFireRate) {
        this.lastFireTime = currentTime
        return this.fire()
      }
    }
    return null
  }

  applyBuff(towers) {
    for (const tower of towers) {
      if (tower.id === this.id || tower.attackType === 'buff') continue
      const dx = tower.x - this.x
      const dy = tower.y - this.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist <= this.buffRange) {
        tower.buffed = true
        tower.buffMultiplierActive = this.buffMultiplier
      } else {
        tower.buffed = false
        tower.buffMultiplierActive = 1
      }
    }
  }

  findTarget(viruses) {
    let best = null
    let bestProgress = -1
    
    for (const virus of viruses) {
      if (virus.isDead || virus.reachedEnd) continue
      
      const dx = virus.x - this.x
      const dy = virus.y - this.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance <= this.range) {
        const virusProgress = virus.pathIndex + virus.progress
        if (virusProgress > bestProgress) {
          bestProgress = virusProgress
          best = virus
        }
      }
    }
    return best
  }

  fire() {
    let damage = this.damage
    
    if (this.type === 'nkcell' && this.critChance) {
      if (Math.random() < this.critChance) {
        damage *= this.critMultiplier || 2
      }
    }
    
    if (this.attackType === 'devour') {
      return new DevourBullet(
        this.x, this.y, this.target, damage,
        this.bulletSpeed, this.bulletColor, this.range
      )
    }
    
    if (this.attackType === 'aoe') {
      return new AoEBullet(
        this.x, this.y, this.target, damage,
        this.bulletSpeed, this.bulletColor, this.aoeRadius
      )
    }
    
    return new Bullet(
      this.x, this.y, this.target, damage,
      this.bulletSpeed, this.bulletColor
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
    this.bulletType = 'normal'
  }

  update(deltaTime, viruses) {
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

export class AoEBullet extends Bullet {
  constructor(x, y, target, damage, speed, color, aoeRadius) {
    super(x, y, target, damage, speed, color)
    this.aoeRadius = aoeRadius
    this.bulletType = 'aoe'
  }

  update(deltaTime, viruses) {
    if (this.isDead || !this.target || this.target.isDead) {
      this.isDead = true
      return
    }

    const dx = this.target.x - this.x
    const dy = this.target.y - this.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < this.target.size + this.size) {
      this.target.takeDamage(this.damage)
      if (viruses) {
        for (const virus of viruses) {
          if (virus.isDead || virus.id === this.target.id) continue
          const vdx = virus.x - this.target.x
          const vdy = virus.y - this.target.y
          const vdist = Math.sqrt(vdx * vdx + vdy * vdy)
          if (vdist <= this.aoeRadius) {
            virus.takeDamage(this.damage * 0.5)
          }
        }
      }
      this.isDead = true
      return
    }

    const moveDistance = this.speed * deltaTime
    const ratio = moveDistance / distance
    
    this.x += dx * ratio
    this.y += dy * ratio
  }
}

export class DevourBullet extends Bullet {
  constructor(x, y, target, damage, speed, color, towerRange) {
    super(x, y, target, damage, speed, color)
    this.towerRange = towerRange
    this.bulletType = 'devour'
    this.size = 8
  }

  update(deltaTime, viruses) {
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
