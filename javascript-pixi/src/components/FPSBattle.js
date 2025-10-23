import * as PIXI from 'pixi.js'

// ===============================================
// PARTICLE SYSTEM
// ===============================================
class ParticleEmitter extends PIXI.Container {
  constructor() {
    super()
    this.particles = []
  }

  emit(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const particle = new PIXI.Graphics()
      particle.beginFill(color)
      particle.drawCircle(0, 0, Math.random() * 3 + 2)
      particle.endFill()
      
      particle.x = x
      particle.y = y
      particle.vx = (Math.random() - 0.5) * 10
      particle.vy = (Math.random() - 0.5) * 10
      particle.life = 60
      particle.maxLife = 60
      
      this.particles.push(particle)
      this.addChild(particle)
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.95
      p.vy *= 0.95
      p.life--
      p.alpha = p.life / p.maxLife
      
      if (p.life <= 0) {
        this.removeChild(p)
        this.particles.splice(i, 1)
      }
    }
  }
}

// ===============================================
// SOUND MANAGER (Web Audio API)
// ===============================================
class SoundManager {
  constructor() {
    this.context = null
    this.enabled = true
    this.initAudio()
  }

  initAudio() {
    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      console.warn('Web Audio API not supported')
      this.enabled = false
    }
  }

  playShoot() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.value = 400
    oscillator.type = 'square'
    
    gainNode.gain.setValueAtTime(0.3, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.1)
  }

  playHit() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.value = 150
    oscillator.type = 'sawtooth'
    
    gainNode.gain.setValueAtTime(0.5, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.2)
  }

  playPowerUp() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.setValueAtTime(200, this.context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(800, this.context.currentTime + 0.3)
    oscillator.type = 'sine'
    
    gainNode.gain.setValueAtTime(0.3, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.3)
  }

  playDeath() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.setValueAtTime(400, this.context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.5)
    oscillator.type = 'sawtooth'
    
    gainNode.gain.setValueAtTime(0.4, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.5)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.5)
  }
}

// ===============================================
// POWER-UP
// ===============================================
class PowerUp extends PIXI.Container {
  constructor(x, y, type) {
    super()
    
    this.powerType = type // 'health', 'speed', 'damage'
    this.x = x
    this.y = y
    this.collected = false
    
    // Visual
    const colors = {
      health: 0x00ff00,
      speed: 0x00ffff,
      damage: 0xff6600
    }
    
    this.glow = new PIXI.Graphics()
    this.glow.beginFill(colors[type], 0.3)
    this.glow.drawCircle(0, 0, 25)
    this.glow.endFill()
    this.addChild(this.glow)
    
    this.core = new PIXI.Graphics()
    this.core.beginFill(colors[type])
    this.core.drawCircle(0, 0, 15)
    this.core.lineStyle(2, 0xffffff)
    this.core.drawCircle(0, 0, 15)
    this.core.endFill()
    this.addChild(this.core)
    
    // Icon
    const icons = {
      health: '❤️',
      speed: '⚡',
      damage: '🔥'
    }
    
    this.icon = new PIXI.Text(icons[type], {
      font: '20px Arial',
      fill: '#ffffff'
    })
    this.icon.anchor.set(0.5)
    this.addChild(this.icon)
    
    this.rotation = 0
    this.floatOffset = 0
  }

  update() {
    this.rotation += 0.05
    this.floatOffset += 0.1
    this.y += Math.sin(this.floatOffset) * 0.5
    this.glow.scale.set(1 + Math.sin(this.floatOffset * 2) * 0.1)
  }
}

