import * as THREE from 'three'
import * as PIXI from 'pixi.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'

// Import 3D model URLs (Parcel will copy these to dist)
import KnightModelUrl from 'url:../models/Knight.glb'
import BarbarianModelUrl from 'url:../models/Barbarian.glb'

// Import tree model URLs
import Tree1AUrl from 'url:../models/Tree_1_A_Color1.gltf'
import Tree2AUrl from 'url:../models/Tree_2_A_Color1.gltf'
import Tree3AUrl from 'url:../models/Tree_3_A_Color1.gltf'
import Tree4AUrl from 'url:../models/Tree_4_A_Color1.gltf'

// Import gun and bullet model URLs
import AK47ModelUrl from 'url:../models/ak47.glb'
import BulletModelUrl from 'url:../models/bullet1.glb'

// Import fountain model URL
import FountainModelUrl from 'url:../models/fountain.fbx'

// Import stone model URLs
import LargeStone1Url from 'url:../models/LargeStone1.fbx'
import LargeStone2Url from 'url:../models/LargeStone2.fbx'
import MediumStone1Url from 'url:../models/MediumStone1.fbx'
import SmallStone1Url from 'url:../models/SmallStone1.fbx'

// Import park set model URL
import ParkChallengeUrl from 'url:../models/ParkChallenge.fbx'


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
    
    oscillator.frequency.value = 500
    oscillator.type = 'square'
    
    gainNode.gain.setValueAtTime(0.2, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.08)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.08)
  }

  playHit() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.value = 200
    oscillator.type = 'sawtooth'
    
    gainNode.gain.setValueAtTime(0.4, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.15)
  }

  playFootstep() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.value = 80 + Math.random() * 20
    oscillator.type = 'sine'
    
    gainNode.gain.setValueAtTime(0.1, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.1)
  }

  playJump() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.setValueAtTime(200, this.context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.2)
    oscillator.type = 'sine'
    
    gainNode.gain.setValueAtTime(0.15, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.2)
  }

  playDeath() {
    if (!this.enabled || !this.context) return
    
    const oscillator = this.context.createOscillator()
    const gainNode = this.context.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(this.context.destination)
    
    oscillator.frequency.setValueAtTime(500, this.context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.6)
    oscillator.type = 'sawtooth'
    
    gainNode.gain.setValueAtTime(0.3, this.context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.6)
    
    oscillator.start(this.context.currentTime)
    oscillator.stop(this.context.currentTime + 0.6)
  }
}

// ===============================================
// MAIN FPS BATTLE 3D
// ===============================================
export default class FPSBattle3D extends PIXI.Container {
  