// ===============================================
// PLAYER
// ===============================================
class Player extends PIXI.Container {
  constructor(playerNumber, startX, startY, controls) {
    super()
    
    this.playerNumber = playerNumber
    this.hp = 100
    this.maxHp = 100
    this.speed = 3
    this.baseSpeed = 3
    this.damage = 20
    this.lastShot = 0
    this.shootCooldown = 500
    this.controls = controls
    this.powerups = {
      speed: 0,
      damage: 0
    }
    
    // Body
    this.body = new PIXI.Graphics()
    this.body.beginFill(playerNumber === 1 ? 0x3498db : 0xe74c3c)
    this.body.drawCircle(0, 0, 20)
    this.body.lineStyle(3, 0xffffff)
    this.body.drawCircle(0, 0, 20)
    this.body.endFill()
    this.addChild(this.body)
    
    // Gun
    this.gun = new PIXI.Graphics()
    this.gun.beginFill(0x2c3e50)
    this.gun.drawRect(0, -3, 25, 6)
    this.gun.endFill()
    this.addChild(this.gun)
    
    // Health bar background
    this.healthBarBg = new PIXI.Graphics()
    this.healthBarBg.beginFill(0x000000, 0.5)
    this.healthBarBg.drawRect(-27, -37, 54, 10)
    this.healthBarBg.endFill()
    this.addChild(this.healthBarBg)
    
    this.healthBarRed = new PIXI.Graphics()
    this.healthBarRed.beginFill(0xff0000)
    this.healthBarRed.drawRect(-25, -35, 50, 6)
    this.healthBarRed.endFill()
    this.addChild(this.healthBarRed)
    
    this.healthBar = new PIXI.Graphics()
    this.updateHealthBar()
    this.addChild(this.healthBar)
    
    // Name
    this.label = new PIXI.Text(`Player ${playerNumber === 1 ? 'X' : 'O'}`, {
      font: 'bold 14px Arial',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3
    })
    this.label.anchor.set(0.5)
    this.label.y = -55
    this.addChild(this.label)
    
    // Power-up indicators
    this.powerupContainer = new PIXI.Container()
    this.powerupContainer.y = 30
    this.addChild(this.powerupContainer)
    
    this.x = startX
    this.y = startY
    
    this.vx = 0
    this.vy = 0
  }

  updateHealthBar() {
    this.healthBar.clear()
    const healthPercent = this.hp / this.maxHp
    const color = healthPercent > 0.5 ? 0x00ff00 : healthPercent > 0.25 ? 0xffff00 : 0xff0000
    this.healthBar.beginFill(color)
    this.healthBar.drawRect(-25, -35, 50 * healthPercent, 6)
    this.healthBar.endFill()
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount)
    this.updateHealthBar()
    
    // Flash effect
    this.body.tint = 0xff0000
    setTimeout(() => {
      if (this.parent) this.body.tint = 0xffffff
    }, 100)
    
    return this.hp <= 0
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount)
    this.updateHealthBar()
  }

  applyPowerUp(type) {
    if (type === 'health') {
      this.heal(30)
    } else if (type === 'speed') {
      this.powerups.speed = Date.now() + 10000 // 10 seconds
      this.speed = this.baseSpeed * 1.5
      this.updatePowerupDisplay()
    } else if (type === 'damage') {
      this.powerups.damage = Date.now() + 10000
      this.damage = 40
      this.updatePowerupDisplay()
    }
  }

  updatePowerupDisplay() {
    this.powerupContainer.removeChildren()
    
    let x = -20
    if (this.powerups.speed > Date.now()) {
      const speedIcon = new PIXI.Text('⚡', { font: '16px Arial' })
      speedIcon.x = x
      this.powerupContainer.addChild(speedIcon)
      x += 20
    }
    if (this.powerups.damage > Date.now()) {
      const damageIcon = new PIXI.Text('🔥', { font: '16px Arial' })
      damageIcon.x = x
      this.powerupContainer.addChild(damageIcon)
    }
  }

  updatePowerups() {
    const now = Date.now()
    
    if (this.powerups.speed > 0 && this.powerups.speed < now) {
      this.powerups.speed = 0
      this.speed = this.baseSpeed
      this.updatePowerupDisplay()
    }
    
    if (this.powerups.damage > 0 && this.powerups.damage < now) {
      this.powerups.damage = 0
      this.damage = 20
      this.updatePowerupDisplay()
    }
  }

  shoot() {
    const now = Date.now()
    if (now - this.lastShot < this.shootCooldown) return null
    
    this.lastShot = now
    
    const angle = this.rotation
    const bullet = new Bullet(
      this.x + Math.cos(angle) * 30,
      this.y + Math.sin(angle) * 30,
      angle,
      this.playerNumber,
      this.damage
    )
    
    return bullet
  }
}

// ===============================================
// BULLET
// ===============================================
class Bullet extends PIXI.Graphics {
  constructor(x, y, angle, owner, damage = 20) {
    super()
    
    this.beginFill(0xffff00)
    this.drawCircle(0, 0, 5)
    this.lineStyle(2, 0xffffff, 0.5)
    this.drawCircle(0, 0, 5)
    this.endFill()
    
    // Trail
    this.trail = new PIXI.Graphics()
    this.trail.lineStyle(3, 0xffff00, 0.3)
    this.trail.moveTo(0, 0)
    
    this.x = x
    this.y = y
    this.angle = angle
    this.owner = owner
    this.damage = damage
    this.speed = 8
    
    this.vx = Math.cos(angle) * this.speed
    this.vy = Math.sin(angle) * this.speed
    
    this.prevX = x
    this.prevY = y
  }

  update() {
    this.prevX = this.x
    this.prevY = this.y
    
    this.x += this.vx
    this.y += this.vy
  }
}

// ===============================================
// OBSTACLE
// ===============================================
class Obstacle extends PIXI.Graphics {
  constructor(x, y, width, height) {
    super()
    
    this.beginFill(0x7f8c8d)
    this.lineStyle(3, 0x34495e)
    this.drawRect(0, 0, width, height)
    this.endFill()
    
    // Add some detail
    this.lineStyle(1, 0x95a5a6, 0.5)
    for (let i = 10; i < width; i += 20) {
      this.moveTo(i, 0)
      this.lineTo(i, height)
    }
    for (let i = 10; i < height; i += 20) {
      this.moveTo(0, i)
      this.lineTo(width, i)
    }
    
    this.x = x
    this.y = y
    this.width = width
    this.height = height
  }
}

// ===============================================
// MAIN FPS BATTLE
// ===============================================
export default class FPSBattle extends PIXI.Container {
  
  constructor(attackingPlayer) {
    super()
    
    this.attackingPlayer = attackingPlayer
    this.defendingPlayer = attackingPlayer === 1 ? 2 : 1
    
    this.keys = {}
    this.bullets = []
    this.obstacles = []
    this.powerups = []
    this.particles = new ParticleEmitter()
    this.sound = new SoundManager()
    
    this.gameStarted = false
    this.countdownValue = 3
    
    this.createBackground()
    this.createMap()
    this.createPlayers()
    this.createUI()
    this.setupControls()
    
    this.addChild(this.particles)
    
    this.startCountdown()
  }

  createBackground() {
    const bg = new PIXI.Graphics()
    bg.beginFill(0x1a1a2e)
    bg.drawRect(0, 0, 800, 600)
    bg.endFill()
    this.addChild(bg)
    
    // Grid
    const grid = new PIXI.Graphics()
    grid.lineStyle(1, 0x16213e, 0.5)
    for (let x = 0; x <= 800; x += 40) {
      grid.moveTo(x, 0)
      grid.lineTo(x, 600)
    }
    for (let y = 0; y <= 600; y += 40) {
      grid.moveTo(0, y)
      grid.lineTo(800, y)
    }
    this.addChild(grid)
  }

  createMap() {
    const obstacleData = [
      { x: 200, y: 180, w: 120, h: 25 },
      { x: 480, y: 180, w: 120, h: 25 },
      { x: 340, y: 280, w: 25, h: 120 },
      { x: 435, y: 280, w: 25, h: 120 },
      { x: 140, y: 380, w: 100, h: 25 },
      { x: 560, y: 380, w: 100, h: 25 },
      { x: 80, y: 100, w: 70, h: 70 },
      { x: 650, y: 100, w: 70, h: 70 },
      { x: 80, y: 430, w: 70, h: 70 },
      { x: 650, y: 430, w: 70, h: 70 },
      { x: 360, y: 90, w: 80, h: 30 },
    ]
    
    obstacleData.forEach(data => {
      const obs = new Obstacle(data.x, data.y, data.w, data.h)
      this.obstacles.push(obs)
      this.addChild(obs)
    })
  }