  constructor(attackingPlayer, room) {
    super()
    
    this.room = room
    this.attackingPlayer = attackingPlayer
    this.defendingPlayer = attackingPlayer === 1 ? 2 : 1
    
    // CRITICAL: Initialize connection state properly
    // Colyseus structure: room.connection.transport.ws
    let ws = null
    let readyState = undefined
    
    // Try different paths to find WebSocket
    if (this.room?.connection?.transport?.ws) {
      ws = this.room.connection.transport.ws
      readyState = ws.readyState
    } else if (this.room?.connection?.ws) {
      ws = this.room.connection.ws
      readyState = ws.readyState
    }
    
    const stateNames = ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED']
    const connectionStateName = typeof readyState === 'number' ? stateNames[readyState] : 'UNKNOWN'
    
    console.log('🔌 FPS Battle Constructor - Room state:', {
      roomExists: !!this.room,
      roomId: this.room?.roomId || 'N/A',
      sessionId: this.room?.sessionId || 'N/A',
      hasConnection: !!this.room?.connection,
      connectionState: readyState !== undefined ? readyState : 'N/A',
      connectionStateName: connectionStateName
    })
    
    // Get opponent session ID
    const playerIds = Array.from(this.room.state.players.keys())
    this.mySessionId = this.room.sessionId
    this.opponentSessionId = playerIds.find(id => id !== this.mySessionId)
    
    // Determine if I'm player 1 or player 2
    this.myPlayerNumber = playerIds[0] === this.mySessionId ? 1 : 2
    
    console.log('=== FPS Battle Init ===')
    console.log('Player IDs:', playerIds)
    console.log('My session ID:', this.mySessionId)
    console.log('Opponent session ID:', this.opponentSessionId)
    console.log('My player number:', this.myPlayerNumber)
    console.log('Attacking player:', attackingPlayer)
    console.log('Defending player:', this.defendingPlayer)
    
    this.sound = new SoundManager()
    
    // Connection state
    this.connectionBroken = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 3
    
    // Helper to get WebSocket
    this.getWebSocket = () => {
      return this.room?.connection?.transport?.ws || this.room?.connection?.ws || null
    }
    
    // Monitor WebSocket connection - MUST be done immediately!
    this.monitorConnection = () => {
      const ws = this.getWebSocket()
      if (ws) {
        console.log('🔌 Monitoring WebSocket, current state:', ws.readyState, ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'][ws.readyState])
        
        ws.addEventListener('close', (event) => {
          console.error('❌ WebSocket CLOSED!', {
            code: event.code,
            reason: event.reason || 'No reason',
            wasClean: event.wasClean
          })
          this.connectionBroken = true
          this.canSendNetworkMessages = false
        })
        
        ws.addEventListener('error', (e) => {
          console.error('❌ WebSocket ERROR:', e)
          this.connectionBroken = true
          this.canSendNetworkMessages = false
        })
        
        ws.addEventListener('open', () => {
          console.log('✅ WebSocket OPENED!')
          this.connectionBroken = false
        })
      } else {
        console.warn('⚠️ Cannot find WebSocket to monitor!')
      }
    }
    
    // Monitor immediately - don't wait!
    this.monitorConnection()
    
    // Three.js setup
    this.scene = null
    this.camera = null
    this.renderer = null
    this.threeContainer = null
    
    // Game state
    this.keys = {}
    this.mouse = { x: 0, y: 0, locked: false }
    this.playerData = {
      position: new THREE.Vector3(0, 1.6, 0),
      rotation: { x: 0, y: 0 },
      velocity: new THREE.Vector3(0, 0, 0),
      onGround: false,
      hp: 100,
      isSprinting: false
    }
    
    this.opponentData = {
      position: new THREE.Vector3(0, 1.6, 0),
      rotation: { x: 0, y: 0 },
      hp: 100,
      mesh: null,
      modelYOffset: 0, // Store Y offset for feet on ground
      modelRotationOffset: Math.PI // Store rotation offset (180 degrees to face camera)
    }
    
    this.bullets = []
    this.lastShot = 0
    this.shootCooldown = 200
    this.lastFootstep = 0
    this.footstepInterval = 400
    
    // Physics
    this.gravity = -20
    this.jumpForce = 8
    this.moveSpeed = 5
    this.sprintMultiplier = 1.5
    
    // Collision obstacles - store all collidable objects
    this.obstacles = []
    
    // Park models library - loaded from ParkChallenge.fbx
    this.parkModelsLibrary = {
      bench: null,
      swing: null,
      flower: null,
      sandcastle: null
    }
    
    this.setupThreeJS()
    this.loadParkModels() // Load park models first
    this.createScene()
    this.createUI()
    this.setupControls()
    this.setupNetworking()
    this.startGame()
  }

  setupThreeJS() {
    // Create THREE.js container
    this.threeContainer = document.createElement('div')
    this.threeContainer.style.position = 'absolute'
    this.threeContainer.style.top = '0'
    this.threeContainer.style.left = '0'
    this.threeContainer.style.width = '100%'
    this.threeContainer.style.height = '100%'
    this.threeContainer.style.zIndex = '1000'
    document.body.appendChild(this.threeContainer)
    
    // Scene
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x87CEEB)
    
    // Camera (First Person)
    this.camera = new THREE.PerspectiveCamera(
      90, // Wider FOV to see more
      window.innerWidth / window.innerHeight,
      0.1,
      500 // Longer far plane to see distant opponents
    )
    // Don't set camera position here - will be set in createScene after spawn positions are determined
    
    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.threeContainer.appendChild(this.renderer.domElement)
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)
    
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8)
    sunLight.position.set(50, 100, 50)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.width = 2048
    sunLight.shadow.mapSize.height = 2048
    sunLight.shadow.camera.near = 0.5
    sunLight.shadow.camera.far = 500
    sunLight.shadow.camera.left = -100
    sunLight.shadow.camera.right = 100
    sunLight.shadow.camera.top = 100
    sunLight.shadow.camera.bottom = -100
    this.scene.add(sunLight)
    
    // Fog
    this.scene.fog = new THREE.Fog(0x87CEEB, 0, 200)
    
    // Load gun model (attach to camera for FPS view)
    // Temporarily disabled to test if this is causing the freeze
    // this.loadGunModel()
  }
  
  loadGunModel() {
    console.log('🔫 Loading gun model...')
    const loader = new GLTFLoader()
    loader.load(
      AK47ModelUrl,
      (gltf) => {
        this.gunModel = gltf.scene
        
        // Scale gun to reasonable FPS size
        const gunScale = 0.15 // Adjust for FPS view
        this.gunModel.scale.set(gunScale, gunScale, gunScale)
        
        // Position gun in front of camera (FPS style)
        // Right side of screen, slightly down and forward
        this.gunModel.position.set(0.3, -0.3, -0.5)
        
        // Rotate gun to point forward
        this.gunModel.rotation.y = Math.PI // Face forward
        
        // Attach gun to camera so it moves with player view
        this.camera.add(this.gunModel)
        
        console.log('✅ Gun model loaded and attached to camera')
      },
      undefined,
      (error) => {
        console.error('❌ Error loading gun model:', error)
      }
    )
  }

  createScene() {
    // Ground (Grass)
    const groundGeometry = new THREE.PlaneGeometry(100, 100)
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4CAF50,
      side: THREE.DoubleSide
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    this.scene.add(ground)
    
    // No border walls - open map for FPS battle
    
    // ===== MANY TREES (scattered across map) =====
    // Center area trees
    this.createTree(0, 0, -20, 2.5, 14, 0x8B4513, 0x228B22)
    this.createTree(0, 0, 20, 2.3, 13, 0x8B4513, 0x228B22)
    
    // Corner trees (4 corners)
    this.createTree(-15, 0, -15, 2, 12, 0x8B4513, 0x228B22)
    this.createTree(15, 0, -15, 1.8, 11, 0x8B4513, 0x228B22)
    this.createTree(-15, 0, 15, 2.2, 13, 0x8B4513, 0x228B22)
    this.createTree(15, 0, 15, 1.9, 12, 0x8B4513, 0x228B22)
    
    // Side trees (left and right)
    this.createTree(-20, 0, 0, 2.3, 13, 0x8B4513, 0x228B22)
    this.createTree(20, 0, 0, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(-20, 0, -10, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(-20, 0, 10, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(20, 0, -10, 1.9, 11, 0x8B4513, 0x228B22)
    this.createTree(20, 0, 10, 2.0, 12, 0x8B4513, 0x228B22)
    
    // Additional scattered trees
    this.createTree(-8, 0, -18, 1.8, 11, 0x8B4513, 0x228B22)
    this.createTree(8, 0, -18, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(-8, 0, 18, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(8, 0, 18, 1.9, 11, 0x8B4513, 0x228B22)
    this.createTree(-25, 0, -5, 2.2, 13, 0x8B4513, 0x228B22)
    this.createTree(-25, 0, 5, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(25, 0, -5, 1.9, 11, 0x8B4513, 0x228B22)
    this.createTree(25, 0, 5, 2.1, 12, 0x8B4513, 0x228B22)
    
    // ===== MANY BENCHES (scattered) - Using 3D models =====
    this.createBench(-10, 0, 0, 0)
    this.createBench(10, 0, 5, Math.PI / 2)
    this.createBench(0, 0, 10, 0)
    this.createBench(-5, 0, -12, Math.PI / 4)
    this.createBench(5, 0, -12, -Math.PI / 4)
    this.createBench(-12, 0, -5, Math.PI / 2)
    this.createBench(12, 0, -5, -Math.PI / 2)
    this.createBench(-8, 0, 12, 0)
    this.createBench(8, 0, 12, Math.PI)
    
    // ===== SWINGS (xích đu - new!) =====
    this.createSwing(-15, 0, -3, 0)
    this.createSwing(15, 0, -3, Math.PI / 2)
    this.createSwing(-15, 0, 3, Math.PI / 4)
    this.createSwing(15, 0, 3, -Math.PI / 4)
    
    // ===== FLOWERS (hoa - decorative!) =====
    // Scatter many flowers around the map
    for (let i = 0; i < 30; i++) {
      const x = (Math.random() - 0.5) * 50
      const z = (Math.random() - 0.5) * 50
      // Don't place flowers too close to center (fountain area)
      if (Math.abs(x) > 3 || Math.abs(z) > 3) {
        this.createFlower(x, 0, z)
      }
    }
    
    // ===== SANDCASTLES (lâu đài cát - new!) =====
    this.createSandcastle(-7, 0, -4, 0)
    this.createSandcastle(7, 0, -4, Math.PI / 3)
    this.createSandcastle(-7, 0, 4, Math.PI / 2)
    this.createSandcastle(7, 0, 4, -Math.PI / 3)
    this.createSandcastle(-14, 0, -10, Math.PI / 4)
    this.createSandcastle(14, 0, -10, -Math.PI / 4)
    this.createSandcastle(-14, 0, 10, 0)
    this.createSandcastle(14, 0, 10, Math.PI / 2)
    
    // ===== MANY GIANT CUPS (scattered, tipped over) =====
    this.createCup(-5, 0, -10, 0xFF6347) // Red
    this.createCup(5, 0, -5, 0x4169E1) // Blue
    this.createCup(-8, 0, 8, 0xFFD700) // Yellow
    this.createCup(7, 0, 8, 0xFF1493) // Pink
    this.createCup(-13, 0, -12, 0x32CD32) // Green
    this.createCup(13, 0, -12, 0xFF4500) // Orange
    this.createCup(-10, 0, 15, 0x9370DB) // Purple
    this.createCup(10, 0, 15, 0x00CED1) // Cyan
    this.createCup(0, 0, -8, 0xFFB6C1) // Light pink
    
    // ===== FOUNTAIN (Center) =====
    this.createFountain(0, 0, 0)
    
    // ===== MANY FLOWER BUSHES (scattered everywhere) =====
    this.createBush(-12, 0, -8, 0xFF69B4)
    this.createBush(12, 0, -8, 0xFF1493)
    this.createBush(-12, 0, 8, 0xFF69B4)
    this.createBush(12, 0, 8, 0xDB7093)
    this.createBush(0, 0, -15, 0xFF1493)
    this.createBush(0, 0, 15, 0xFF69B4)
    this.createBush(-18, 0, -8, 0xFFB6C1)
    this.createBush(18, 0, -8, 0xFF69B4)
    this.createBush(-18, 0, 8, 0xFF1493)
    this.createBush(18, 0, 8, 0xDB7093)
    this.createBush(-6, 0, -6, 0xFF69B4)
    this.createBush(6, 0, -6, 0xFF1493)
    this.createBush(-6, 0, 6, 0xDB7093)
    this.createBush(6, 0, 6, 0xFF69B4)
    
    // ===== STATUES (multiple locations) =====
    this.createStatue(0, 0, -25, 0x696969)
    this.createStatue(0, 0, 25, 0x808080)
    this.createStatue(-22, 0, -15, 0x778899)
    this.createStatue(22, 0, -15, 0x708090)
    
    // ===== BACKGROUND AREA (Far away) - Add MORE obstacles =====
    // Far back trees (Z < -25 and Z > 25)
    this.createTree(0, 0, -30, 2.3, 13, 0x8B4513, 0x228B22)
    this.createTree(-10, 0, -30, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(10, 0, -30, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(-20, 0, -28, 1.9, 11, 0x8B4513, 0x228B22)
    this.createTree(20, 0, -28, 2.2, 13, 0x8B4513, 0x228B22)
    this.createTree(0, 0, 30, 2.4, 14, 0x8B4513, 0x228B22)
    this.createTree(-10, 0, 30, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(10, 0, 30, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(-20, 0, 28, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(20, 0, 28, 2.3, 13, 0x8B4513, 0x228B22)
    
    // Very far background trees (edge of map)
    this.createTree(-28, 0, -28, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(28, 0, -28, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(-28, 0, 28, 2.2, 13, 0x8B4513, 0x228B22)
    this.createTree(28, 0, 28, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(-30, 0, -15, 1.9, 11, 0x8B4513, 0x228B22)
    this.createTree(-30, 0, 15, 2.0, 12, 0x8B4513, 0x228B22)
    this.createTree(30, 0, -15, 2.1, 12, 0x8B4513, 0x228B22)
    this.createTree(30, 0, 15, 1.9, 11, 0x8B4513, 0x228B22)
    
    // Background bushes
    this.createBush(-15, 0, -28, 0xFF69B4)
    this.createBush(15, 0, -28, 0xFF1493)
    this.createBush(-15, 0, 28, 0xDB7093)
    this.createBush(15, 0, 28, 0xFF69B4)
    this.createBush(0, 0, -28, 0xFF1493)
    this.createBush(0, 0, 28, 0xFFB6C1)
    this.createBush(-25, 0, -20, 0xFF69B4)
    this.createBush(25, 0, -20, 0xFF1493)
    this.createBush(-25, 0, 20, 0xDB7093)
    this.createBush(25, 0, 20, 0xFF69B4)
    
    // Background cups
    this.createCup(-8, 0, -25, 0xFF6347) // Red
    this.createCup(8, 0, -25, 0x4169E1) // Blue
    this.createCup(-8, 0, 25, 0xFFD700) // Yellow
    this.createCup(8, 0, 25, 0xFF1493) // Pink
    this.createCup(-18, 0, -25, 0x32CD32) // Green
    this.createCup(18, 0, -25, 0xFF4500) // Orange
    this.createCup(-18, 0, 25, 0x9370DB) // Purple
    this.createCup(18, 0, 25, 0x00CED1) // Cyan
    
    // Background benches (with 3D models)
    this.createBench(-12, 0, -25, 0)
    this.createBench(12, 0, -25, Math.PI / 2)
    this.createBench(-12, 0, 25, 0)
    this.createBench(12, 0, 25, Math.PI / 2)
    this.createBench(0, 0, -30, 0)
    this.createBench(0, 0, 30, Math.PI)
    
    // More swings in background areas
    this.createSwing(-20, 0, -28, 0)
    this.createSwing(20, 0, -28, Math.PI / 2)
    this.createSwing(-20, 0, 28, 0)
    this.createSwing(20, 0, 28, Math.PI / 2)
    
    // More sandcastles in background
    this.createSandcastle(-22, 0, -20, Math.PI / 4)
    this.createSandcastle(22, 0, -20, -Math.PI / 4)
    this.createSandcastle(-22, 0, 20, 0)
    this.createSandcastle(22, 0, 20, Math.PI / 2)
    
    // Background statues
    this.createStatue(-25, 0, -25, 0x696969)
    this.createStatue(25, 0, -25, 0x808080)
    this.createStatue(-25, 0, 25, 0x778899)
    this.createStatue(25, 0, 25, 0x708090)
    
    // ===== STONES (scattered across map) =====
    // Large stones (main obstacles)
    this.createStone(-10, 0, -8, 'large')
    this.createStone(10, 0, -8, 'large')
    this.createStone(-10, 0, 8, 'large')
    this.createStone(10, 0, 8, 'large')
    this.createStone(-18, 0, -18, 'large')
    this.createStone(18, 0, -18, 'large')
    this.createStone(-18, 0, 18, 'large')
    this.createStone(18, 0, 18, 'large')
    
    // Medium stones (scattered)
    this.createStone(-5, 0, -15, 'medium')
    this.createStone(5, 0, -15, 'medium')
    this.createStone(-5, 0, 15, 'medium')
    this.createStone(5, 0, 15, 'medium')
    this.createStone(-15, 0, -5, 'medium')
    this.createStone(15, 0, -5, 'medium')
    this.createStone(-15, 0, 5, 'medium')
    this.createStone(15, 0, 5, 'medium')
    this.createStone(-12, 0, -12, 'medium')
    this.createStone(12, 0, -12, 'medium')
    this.createStone(-12, 0, 12, 'medium')
    this.createStone(12, 0, 12, 'medium')
    
    // Small stones (decorative)
    this.createStone(-3, 0, -3, 'small')
    this.createStone(3, 0, -3, 'small')
    this.createStone(-3, 0, 3, 'small')
    this.createStone(3, 0, 3, 'small')
    this.createStone(-7, 0, 0, 'small')
    this.createStone(7, 0, 0, 'small')
    this.createStone(0, 0, -7, 'small')
    this.createStone(0, 0, 7, 'small')
    
    // Background stones
    this.createStone(-22, 0, -22, 'large')
    this.createStone(22, 0, -22, 'large')
    this.createStone(-22, 0, 22, 'large')
    this.createStone(22, 0, 22, 'large')
    this.createStone(-25, 0, -10, 'medium')
    this.createStone(25, 0, -10, 'medium')
    this.createStone(-25, 0, 10, 'medium')
    this.createStone(25, 0, 10, 'medium')
    
    // Player spawn positions based on player number (not attacking player)
    if (this.myPlayerNumber === 1) {
      // Player 1 at left (-20), looking RIGHT toward opponent at (20, 1.6, 0)
      this.playerData.position.set(-20, 1.6, 0)
      this.playerData.rotation.y = -Math.PI / 2 // Looking EAST toward +X
      this.playerData.rotation.x = 0
      this.opponentData.position = new THREE.Vector3(20, 1.6, 0)
      console.log('🎮 Player 1: Spawn at X=-20, looking EAST (rotation.y =', this.playerData.rotation.y, ')')
    } else {
      // Player 2 at right (20), looking LEFT toward opponent at (-20, 1.6, 0)
      this.playerData.position.set(20, 1.6, 0)
      // To look toward -X (west), rotation.y should be +Math.PI/2
      this.playerData.rotation.y = Math.PI / 2 // Looking WEST toward -X
      this.playerData.rotation.x = 0
      this.opponentData.position = new THREE.Vector3(-20, 1.6, 0)
      console.log('🎮 Player 2: Spawn at X=20, looking WEST (rotation.y =', this.playerData.rotation.y, ')')
    }
    
    console.log('My spawn position X:', this.playerData.position.x, 'Y:', this.playerData.position.y, 'Z:', this.playerData.position.z)
    console.log('Opponent spawn position X:', this.opponentData.position.x, 'Y:', this.opponentData.position.y, 'Z:', this.opponentData.position.z)
    
    // Create opponent mesh AFTER setting positions
    this.createOpponentMesh()
    
    // Set camera position and rotation
    this.camera.position.copy(this.playerData.position)
    this.camera.rotation.order = 'YXZ' // IMPORTANT: Set rotation order first!
    this.camera.rotation.y = this.playerData.rotation.y
    this.camera.rotation.x = this.playerData.rotation.x
    this.camera.rotation.z = 0
    
    console.log('🎥 Camera set to X:', this.camera.position.x, 'Y:', this.camera.position.y, 'Z:', this.camera.position.z)
    console.log('🎥 Camera rotation Y:', this.camera.rotation.y.toFixed(2), 'radians ( = ', (this.camera.rotation.y * 180 / Math.PI).toFixed(0), '° )')
    
    // Calculate and log what camera SHOULD see
    const lookDir = new THREE.Vector3(0, 0, -1)
    lookDir.applyEuler(this.camera.rotation)
    const targetPoint = new THREE.Vector3().copy(this.camera.position).add(lookDir.multiplyScalar(40))
    console.log('🎥 Camera looking toward point:', targetPoint.x.toFixed(1), targetPoint.y.toFixed(1), targetPoint.z.toFixed(1))
    console.log('🎯 Opponent should be at:', this.opponentData.position.x, this.opponentData.position.y, this.opponentData.position.z)
    
    // IMMEDIATE TEST RENDER to verify opponent is visible
    this.renderer.render(this.scene, this.camera)
    console.log('🎬 Initial render completed!')
    
    // Log what camera should be looking at
    const lookDirection = new THREE.Vector3(0, 0, -1)
    lookDirection.applyEuler(this.camera.rotation)
    console.log('📐 Camera looking at direction:', lookDirection)
    
    // VERIFY opponent mesh is in scene
    console.log('🔍 Scene children count:', this.scene.children.length)
    console.log('🔍 Scene children types:', this.scene.children.map(c => c.type))
    if (this.opponentData.mesh) {
      console.log('🔍 Opponent mesh is in scene?', this.scene.children.includes(this.opponentData.mesh))
      console.log('🔍 Opponent mesh material:', this.opponentData.mesh.material)
      console.log('🔍 Opponent mesh geometry:', this.opponentData.mesh.geometry)
    }
  }

  createWall(x, y, z, width, height, depth, material) {
    const geometry = new THREE.BoxGeometry(width, height, depth)
    const wall = new THREE.Mesh(geometry, material)
    wall.position.set(x, y + height/2, z)
    wall.castShadow = true
    wall.receiveShadow = true
    this.scene.add(wall)
    
    // Add collision box
    this.obstacles.push({
      x: x,
      z: z,
      width: width,
      depth: depth,
      height: height
    })
  }

  createTree(x, y, z, radius, height, trunkColor, leavesColor) {
    // Select tree model based on position (for variety)
    const treeModels = [Tree1AUrl, Tree2AUrl, Tree3AUrl, Tree4AUrl]
    const index = Math.abs(Math.floor(x + z)) % treeModels.length
    const modelPath = treeModels[index]
    
    // Load 3D tree model
    const loader = new GLTFLoader()
    loader.load(
      modelPath,
      (gltf) => {
        const tree = gltf.scene
        
        // Scale tree based on desired height
        // FIX 1: Make trees BIGGER - multiply scale by 2x
        const targetHeight = height * 2 // Double the target height
        const scale = targetHeight / 5 // Assuming default tree is ~5 units tall
        tree.scale.set(scale, scale, scale)
        
        // Position tree
        tree.position.set(x, y, z)
        
        // Enable shadows
        tree.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        
        this.scene.add(tree)
        console.log('🌲 Tree loaded at:', x, z, 'model:', modelPath.split('/').pop())
      },
      undefined,
      (error) => {
        console.error('❌ Error loading tree model:', error)
        // Fallback to simple geometry tree
        this.createSimpleTree(x, y, z, radius, height, trunkColor, leavesColor)
      }
    )
    
    // Add collision (circular) - add immediately, don't wait for model to load
    // ULTRA TIGHT: Reduced collision radius to 0.4x so player can walk very close to trees
    this.obstacles.push({
      x: x,
      z: z,
      radius: radius * 0.4, // Ultra tight collision - just the narrow trunk
      height: height + radius * 3,
      isCircular: true
    })
  }
  
  loadParkModels() {
    console.log('🏞️ Loading park models from ParkChallenge.fbx...')
    
    const loader = new FBXLoader()
    loader.load(
      ParkChallengeUrl,
      (parkSet) => {
        console.log('✅ Park models loaded successfully!')
        console.log('Park set structure:', parkSet)
        
        // Traverse the park set to find specific models
        parkSet.traverse((child) => {
          if (child.isMesh) {
            const name = child.name.toLowerCase()
            console.log('Found mesh:', child.name)
            
            // Identify and store models by name
            if (name.includes('bench') || name.includes('banco')) {
              console.log('📦 Found bench model:', child.name)
              this.parkModelsLibrary.bench = child.clone()
            }
            else if (name.includes('swing') || name.includes('columpio') || name.includes('balanco')) {
              console.log('📦 Found swing model:', child.name)
              this.parkModelsLibrary.swing = child.clone()
            }
            else if (name.includes('flower') || name.includes('flor') || name.includes('plant')) {
              console.log('📦 Found flower model:', child.name)
              this.parkModelsLibrary.flower = child.clone()
            }
            else if (name.includes('sand') || name.includes('castle') || name.includes('arena') || name.includes('castillo')) {
              console.log('📦 Found sandcastle model:', child.name)
              this.parkModelsLibrary.sandcastle = child.clone()
            }
          }
        })
        
        console.log('Park models library:', this.parkModelsLibrary)
      },
      (progress) => {
        console.log('Loading park models:', Math.round(progress.loaded / progress.total * 100) + '%')
      },
      (error) => {
        console.error('❌ Error loading park models:', error)
      }
    )
  }
  
  createSimpleTree(x, y, z, radius, height, trunkColor, leavesColor) {
    // Fallback simple tree (original implementation)
    const trunkGeometry = new THREE.CylinderGeometry(radius, radius * 1.2, height, 8)
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: trunkColor })
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial)
    trunk.position.set(x, y + height/2, z)
    trunk.castShadow = true
    this.scene.add(trunk)
    
    const leavesGeometry = new THREE.SphereGeometry(radius * 2.5, 8, 8)
    const leavesMaterial = new THREE.MeshLambertMaterial({ color: leavesColor })
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial)
    leaves.position.set(x, y + height + radius * 1.5, z)
    leaves.castShadow = true
    this.scene.add(leaves)
  }

  createBench(x, y, z, rotation = 0) {
    // Try to use 3D model from park set, fallback to simple geometry
    if (this.parkModelsLibrary.bench) {
      const bench = this.parkModelsLibrary.bench.clone()
      bench.position.set(x, y, z)
      bench.rotation.y = rotation
      
      // Enable shadows
      bench.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      
      this.scene.add(bench)
      
      // ULTRA TIGHT collision box - even smaller for easier movement
      this.obstacles.push({
        x: x,
        z: z,
        width: 1.4,  // Very narrow, just the seat area
        depth: 0.6,  // Very shallow
        height: 0.8  // Low so player can easily jump on bench
      })
      
      console.log('🪑 Created 3D bench at', x, z)
    } else {
      // Fallback to simple geometry bench
      this.createSimpleBench(x, y, z)
    }
  }
  
  createSimpleBench(x, y, z) {
    // Original simple bench implementation
    const benchGroup = new THREE.Group()
    const color = 0x8B7355 // Brown color
    
    // Seat
    const seatGeometry = new THREE.BoxGeometry(3, 0.3, 1)
    const seatMaterial = new THREE.MeshLambertMaterial({ color })
    const seat = new THREE.Mesh(seatGeometry, seatMaterial)
    seat.position.y = 0.8
    seat.castShadow = true
    benchGroup.add(seat)
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.3, 0.8, 0.3)
    const legMaterial = new THREE.MeshLambertMaterial({ color })
    for (let i of [-1.2, 1.2]) {
      for (let j of [-0.3, 0.3]) {
        const leg = new THREE.Mesh(legGeometry, legMaterial)
        leg.position.set(i, 0.4, j)
        leg.castShadow = true
        benchGroup.add(leg)
      }
    }
    
    benchGroup.position.set(x, y, z)
    this.scene.add(benchGroup)
    
    // ULTRA TIGHT collision for fallback bench too
    this.obstacles.push({
      x: x,
      z: z,
      width: 1.4,
      depth: 0.6,
      height: 0.8
    })
  }

  createSwing(x, y, z, rotation = 0) {
    if (this.parkModelsLibrary.swing) {
      const swing = this.parkModelsLibrary.swing.clone()
      swing.position.set(x, y, z)
      swing.rotation.y = rotation
      
      // Enable shadows
      swing.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      
      this.scene.add(swing)
      
      // TIGHTER collision for swing - reduced from 2.5x2.5 to 1.5x1.5
      this.obstacles.push({
        x: x,
        z: z,
        width: 1.5,  // Tighter, just around the posts
        depth: 1.5,
        height: 3
      })
      
      console.log('🎡 Created swing at', x, z)
    } else {
      // Fallback to simple swing geometry
      const swingGroup = new THREE.Group()
      
      // Posts
      const postGeometry = new THREE.BoxGeometry(0.2, 3, 0.2)
      const postMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 })
      
      const post1 = new THREE.Mesh(postGeometry, postMaterial)
      post1.position.set(-1, 1.5, 0)
      post1.castShadow = true
      swingGroup.add(post1)
      
      const post2 = new THREE.Mesh(postGeometry, postMaterial)
      post2.position.set(1, 1.5, 0)
      post2.castShadow = true
      swingGroup.add(post2)
      
      // Top bar
      const barGeometry = new THREE.BoxGeometry(2.2, 0.2, 0.2)
      const bar = new THREE.Mesh(barGeometry, postMaterial)
      bar.position.set(0, 3, 0)
      bar.castShadow = true
      swingGroup.add(bar)
      
      // Seat
      const seatGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.4)
      const seatMaterial = new THREE.MeshLambertMaterial({ color: 0xFF6347 })
      const seat = new THREE.Mesh(seatGeometry, seatMaterial)
      seat.position.set(0, 1, 0)
      seat.castShadow = true
      swingGroup.add(seat)
      
      swingGroup.position.set(x, y, z)
      this.scene.add(swingGroup)
      
      // TIGHTER collision for fallback swing too
      this.obstacles.push({
        x: x,
        z: z,
        width: 1.5,
        depth: 1.5,
        height: 3
      })
    }
  }
  
  createFlower(x, y, z) {
    if (this.parkModelsLibrary.flower) {
      const flower = this.parkModelsLibrary.flower.clone()
      flower.position.set(x, y, z)
      
      // Random rotation for variety
      flower.rotation.y = Math.random() * Math.PI * 2
      
      // Enable shadows
      flower.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      
      this.scene.add(flower)
      
      console.log('🌸 Created flower at', x, z)
      // Flowers don't need collision - purely decorative
    } else {
      // Fallback to simple flower
      const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8)
      const stemMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 })
      const stem = new THREE.Mesh(stemGeometry, stemMaterial)
      stem.position.set(x, y + 0.25, z)
      stem.castShadow = true
      this.scene.add(stem)
      
      const petalGeometry = new THREE.SphereGeometry(0.15, 8, 8)
      const petalMaterial = new THREE.MeshLambertMaterial({ color: 0xFF69B4 })
      const petal = new THREE.Mesh(petalGeometry, petalMaterial)
      petal.position.set(x, y + 0.5, z)
      petal.castShadow = true
      this.scene.add(petal)
    }
  }
  
  createSandcastle(x, y, z, rotation = 0) {
    if (this.parkModelsLibrary.sandcastle) {
      const sandcastle = this.parkModelsLibrary.sandcastle.clone()
      sandcastle.position.set(x, y, z)
      sandcastle.rotation.y = rotation
      
      // Enable shadows
      sandcastle.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      
      this.scene.add(sandcastle)
      
      // EXTREMELY TIGHT collision for sandcastle - reduced to 0.3
      this.obstacles.push({
        x: x,
        z: z,
        radius: 0.3,  // Extremely tiny, player can walk very close
        height: 1,
        isCircular: true
      })
      
      console.log('🏰 Created sandcastle at', x, z)
    } else {
      // Fallback to simple sandcastle
      const baseGeometry = new THREE.CylinderGeometry(0.8, 1, 0.8, 8)
      const sandMaterial = new THREE.MeshLambertMaterial({ color: 0xF4A460 })
      const base = new THREE.Mesh(baseGeometry, sandMaterial)
      base.position.set(x, y + 0.4, z)
      base.castShadow = true
      this.scene.add(base)
      
      const towerGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.6, 8)
      const tower = new THREE.Mesh(towerGeometry, sandMaterial)
      tower.position.set(x, y + 1.1, z)
      tower.castShadow = true
      this.scene.add(tower)
      
      this.obstacles.push({
        x: x,
        z: z,
        radius: 0.3,  // Match the tighter collision
        height: 1,
        isCircular: true
      })
    }
  }

  createCup(x, y, z, color) {
    const cupGeometry = new THREE.CylinderGeometry(1, 0.8, 3, 16)
    const cupMaterial = new THREE.MeshLambertMaterial({ color })
    const cup = new THREE.Mesh(cupGeometry, cupMaterial)
    cup.position.set(x, y + 1.5, z)
    cup.rotation.z = Math.PI / 6 // Tipped over
    cup.castShadow = true
    this.scene.add(cup)
    
    // EXTREMELY TIGHT collision - reduced to 0.5
    this.obstacles.push({
      x: x,
      z: z,
      radius: 0.5,  // Extremely tight, player can walk very close
      height: 3,
      isCircular: true
    })
  }

  createFountain(x, y, z) {
    console.log('⛲ Loading 3D fountain model...')
    
    // Load 3D fountain FBX model
    const loader = new FBXLoader()
    loader.load(
      FountainModelUrl,
      (fountain) => {
        // Scale fountain to appropriate size
        const fountainScale = 0.05 // Adjust based on model size
        fountain.scale.set(fountainScale, fountainScale, fountainScale)
        
        // Position fountain
        fountain.position.set(x, y, z)
        
        // Enable shadows
        fountain.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        
        this.scene.add(fountain)
        console.log('✅ 3D Fountain loaded at:', x, z)
      },
      (progress) => {
        console.log('Loading fountain:', (progress.loaded / progress.total * 100).toFixed(0) + '%')
      },
      (error) => {
        console.error('❌ Error loading fountain model:', error)
        // Fallback to simple geometry fountain
        this.createSimpleFountain(x, y, z)
      }
    )
    
    // Add collision immediately (don't wait for model to load)
    // TIGHTER collision - reduced from 5 to 3
    this.obstacles.push({
      x: x,
      z: z,
      radius: 3,  // Much tighter around fountain base
      height: 4,
      isCircular: true
    })
  }
  
  createSimpleFountain(x, y, z) {
    // Fallback simple fountain (original implementation)
    const fountainGroup = new THREE.Group()
    
    const baseGeometry = new THREE.CylinderGeometry(4, 5, 0.5, 16)
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0xADD8E6 })
    const base = new THREE.Mesh(baseGeometry, baseMaterial)
    base.position.y = 0.25
    base.castShadow = true
    fountainGroup.add(base)
    
    const pillarGeometry = new THREE.CylinderGeometry(0.5, 0.5, 3, 16)
    const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0x87CEEB })
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial)
    pillar.position.y = 2
    pillar.castShadow = true
    fountainGroup.add(pillar)
    
    const topGeometry = new THREE.SphereGeometry(0.8, 16, 16)
    const topMaterial = new THREE.MeshLambertMaterial({ color: 0x87CEEB })
    const top = new THREE.Mesh(topGeometry, topMaterial)
    top.position.y = 3.5
    top.castShadow = true
    fountainGroup.add(top)
    
    fountainGroup.position.set(x, y, z)
    this.scene.add(fountainGroup)
  }

  createBush(x, y, z, color) {
    const bushGeometry = new THREE.SphereGeometry(1.5, 8, 8)
    const bushMaterial = new THREE.MeshLambertMaterial({ color })
    const bush = new THREE.Mesh(bushGeometry, bushMaterial)
    bush.position.set(x, y + 1, z)
    bush.scale.y = 0.7
    bush.castShadow = true
    this.scene.add(bush)
    
    // EXTREMELY TIGHT collision - reduced to 0.5 for easy movement
    this.obstacles.push({
      x: x,
      z: z,
      radius: 0.5, 
      height: 1.5,
      isCircular: true
    })
  }
  
  createStone(x, y, z, size = 'medium') {
    // Select stone model based on size
    const stoneModels = {
      'large': [LargeStone1Url, LargeStone2Url],
      'medium': [MediumStone1Url],
      'small': [SmallStone1Url]
    }
    
    const models = stoneModels[size] || stoneModels['medium']
    const modelPath = models[Math.floor(Math.random() * models.length)]
    
    console.log('🪨 Loading stone model:', size, 'at', x, z)
    
    // Load 3D stone FBX model
    const loader = new FBXLoader()
    loader.load(
      modelPath,
      (stone) => {
        // Scale stone based on size
        const scaleMap = {
          'large': 0.03,
          'medium': 0.02,
          'small': 0.015
        }
        const stoneScale = scaleMap[size] || 0.02
        stone.scale.set(stoneScale, stoneScale, stoneScale)
        
        // Random rotation for variety
        stone.rotation.y = Math.random() * Math.PI * 2
        
        // Position stone
        stone.position.set(x, y, z)
        
        // Enable shadows
        stone.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        
        this.scene.add(stone)
        console.log('✅ Stone loaded at:', x, z)
      },
      undefined,
      (error) => {
        console.error('❌ Error loading stone model:', error)
        // Fallback to simple geometry stone
        this.createSimpleStone(x, y, z, size)
      }
    )
    
    // Add collision immediately - EXTREMELY TIGHT collision boxes
    const radiusMap = {
      'large': 0.8,   // Reduced from 1.2 -> even smaller
      'medium': 0.6,  // Reduced from 0.9 -> even smaller
      'small': 0.4    // Reduced from 0.6 -> even smaller
    }
    this.obstacles.push({
      x: x,
      z: z,
      radius: radiusMap[size] || 0.6,
      height: 2,
      isCircular: true
    })
  }
  
  createSimpleStone(x, y, z, size) {
    // Fallback simple stone
    const radiusMap = {
      'large': 2.0,
      'medium': 1.5,
      'small': 1.0
    }
    const radius = radiusMap[size] || 1.5
    
    const stoneGeometry = new THREE.SphereGeometry(radius, 8, 6)
    const stoneMaterial = new THREE.MeshLambertMaterial({ color: 0x808080 })
    const stone = new THREE.Mesh(stoneGeometry, stoneMaterial)
    stone.position.set(x, y + radius * 0.5, z)
    stone.scale.y = 0.7
    stone.castShadow = true
    this.scene.add(stone)
  }

  createStatue(x, y, z, color) {
    const statueGroup = new THREE.Group()
    
    // Base
    const baseGeometry = new THREE.BoxGeometry(2, 0.5, 2)
    const baseMaterial = new THREE.MeshLambertMaterial({ color })
    const base = new THREE.Mesh(baseGeometry, baseMaterial)
    base.position.y = 0.25
    base.castShadow = true
    statueGroup.add(base)
    
    // Body (simplified humanoid)
    const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.6, 2, 8)
    const bodyMaterial = new THREE.MeshLambertMaterial({ color })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 1.5
    body.castShadow = true
    statueGroup.add(body)
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.4, 8, 8)
    const headMaterial = new THREE.MeshLambertMaterial({ color })
    const head = new THREE.Mesh(headGeometry, headMaterial)
    head.position.y = 2.8
    head.castShadow = true
    statueGroup.add(head)
    
    statueGroup.position.set(x, y, z)
    this.scene.add(statueGroup)
    
    // TIGHTER collision - reduced from 2x2 to 1.2x1.2
    this.obstacles.push({
      x: x,
      z: z,
      width: 1.2,  // Much tighter than base
      depth: 1.2,
      height: 3.5
    })
  }

  createOpponentMesh() {
    console.log('🎨 Creating opponent mesh with 3D model...')
    console.log('   My player number:', this.myPlayerNumber)
    console.log('   Opponent position:', this.opponentData.position.x, this.opponentData.position.y, this.opponentData.position.z)
    
    // Check if mesh already exists
    if (this.opponentData.mesh) {
      console.warn('⚠️ Opponent mesh already exists! Removing old one...')
      this.scene.remove(this.opponentData.mesh)
      this.opponentData.mesh = null
    }
    
    // Determine which model to load based on opponent's player number
    // If I'm player 1, opponent is player 2 (Barbarian)
    // If I'm player 2, opponent is player 1 (Knight)
    const opponentPlayerNumber = this.myPlayerNumber === 1 ? 2 : 1
    const modelPath = opponentPlayerNumber === 1 ? KnightModelUrl : BarbarianModelUrl
    
    console.log('🔧 Loading model:', modelPath, 'for opponent player', opponentPlayerNumber)
    
    // Load GLB model
    const loader = new GLTFLoader()
    loader.load(
      modelPath,
      (gltf) => {
        console.log('✅ Model loaded successfully!')
        const model = gltf.scene
        
        // Calculate bounding box to get model dimensions
        const box = new THREE.Box3().setFromObject(model)
        const size = new THREE.Vector3()
        box.getSize(size)
        const center = new THREE.Vector3()
        box.getCenter(center)
        
        console.log('📏 Model dimensions:', size)
        console.log('📍 Model center:', center)
        console.log('📦 Model bounding box min:', box.min, 'max:', box.max)
        
        // Scale model to human size (models might be too small/big)
        model.scale.set(1, 1, 1)
        
        // FIX 1: Rotate character 180 degrees to face the camera
        // The model's default front might be facing backward
        // We need to rotate it so it faces toward negative Z (camera direction)
        model.rotation.y = this.opponentData.modelRotationOffset // 180 degrees (Math.PI)
        
        // FIX 2: Position model with feet on ground
        // After calculating bounding box, we know the model's actual bottom position
        // We need to move it up so the bottom of the bounding box is at y=0 (ground level)
        const x = this.opponentData.position.x
        const z = this.opponentData.position.z
        
        // Recalculate bounding box after rotation
        model.updateMatrixWorld(true)
        const rotatedBox = new THREE.Box3().setFromObject(model)
        const yOffset = -rotatedBox.min.y // This will put the model's feet at y=0
        
        // Store yOffset for later use when updating position
        this.opponentData.modelYOffset = yOffset
        
        console.log('📐 Rotated box min.y:', rotatedBox.min.y, 'yOffset:', yOffset)
        
        model.position.set(x, yOffset, z)
        
        // Disable frustum culling
        model.traverse((child) => {
          if (child.isMesh) {
            child.frustumCulled = false
          }
        })
        
        // FIX 3: HP bar higher above head to not be hidden by character
        // Position HP bar based on model's actual height
        const modelHeight = rotatedBox.max.y - rotatedBox.min.y
        const hpBarHeight = modelHeight + 0.5 // 0.5 units above the head
        
        console.log('📊 Model height:', modelHeight, 'HP bar at:', hpBarHeight)
        
        const hpBgGeo = new THREE.PlaneGeometry(1.0, 0.1)
        const hpBgMat = new THREE.MeshBasicMaterial({ 
          color: 0x000000,
          side: THREE.DoubleSide
        })
        const hpBg = new THREE.Mesh(hpBgGeo, hpBgMat)
        hpBg.position.y = hpBarHeight // Above character head based on actual height
        
        const hpBarGeo = new THREE.PlaneGeometry(1.0, 0.08)
        const hpBarMat = new THREE.MeshBasicMaterial({ 
          color: 0x00ff00,
          side: THREE.DoubleSide
        })
        const hpBar = new THREE.Mesh(hpBarGeo, hpBarMat)
        hpBar.position.y = hpBarHeight // Same height as background
        hpBar.position.z = 0.01
        
        model.add(hpBg)
        model.add(hpBar)
        model.hpBar = hpBar
        model.hpBg = hpBg
        
        // Add to scene
        this.scene.add(model)
        this.opponentData.mesh = model
        
        console.log('✅ 3D Character model added to scene!')
        console.log('   Final model position:', model.position)
        console.log('   Model rotation:', model.rotation)
        console.log('   Model scale:', model.scale)
        
        // Force render
        this.renderer.render(this.scene, this.camera)
      },
      (progress) => {
        console.log('Loading model:', (progress.loaded / progress.total * 100).toFixed(0) + '%')
      },
      (error) => {
        console.error('❌ Error loading model:', error)
        console.error('   Model path:', modelPath)
        // Fallback to simple box if model fails to load
        this.createFallbackMesh()
      }
    )
  }
  
  createFallbackMesh() {
    console.log('⚠️ Creating fallback mesh (simple box)')
    const geometry = new THREE.BoxGeometry(0.6, 1.8, 0.4)
    const material = new THREE.MeshBasicMaterial({ color: 0xff00ff })
    const mesh = new THREE.Mesh(geometry, material)
    
    const x = this.opponentData.position.x
    const y = 0.9
    const z = this.opponentData.position.z
    mesh.position.set(x, y, z)
    
    // HP bar
    const hpBgGeo = new THREE.PlaneGeometry(1.0, 0.1)
    const hpBgMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })
    const hpBg = new THREE.Mesh(hpBgGeo, hpBgMat)
    hpBg.position.y = 1.2
    
    const hpBarGeo = new THREE.PlaneGeometry(1.0, 0.08)
    const hpBarMat = new THREE.MeshBasicMaterial({ color: 0x00ff00, side: THREE.DoubleSide })
    const hpBar = new THREE.Mesh(hpBarGeo, hpBarMat)
    hpBar.position.y = 1.2
    hpBar.position.z = 0.01
    
    mesh.add(hpBg)
    mesh.add(hpBar)
    mesh.hpBar = hpBar
    mesh.hpBg = hpBg
    
    this.scene.add(mesh)
    this.opponentData.mesh = mesh
    
    this.renderer.render(this.scene, this.camera)
  }

  createUI() {
    // UI Container (PixiJS overlay)
    this.uiContainer = document.createElement('div')
    this.uiContainer.style.position = 'absolute'
    this.uiContainer.style.top = '0'
    this.uiContainer.style.left = '0'
    this.uiContainer.style.width = '100%'
    this.uiContainer.style.height = '100%'
    this.uiContainer.style.pointerEvents = 'none'
    this.uiContainer.style.zIndex = '1001'
    document.body.appendChild(this.uiContainer)
    
    // Crosshair
    const crosshair = document.createElement('div')
    crosshair.style.position = 'absolute'
    crosshair.style.top = '50%'
    crosshair.style.left = '50%'
    crosshair.style.width = '20px'
    crosshair.style.height = '20px'
    crosshair.style.marginLeft = '-10px'
    crosshair.style.marginTop = '-10px'
    crosshair.style.border = '2px solid white'
    crosshair.style.borderRadius = '50%'
    crosshair.style.boxShadow = '0 0 5px black'
    this.uiContainer.appendChild(crosshair)
    
    // HP Bar
    this.hpText = document.createElement('div')
    this.hpText.style.position = 'absolute'
    this.hpText.style.top = '20px'
    this.hpText.style.left = '20px'
    this.hpText.style.color = 'white'
    this.hpText.style.fontSize = '24px'
    this.hpText.style.fontFamily = 'Arial'
    this.hpText.style.textShadow = '2px 2px 4px black'
    this.hpText.innerHTML = `HP: ${this.playerData.hp}`
    this.uiContainer.appendChild(this.hpText)
    
    // Click to start
    this.startText = document.createElement('div')
    this.startText.style.position = 'absolute'
    this.startText.style.top = '50%'
    this.startText.style.left = '50%'
    this.startText.style.transform = 'translate(-50%, -50%)'
    this.startText.style.color = 'white'
    this.startText.style.fontSize = '32px'
    this.startText.style.fontFamily = 'Arial'
    this.startText.style.textShadow = '3px 3px 6px black'
    this.startText.style.marginTop = '100px'
    this.startText.innerHTML = 'Click to Start FPS Battle'
    this.uiContainer.appendChild(this.startText)
  }

  setupControls() {
    // Keyboard
    this.keydownHandler = (e) => {
      this.keys[e.key.toLowerCase()] = true
      
      if (e.key === ' ') {
        e.preventDefault()
        this.jump()
      }
    }
    
    this.keyupHandler = (e) => {
      this.keys[e.key.toLowerCase()] = false
    }
    
    window.addEventListener('keydown', this.keydownHandler)
    window.addEventListener('keyup', this.keyupHandler)
    
    // Mouse
    this.clickHandler = () => {
      if (!this.mouse.locked) {
        this.renderer.domElement.requestPointerLock()
      } else {
        this.shoot()
      }
    }
    
    this.mousemoveHandler = (e) => {
      if (this.mouse.locked) {
        const sensitivity = 0.002
        this.playerData.rotation.y -= e.movementX * sensitivity
        this.playerData.rotation.x -= e.movementY * sensitivity
        this.playerData.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.playerData.rotation.x))
      }
    }
    
    this.lockChangeHandler = () => {
      this.mouse.locked = document.pointerLockElement === this.renderer.domElement
      if (this.mouse.locked && this.startText) {
        if (this.startText.parentNode) {
          this.startText.parentNode.removeChild(this.startText)
        }
        this.startText = null
      }
    }
    
    this.renderer.domElement.addEventListener('click', this.clickHandler)
    document.addEventListener('mousemove', this.mousemoveHandler)
    document.addEventListener('pointerlockchange', this.lockChangeHandler)
  }

  setupNetworking() {
    console.log('🔌 Setting up networking listeners...')
    console.log('🔌 My session ID:', this.room.sessionId)
    console.log('🔌 Opponent session ID:', this.opponentSessionId)
    
    // Colyseus handles connection internally - just check if room exists
    if (this.room && typeof this.room.send === 'function') {
      console.log('✅ Room ready - can send/receive messages')
    } else {
      console.error('❌ Room not ready!')
    }
    
    // Listen to state changes
    this.room.state.onChange = (changes) => {
      console.log('🔄 state.onChange triggered:', changes)
      changes.forEach(change => {
        console.log(`  - ${change.field}: ${change.previousValue} => ${change.value}`)
      })
    }
    
    this.room.state.board.onChange = (item, index) => {
      console.log(`📊 Board changed at index ${index}:`, item)
    }
    
    this.room.state.players.onAdd = (player, sessionId) => {
      console.log('👤 Player added:', sessionId)
    }
    
    this.room.state.players.onRemove = (player, sessionId) => {
      console.log('👤 Player removed:', sessionId)
    }
    
    // Listen to server updates
    this.room.onMessage('fpsUpdate', (data) => {
      console.log('📡📡📡 RECEIVED fpsUpdate from:', data.playerId)
      console.log('📡 Full data received:', JSON.stringify(data))
      console.log('📡 My session ID:', this.room.sessionId)
      console.log('📡 Is from opponent?', data.playerId !== this.room.sessionId)
      
      if (data.playerId !== this.room.sessionId) {
        // Update opponent
        console.log('📡 Updating opponent to X:', data.x, 'Y:', data.y, 'Z:', data.z)
        this.opponentData.position.set(data.x, data.y, data.z)
        this.opponentData.rotation = data.rotation
        this.opponentData.hp = data.hp
        
        // CREATE mesh if it doesn't exist yet!
        if (!this.opponentData.mesh) {
          console.warn('⚠️ Opponent mesh not found! Creating now...')
          this.createOpponentMesh()
        }
        
        if (this.opponentData.mesh) {
          // UPDATE POSITION - Use stored yOffset to keep feet on ground
          // data.y is opponent's camera height (1.6m), but we use modelYOffset for proper positioning
          this.opponentData.mesh.position.set(data.x, this.opponentData.modelYOffset, data.z)
          
          // UPDATE ROTATION - Add rotation offset so character always faces correct direction
          // data.rotation.y is the opponent's facing direction, add PI to face toward them
          this.opponentData.mesh.rotation.y = data.rotation.y + this.opponentData.modelRotationOffset
          
          // Force visible and update matrix
          this.opponentData.mesh.visible = true
          this.opponentData.mesh.updateMatrix()
          this.opponentData.mesh.updateMatrixWorld(true)
          
          const dist = this.camera.position.distanceTo(this.opponentData.mesh.position)
          console.log('📡 ✅ OPPONENT MESH MOVED to:', data.x.toFixed(1), data.y.toFixed(1), data.z.toFixed(1), '| Distance:', dist.toFixed(1), 'm')
          
          // Update HP bar
          if (this.opponentData.mesh.hpBar) {
            const hpPercent = this.opponentData.hp / 100
            this.opponentData.mesh.hpBar.scale.x = hpPercent
            this.opponentData.mesh.hpBar.position.x = -(1 - hpPercent) * 0.5 // Adjusted for 1m width
            this.opponentData.mesh.hpBar.material.color.setHex(
              hpPercent > 0.5 ? 0x00ff00 : hpPercent > 0.25 ? 0xffff00 : 0xff0000
            )
            
            // Make HP bar face camera
            this.opponentData.mesh.hpBar.lookAt(this.camera.position)
            if (this.opponentData.mesh.hpBg) {
              this.opponentData.mesh.hpBg.lookAt(this.camera.position)
            }
          }
        } else {
          console.error('❌ FAILED to create opponent mesh!')
        }
      }
    })
    
    this.room.onMessage('fpsHit', (data) => {
      if (data.targetId === this.room.sessionId) {
        // We got hit
        this.playerData.hp = data.newHp
        this.hpText.innerHTML = `HP: ${this.playerData.hp}`
        this.sound.playHit()
        
        // Flash red
        this.scene.background.setHex(0xff0000)
        setTimeout(() => {
          this.scene.background.setHex(0x87CEEB)
        }, 100)
        
        if (this.playerData.hp <= 0) {
          this.onDeath(false)
        }
      }
    })
    
    this.room.onMessage('fpsBattleEnd', (data) => {
      this.endGame(data.winner)
    })
  }

  startGame() {
    console.log('🎮 Game started! My position:', this.playerData.position)
    
    // Log WebSocket state right now!
    const ws = this.getWebSocket()
    console.log('🔍 WebSocket at startGame:', {
      exists: !!ws,
      readyState: ws?.readyState,
      stateName: ws ? ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'][ws.readyState] : 'N/A'
    })
    
    console.log('🔍 DEBUG room:', {
      exists: !!this.room,
      roomId: this.room?.roomId,
      sessionId: this.room?.sessionId,
      hasState: !!this.room?.state,
      hasSend: typeof this.room?.send === 'function',
      roomName: this.room?.name,
      roomType: typeof this.room
    })
    
    this.gameStarted = true
    
    // Listen to all messages for debugging
    this.room.onMessage('*', (type, data) => {
      console.log('📨 RAW MESSAGE - Type:', type, '| Data:', data)
    })
    
    // Track last send time to prevent overwhelming WebSocket
    this.lastSendTime = 0
    this.sendInterval = 100 // Send every 100ms = 10 times/sec MAX
    
    // CRITICAL: Allow network to send messages (but delayed to let connection stabilize)
    this.canSendNetworkMessages = false
    
    // Wait 1 second before allowing network messages
    setTimeout(() => {
      const wsNow = this.getWebSocket()
      console.log('🔍 WebSocket after 1 second:', {
        exists: !!wsNow,
        readyState: wsNow?.readyState,
        stateName: wsNow ? ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'][wsNow.readyState] : 'N/A'
      })
      
      if (wsNow && wsNow.readyState === 1) {
        this.canSendNetworkMessages = true
        console.log('✅ Network messages enabled!')
      } else {
        console.error('❌ WebSocket not ready! Cannot enable network messages.')
      }
    }, 1000)
    
    // Start game loop at 60 FPS
    this.gameLoop = setInterval(() => {
      this.update()
    }, 1000 / 60)
  }

  update() {
    const delta = 1 / 60
    
    // Send position with TIME-BASED throttling (more reliable than frame-based)
    const now = Date.now()
    const shouldSend = (now - this.lastSendTime) >= this.sendInterval
    
    // CRITICAL: Only send if network is ready!
    if (shouldSend && this.canSendNetworkMessages) {
      // Check WebSocket state before sending
      const ws = this.getWebSocket()
      const isOpen = ws && ws.readyState === 1 // 1 = OPEN
      
      if (!isOpen) {
        if (!this.connectionBroken) {
          console.error('❌ WebSocket not open! State:', ws?.readyState)
          this.connectionBroken = true
        }
        // Don't return - continue rendering
      } else {
        // Reset broken flag if connection is restored
        if (this.connectionBroken) {
          console.log('✅ Connection restored!')
          this.connectionBroken = false
        }
        
        // Send position
        try {
          this.room.send('fpsMove', {
            x: this.playerData.position.x,
            y: this.playerData.position.y,
            z: this.playerData.position.z,
            rotation: {
              x: this.playerData.rotation.x,
              y: this.playerData.rotation.y
            },
            hp: this.playerData.hp
          })
          
          // Update last send time
          this.lastSendTime = now
          
          // Log success once per second
          if (!this.lastLogTime) this.lastLogTime = 0
          if (now - this.lastLogTime > 1000) {
            console.log('📤 Sent position:', this.playerData.position.x.toFixed(1), this.playerData.position.y.toFixed(1), this.playerData.position.z.toFixed(1))
            this.lastLogTime = now
          }
        } catch (e) {
          // Mark connection as broken
          this.connectionBroken = true
          console.error('❌ Send failed:', e.message)
        }
      }
    }
    
    // FORCE update opponent mesh visibility every frame
    if (this.opponentData.mesh) {
      this.opponentData.mesh.visible = true
    }
    
    // Always render scene
    this.renderer.render(this.scene, this.camera)
    
    // Debug: Log opponent mesh status every 2 seconds
    if (!this.lastDebugLog) this.lastDebugLog = 0
    if (now - this.lastDebugLog > 2000 && this.opponentData.mesh) {
      const dist = this.camera.position.distanceTo(this.opponentData.mesh.position)
      console.log('🔍 Opponent Debug:', {
        position: this.opponentData.mesh.position,
        visible: this.opponentData.mesh.visible,
        distance: dist.toFixed(2) + 'm',
        inScene: this.scene.children.includes(this.opponentData.mesh),
        renderOrder: this.opponentData.mesh.renderOrder
      })
      this.lastDebugLog = now
    }
    
    // Only update movement and camera if mouse is locked
    if (!this.mouse.locked) {
      return
    }
    
    // Movement
    const forward = new THREE.Vector3(0, 0, -1)
    forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.playerData.rotation.y)
    
    const right = new THREE.Vector3(1, 0, 0)
    right.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.playerData.rotation.y)
    
    const moveDir = new THREE.Vector3(0, 0, 0)
    
    if (this.keys['w']) moveDir.add(forward)
    if (this.keys['s']) moveDir.sub(forward)
    if (this.keys['a']) moveDir.sub(right)
    if (this.keys['d']) moveDir.add(right)
    
    if (moveDir.length() > 0) {
      moveDir.normalize()
      
      let speed = this.moveSpeed
      this.playerData.isSprinting = this.keys['shift']
      if (this.playerData.isSprinting) {
        speed *= this.sprintMultiplier
        this.footstepInterval = 300
      } else {
        this.footstepInterval = 400
      }
      
      this.playerData.velocity.x = moveDir.x * speed
      this.playerData.velocity.z = moveDir.z * speed
      
      // Footsteps
      const now = Date.now()
      if (this.playerData.onGround && now - this.lastFootstep > this.footstepInterval) {
        this.sound.playFootstep()
        this.lastFootstep = now
      }
    } else {
      this.playerData.velocity.x *= 0.8
      this.playerData.velocity.z *= 0.8
    }
    
    // Gravity
    if (!this.playerData.onGround) {
      this.playerData.velocity.y += this.gravity * delta
    }
    
    // Store old position for collision rollback
    const oldPos = this.playerData.position.clone()
    
    // Apply velocity
    this.playerData.position.x += this.playerData.velocity.x * delta
    this.playerData.position.y += this.playerData.velocity.y * delta
    this.playerData.position.z += this.playerData.velocity.z * delta
    
    // Check collisions with obstacles
    const playerRadius = 0.4 // Player collision radius
    for (const obstacle of this.obstacles) {
      if (obstacle.isCircular) {
        // Circular collision (trees, bushes, fountain, cups)
        const dx = this.playerData.position.x - obstacle.x
        const dz = this.playerData.position.z - obstacle.z
        const distance = Math.sqrt(dx * dx + dz * dz)
        
        if (distance < obstacle.radius + playerRadius) {
          // Collision! Push player back
          const angle = Math.atan2(dz, dx)
          this.playerData.position.x = obstacle.x + Math.cos(angle) * (obstacle.radius + playerRadius)
          this.playerData.position.z = obstacle.z + Math.sin(angle) * (obstacle.radius + playerRadius)
        }
      } else {
        // Box collision (walls, benches, statue)
        const halfWidth = obstacle.width / 2
        const halfDepth = obstacle.depth / 2
        
        const dx = Math.abs(this.playerData.position.x - obstacle.x)
        const dz = Math.abs(this.playerData.position.z - obstacle.z)
        
        if (dx < halfWidth + playerRadius && dz < halfDepth + playerRadius) {
          // Collision! Push player to nearest edge
          const overlapX = halfWidth + playerRadius - dx
          const overlapZ = halfDepth + playerRadius - dz
          
          if (overlapX < overlapZ) {
            // Push along X axis
            if (this.playerData.position.x < obstacle.x) {
              this.playerData.position.x = obstacle.x - halfWidth - playerRadius
            } else {
              this.playerData.position.x = obstacle.x + halfWidth + playerRadius
            }
          } else {
            // Push along Z axis
            if (this.playerData.position.z < obstacle.z) {
              this.playerData.position.z = obstacle.z - halfDepth - playerRadius
            } else {
              this.playerData.position.z = obstacle.z + halfDepth + playerRadius
            }
          }
        }
      }
    }
    
    // Ground collision
    if (this.playerData.position.y < 1.6) {
      this.playerData.position.y = 1.6
      this.playerData.velocity.y = 0
      this.playerData.onGround = true
    } else {
      this.playerData.onGround = false
    }
    
    // Boundaries
    this.playerData.position.x = Math.max(-48, Math.min(48, this.playerData.position.x))
    this.playerData.position.z = Math.max(-48, Math.min(48, this.playerData.position.z))
    
    // Update camera (rotation order must be set consistently!)
    this.camera.position.copy(this.playerData.position)
    this.camera.rotation.order = 'YXZ' // MUST be set BEFORE assigning rotation values
    this.camera.rotation.y = this.playerData.rotation.y
    this.camera.rotation.x = this.playerData.rotation.x
    this.camera.rotation.z = 0
    
    // Position already sent at top of update()
    
    // Render (already done at top, but keep for safety)
    // this.renderer.render(this.scene, this.camera)
  }

  jump() {
    if (this.playerData.onGround) {
      this.playerData.velocity.y = this.jumpForce
      this.playerData.onGround = false
      this.sound.playJump()
    }
  }

  shoot() {
    const now = Date.now()
    if (now - this.lastShot < this.shootCooldown) return
    
    this.lastShot = now
    this.sound.playShoot()
    
    // Raycast to check hit
    const raycaster = new THREE.Raycaster()
    const direction = new THREE.Vector3(0, 0, -1)
    direction.applyAxisAngle(new THREE.Vector3(1, 0, 0), this.playerData.rotation.x)
    direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.playerData.rotation.y)
    
    raycaster.set(this.camera.position, direction)
    
    // Check if hit opponent
    if (this.opponentData.mesh) {
      const intersects = raycaster.intersectObject(this.opponentData.mesh, true)
      
      // Check WebSocket state before sending
      const ws = this.getWebSocket()
      const isOpen = ws && ws.readyState === 1
      
      if (isOpen) {
        try {
          if (intersects.length > 0 && intersects[0].distance < 100) {
            // Hit!
            this.room.send('fpsShoot', {
              hit: true,
              targetId: this.opponentSessionId
            })
            console.log('🎯 HIT opponent at distance:', intersects[0].distance.toFixed(2), 'm')
          } else {
            // Miss
            this.room.send('fpsShoot', { hit: false })
          }
        } catch (e) {
          console.error('❌ Error sending shoot:', e.message)
        }
      } else {
        console.error('❌ Cannot shoot - WebSocket not open:', ws?.readyState)
      }
    }
    
    // Muzzle flash effect
    const flash = new THREE.PointLight(0xffff00, 2, 10)
    flash.position.copy(this.camera.position)
    this.scene.add(flash)
    setTimeout(() => {
      this.scene.remove(flash)
    }, 50)
    
    // Create bullet tracer visual effect
    // Temporarily use simple tracer instead of 3D model
    this.createSimpleBulletTracer(direction)
  }
  
  createBulletTracer(direction) {
    // Create a 3D bullet model that flies from gun to target
    const loader = new GLTFLoader()
    loader.load(
      BulletModelUrl,
      (gltf) => {
        const bullet = gltf.scene
        
        // Scale bullet to small size
        const bulletScale = 0.02
        bullet.scale.set(bulletScale, bulletScale, bulletScale)
        
        // Position at gun muzzle
        const startPos = this.camera.position.clone()
        startPos.add(direction.clone().multiplyScalar(0.5)) // Start slightly in front
        bullet.position.copy(startPos)
        
        // Rotate bullet to face direction
        bullet.lookAt(startPos.clone().add(direction))
        
        this.scene.add(bullet)
        
        // Animate bullet flying
        const bulletSpeed = 100 // units per second
        const startTime = Date.now()
        const maxDistance = 100 // max bullet travel distance
        
        const animateBullet = () => {
          const elapsed = (Date.now() - startTime) / 1000
          const distance = bulletSpeed * elapsed
          
          if (distance < maxDistance) {
            bullet.position.copy(startPos.clone().add(direction.clone().multiplyScalar(distance)))
            requestAnimationFrame(animateBullet)
          } else {
            // Remove bullet after max distance
            this.scene.remove(bullet)
          }
        }
        
        animateBullet()
      },
      undefined,
      (error) => {
        // Fallback: simple line tracer
        this.createSimpleBulletTracer(direction)
      }
    )
  }
  
  createSimpleBulletTracer(direction) {
    // Fallback: create a simple line/sphere as bullet
    const bulletGeo = new THREE.SphereGeometry(0.05, 8, 8)
    const bulletMat = new THREE.MeshBasicMaterial({ color: 0xffff00 })
    const bullet = new THREE.Mesh(bulletGeo, bulletMat)
    
    const startPos = this.camera.position.clone()
    startPos.add(direction.clone().multiplyScalar(0.5))
    bullet.position.copy(startPos)
    
    this.scene.add(bullet)
    
    const bulletSpeed = 100
    const startTime = Date.now()
    const maxDistance = 100
    
    const animateBullet = () => {
      const elapsed = (Date.now() - startTime) / 1000
      const distance = bulletSpeed * elapsed
      
      if (distance < maxDistance) {
        bullet.position.copy(startPos.clone().add(direction.clone().multiplyScalar(distance)))
        requestAnimationFrame(animateBullet)
      } else {
        this.scene.remove(bullet)
      }
    }
    
    animateBullet()
  }

  onDeath(won) {
    this.sound.playDeath()
    clearInterval(this.gameLoop)
    this.endGame(won ? this.room.sessionId : 
      (this.attackingPlayer === 1 ? this.room.state.players.keys()[1] : this.room.state.players.keys()[0]))
  }

  endGame(winnerId) {
    clearInterval(this.gameLoop)
    this.mouse.locked = false
    document.exitPointerLock()
    
    const won = winnerId === this.room.sessionId
    
    // Show result
    const resultText = document.createElement('div')
    resultText.style.position = 'absolute'
    resultText.style.top = '50%'
    resultText.style.left = '50%'
    resultText.style.transform = 'translate(-50%, -50%)'
    resultText.style.color = won ? '#00ff00' : '#ff0000'
    resultText.style.fontSize = '48px'
    resultText.style.fontFamily = 'Arial'
    resultText.style.textShadow = '4px 4px 8px black'
    resultText.style.textAlign = 'center'
    resultText.innerHTML = won ? '🏆 YOU WIN!' : '💀 YOU LOSE'
    this.uiContainer.appendChild(resultText)
    
    setTimeout(() => {
      // CRITICAL: Emit BEFORE destroy to ensure listener receives event!
      console.log('🎮 FPSBattle3D emitting battleEnd event with winner:', winnerId)
      this.emit('battleEnd', { winner: winnerId })
      
      // Destroy after emitting event
      this.destroy()
    }, 3000)
  }

  destroy() {
    console.log('🧹 Cleaning up FPS Battle...')
    
    // Stop game loop
    if (this.gameLoop) {
      clearInterval(this.gameLoop)
      this.gameLoop = null
    }
    
    // Remove event listeners
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler)
    }
    if (this.keyupHandler) {
      window.removeEventListener('keyup', this.keyupHandler)
    }
    if (this.clickHandler) {
      this.renderer.domElement.removeEventListener('click', this.clickHandler)
    }
    if (this.mousemoveHandler) {
      document.removeEventListener('mousemove', this.mousemoveHandler)
    }
    if (this.lockChangeHandler) {
      document.removeEventListener('pointerlockchange', this.lockChangeHandler)
    }
    
    // Exit pointer lock
    if (document.pointerLockElement) {
      document.exitPointerLock()
    }
    
    // Clean up Three.js
    if (this.scene) {
      // Remove all objects from scene
      while(this.scene.children.length > 0) {
        const child = this.scene.children[0]
        this.scene.remove(child)
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(mat => mat.dispose())
          } else {
            child.material.dispose()
          }
        }
      }
    }
    
    // Remove DOM elements
    if (this.threeContainer && this.threeContainer.parentNode) {
      this.threeContainer.parentNode.removeChild(this.threeContainer)
      this.threeContainer = null
    }
    
    if (this.uiContainer && this.uiContainer.parentNode) {
      this.uiContainer.parentNode.removeChild(this.uiContainer)
      this.uiContainer = null
    }
    
    // Clean up room listeners (don't disconnect, just clean up)
    if (this.room) {
      // Remove message handlers
      this.room.removeAllListeners()
      console.log('✅ Room listeners cleaned up')
    }
    
    console.log('✅ FPS Battle cleanup complete!')
    
    super.destroy()
  }
}