  createPlayers() {
    const p1Controls = {
      up: 'w', down: 's', left: 'a', right: 'd', shoot: ' '
    }
    
    const p2Controls = {
      up: 'ArrowUp', down: 'ArrowDown', 
      left: 'ArrowLeft', right: 'ArrowRight', shoot: 'Enter'
    }
    
    this.player1 = new Player(1, 120, 300, p1Controls)
    this.player2 = new Player(2, 680, 300, p2Controls)
    
    this.addChild(this.player1)
    this.addChild(this.player2)
  }

  createUI() {
    const title = new PIXI.Text('⚔️ FPS BATTLE ⚔️', {
      font: 'bold 36px Arial',
      fill: '#ecf0f1',
      stroke: '#e74c3c',
      strokeThickness: 4
    })
    title.anchor.set(0.5)
    title.x = 400
    title.y = 30
    this.addChild(title)
    
    const hint = new PIXI.Text(
      'P1: WASD + SPACE | P2: ARROWS + ENTER',
      { font: '14px Arial', fill: '#95a5a6' }
    )
    hint.anchor.set(0.5)
    hint.x = 400
    hint.y = 575
    this.addChild(hint)
    
    this.countdownText = new PIXI.Text('', {
      font: 'bold 120px Arial',
      fill: '#f39c12',
      stroke: '#000',
      strokeThickness: 8
    })
    this.countdownText.anchor.set(0.5)
    this.countdownText.x = 400
    this.countdownText.y = 300
    this.addChild(this.countdownText)
  }

  setupControls() {
    this.keydownHandler = (e) => {
      if (!this.gameStarted) return
      
      this.keys[e.key] = true
      
      if (e.key === ' ') {
        e.preventDefault()
        const bullet = this.player1.shoot()
        if (bullet) {
          this.bullets.push(bullet)
          this.addChildAt(bullet, 2)
          this.sound.playShoot()
          this.particles.emit(bullet.x, bullet.y, 0xffff00, 5)
        }
      }
      
      if (e.key === 'Enter') {
        e.preventDefault()
        const bullet = this.player2.shoot()
        if (bullet) {
          this.bullets.push(bullet)
          this.addChildAt(bullet, 2)
          this.sound.playShoot()
          this.particles.emit(bullet.x, bullet.y, 0xffff00, 5)
        }
      }
    }
    
    this.keyupHandler = (e) => {
      this.keys[e.key] = false
    }
    
    window.addEventListener('keydown', this.keydownHandler)
    window.addEventListener('keyup', this.keyupHandler)
  }

  startCountdown() {
    const countInterval = setInterval(() => {
      if (this.countdownValue > 0) {
        this.countdownText.text = this.countdownValue
        this.countdownValue--
      } else {
        this.countdownText.text = 'FIGHT!'
        setTimeout(() => {
          this.countdownText.visible = false
          this.gameStarted = true
          this.startGame()
        }, 500)
        clearInterval(countInterval)
      }
    }, 1000)
  }

  startGame() {
    this.spawnPowerUp()
    this.powerupInterval = setInterval(() => {
      if (this.powerups.length < 3) {
        this.spawnPowerUp()
      }
    }, 8000)
    
    this.gameLoop = setInterval(() => {
      this.update()
    }, 1000 / 60)
  }

  spawnPowerUp() {
    const types = ['health', 'speed', 'damage']
    const type = types[Math.floor(Math.random() * types.length)]
    
    let x, y
    let validPosition = false
    
    while (!validPosition) {
      x = Math.random() * 600 + 100
      y = Math.random() * 400 + 100
      
      validPosition = true
      for (let obs of this.obstacles) {
        if (x > obs.x - 30 && x < obs.x + obs.width + 30 &&
            y > obs.y - 30 && y < obs.y + obs.height + 30) {
          validPosition = false
          break
        }
      }
    }
    
    const powerup = new PowerUp(x, y, type)
    this.powerups.push(powerup)
    this.addChild(powerup)
  }

  update() {
    if (!this.gameStarted) return
    
    this.updatePlayer(this.player1)
    this.updatePlayer(this.player2)
    
    this.player1.updatePowerups()
    this.player2.updatePowerups()
    
    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i]
      bullet.update()
      
      if (bullet.x < 0 || bullet.x > 800 || bullet.y < 0 || bullet.y > 600) {
        this.removeChild(bullet)
        this.bullets.splice(i, 1)
        continue
      }
      
      if (this.checkObstacleCollision(bullet)) {
        this.particles.emit(bullet.x, bullet.y, 0xff6600, 8)
        this.removeChild(bullet)
        this.bullets.splice(i, 1)
        continue
      }
      
      const target = bullet.owner === 1 ? this.player2 : this.player1
      const dist = Math.hypot(bullet.x - target.x, bullet.y - target.y)
      
      if (dist < 25) {
        const dead = target.takeDamage(bullet.damage)
        this.sound.playHit()
        this.particles.emit(bullet.x, bullet.y, 0xff0000, 15)
        this.removeChild(bullet)
        this.bullets.splice(i, 1)
        
        if (dead) {
          this.sound.playDeath()
          this.particles.emit(target.x, target.y, 0xff0000, 30)
          this.endGame(bullet.owner)
        }
      }
    }
    
    // Update power-ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i]
      pu.update()
      
      const d1 = Math.hypot(pu.x - this.player1.x, pu.y - this.player1.y)
      const d2 = Math.hypot(pu.x - this.player2.x, pu.y - this.player2.y)
      
      if (d1 < 35) {
        this.player1.applyPowerUp(pu.powerType)
        this.sound.playPowerUp()
        this.particles.emit(pu.x, pu.y, 0x00ff00, 20)
        this.removeChild(pu)
        this.powerups.splice(i, 1)
      } else if (d2 < 35) {
        this.player2.applyPowerUp(pu.powerType)
        this.sound.playPowerUp()
        this.particles.emit(pu.x, pu.y, 0x00ff00, 20)
        this.removeChild(pu)
        this.powerups.splice(i, 1)
      }
    }
    
    this.particles.update()
  }

  updatePlayer(player) {
    const c = player.controls
    
    player.vx = 0
    player.vy = 0
    
    if (this.keys[c.up]) player.vy = -player.speed
    if (this.keys[c.down]) player.vy = player.speed
    if (this.keys[c.left]) player.vx = -player.speed
    if (this.keys[c.right]) player.vx = player.speed
    
    const newX = player.x + player.vx
    const newY = player.y + player.vy
    
    if (newX > 30 && newX < 770 && !this.checkPlayerObstacleCollision(newX, player.y, 20)) {
      player.x = newX
    }
    if (newY > 70 && newY < 560 && !this.checkPlayerObstacleCollision(player.x, newY, 20)) {
      player.y = newY
    }
    
    const other = player === this.player1 ? this.player2 : this.player1
    player.rotation = Math.atan2(other.y - player.y, other.x - player.x)
  }

  checkObstacleCollision(bullet) {
    for (let obs of this.obstacles) {
      if (bullet.x > obs.x && bullet.x < obs.x + obs.width &&
          bullet.y > obs.y && bullet.y < obs.y + obs.height) {
        return true
      }
    }
    return false
  }

  checkPlayerObstacleCollision(x, y, radius) {
    for (let obs of this.obstacles) {
      const closestX = Math.max(obs.x, Math.min(x, obs.x + obs.width))
      const closestY = Math.max(obs.y, Math.min(y, obs.y + obs.height))
      const dist = Math.hypot(x - closestX, y - closestY)
      
      if (dist < radius) return true
    }
    return false
  }

  endGame(winner) {
    clearInterval(this.gameLoop)
    clearInterval(this.powerupInterval)
    this.gameStarted = false
    
    const result = new PIXI.Text(
      `🏆 Player ${winner === 1 ? 'X' : 'O'} WINS THE BATTLE!\n\nReturning to board...`,
      {
        font: 'bold 48px Arial',
        fill: '#f39c12',
        align: 'center',
        stroke: '#000',
        strokeThickness: 6
      }
    )
    result.anchor.set(0.5)
    result.x = 400
    result.y = 300
    this.addChild(result)
    
    setTimeout(() => {
      this.emit('battleEnd', { winner })
    }, 3000)
  }

  destroy(options) {
    clearInterval(this.gameLoop)
    clearInterval(this.powerupInterval)
    window.removeEventListener('keydown', this.keydownHandler)
    window.removeEventListener('keyup', this.keyupHandler)
    super.destroy(options)
  }
}
