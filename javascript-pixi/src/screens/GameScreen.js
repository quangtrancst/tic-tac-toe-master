import * as PIXI from 'pixi.js'

import Application from '../Application'
import TitleScreen from './TitleScreen'
import EndGameScreen from './EndGameScreen'

import Board from '../components/Board'
import FPSBattle3D from '../components/FPSBattle3D'

import { Client, getStateCallbacks } from 'colyseus.js'

// Auto-detect server endpoint
// In development: Use environment variable or fallback to localhost
// In LAN mode: Set SERVER_IP environment variable to your machine's IP
const SERVER_IP = process.env.SERVER_IP || 'localhost';
const SERVER_PORT = process.env.SERVER_PORT || '2567';
const SERVER_URL = `http://${SERVER_IP}:${SERVER_PORT}`;

console.log('🌐 Connecting to Colyseus server:', SERVER_URL);

const colyseusSDK = new Client(SERVER_URL);

export default class GameScreen extends PIXI.Container {

  constructor () {
    super()

    // Initialize 20x20 board
    const BOARD_SIZE = 20
    this.localBoard = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0))
    
    this.isPaused = false
    this.lastMove = null

    this.waitingText = new PIXI.Text("Waiting for an opponent...", {
      font: "100px JennaSue",
      fill: '#000',
      textAlign: 'center'
    })
    this.waitingText.pivot.x = this.waitingText.width / 2
    this.waitingText.pivot.y = this.waitingText.height / 2
    this.addChild(this.waitingText)

    this.on('dispose', this.onDispose.bind(this))

    this.board = new Board()
    this.connect();

    this.onResize()
  }

  async connect () {
    this.room = await colyseusSDK.joinOrCreate('tictactoe');

    const $ = getStateCallbacks(this.room);

    let numPlayers = 0;
    $(this.room.state).players.onAdd(() => {
      numPlayers++;

      if (numPlayers === 2) {
        this.onJoin();
      }
    });

    $(this.room.state).board.onChange((value, index) => {
      const BOARD_SIZE = 20
      const x = index % BOARD_SIZE;
      const y = Math.floor(index / BOARD_SIZE);
      
      console.log(`📊 Board onChange: (${x}, ${y}) = ${value}, isPaused: ${this.isPaused}`)
      
      // Always update local board from server state
      this.localBoard[y][x] = value;
      
      // Update visual board based on value
      if (value === 0) {
        // Remove visual (defender won FPS, attacker's move removed)
        this.board.remove(x, y);
        console.log(`🎨 ❌ Removed visual at (${x}, ${y})`)
      } else {
        // Add visual (normal move)
        this.board.set(x, y, value);
        console.log(`🎨 ✅ Added visual at (${x}, ${y}) = ${value}`)
        
        // Check if almost win -> trigger FPS battle
        // ONLY if not currently in FPS battle
        if (!this.isPaused) {
          this.lastMove = { x, y, player: value };
          const almostWin = this.checkAlmostWin(value);
          if (almostWin.status) {
            console.log(`🔥 Player ${value} has 5 in a row at (${x}, ${y})! Starting FPS battle...`)
            this.startFPSBattle(value);
          }
        } else {
          console.log(`⏸️ Skipped win check because game is paused (FPS battle active)`)
        }
      }
    })

    $(this.room.state).listen("currentTurn", (sessionId) => {
      // go to next turn after a little delay, to ensure "onJoin" gets called before this.
      setTimeout(() => this.nextTurn(sessionId), 10);
    });

    $(this.room.state).listen("draw", () => this.drawGame());
    $(this.room.state).listen("winner", (sessionId) => {
      console.log('🏆 Winner detected from server:', sessionId)
      this.showWinner(sessionId)
    });

    $(this.room.state).onChange((changes) => {
      console.log("state.onChange =>", changes);
    });

    this.room.onError.once(() => this.emit('goto', TitleScreen));
  }

  transitionIn () {
    tweener.add(this.waitingText).from({ alpha: 0 }, 300, Tweener.ease.quintOut)
    return tweener.add(this.waitingText.scale).from({x: 1.5, y: 1.5}, 300, Tweener.ease.quintOut)
  }

  transitionOut () {
    if (this.board.parent) {
      tweener.add(this.board).to({ alpha: 0 }, 300, Tweener.ease.quintOut)
      return tweener.add(this.statusText).to({ y: this.statusText.y + 10, alpha: 0 }, 300, Tweener.ease.quintOut)

    } else {
      return tweener.add(this.waitingText).to({ alpha: 0 }, 300, Tweener.ease.quintOut)
    }
  }

  onJoin () {
    // not waiting anymore!
    this.removeChild(this.waitingText)

    this.board.pivot.x = this.board.width / 2
    this.board.pivot.y = this.board.height / 2
    this.board.on('select', this.onSelect.bind(this))
    this.addChild(this.board)

    this.statusText = new PIXI.Text("Your move!", {
      font: "100px JennaSue",
      fill: 0x000,
      textAlign: 'center'
    })
    this.statusText.pivot.y = this.statusText.height / 2
    this.addChild(this.statusText)

    this.onResize()
  }

  onSelect (x, y) {
    if (this.isPaused) return;
    this.room.send("action", { x: x, y: y })
  }

  checkAlmostWin(player) {
    const BOARD_SIZE = 20
    const WIN_LENGTH = 5 // Need 5 in a row to win
    
    // Check if the last move created a winning line
    if (!this.lastMove) return { status: false }
    
    const { x, y } = this.lastMove
    
    // Check 4 directions: horizontal, vertical, diagonal /, diagonal \
    const directions = [
      [1, 0],   // Horizontal
      [0, 1],   // Vertical  
      [1, 1],   // Diagonal \
      [1, -1]   // Diagonal /
    ]
    
    for (let [dx, dy] of directions) {
      let count = 1 // Count the piece just placed
      const pattern = [[y, x]]
      
      // Check in positive direction
      for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x + dx * i
        const ny = y + dy * i
        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && 
            this.localBoard[ny][nx] === player) {
          count++
          pattern.push([ny, nx])
        } else {
          break
        }
      }
      
      // Check in negative direction
      for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x - dx * i
        const ny = y - dy * i
        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && 
            this.localBoard[ny][nx] === player) {
          count++
          pattern.push([ny, nx])
        } else {
          break
        }
      }
      
      // Check if we have 5 or more in a row
      if (count >= WIN_LENGTH) {
        return { status: true, pattern }
      }
    }
    
    return { status: false }
  }

  startFPSBattle(attackingPlayer) {
    this.isPaused = true
    
    // Store the winning pattern for potential removal
    const checkResult = this.checkAlmostWin(attackingPlayer)
    this.currentWinPattern = checkResult.pattern
    
    // CRITICAL: Save lastMove for removal if attacker loses
    // Save it now before FPS battle starts
    this.savedLastMove = this.lastMove ? { ...this.lastMove } : null
    console.log('💾 Saved lastMove for potential removal:', this.savedLastMove)
    
    // Determine who is the attacker based on board moves
    // Find who made the last move that created the winning condition
    const playerIds = Array.from(this.room.state.players.keys())
    
    // Check if I am the attacker by looking at the board
    const myPlayerNumber = (this.room.sessionId === playerIds[0]) ? 1 : 2
    this.isAttacker = (myPlayerNumber === attackingPlayer)
    
    if (this.isAttacker) {
      this.room.send("startFPS", {})
      console.log("🔵 I am the ATTACKER in this FPS battle")
    } else {
      console.log("🟢 I am the DEFENDER in this FPS battle")
    }

    this.fpsBattle = new FPSBattle3D(attackingPlayer, this.room)
    this.fpsBattle.on('battleEnd', (result) => {
      this.onFPSBattleEnd(result, attackingPlayer)
    })

    this.addChild(this.fpsBattle)
  }

  onFPSBattleEnd(result, attackingPlayer) {
    console.log('🎮🎮🎮 onFPSBattleEnd called 🎮🎮🎮')
    console.log('   Result winner:', result.winner)
    console.log('   Attacking player number:', attackingPlayer)
    
    // CRITICAL: Set isPaused = false FIRST, before anything else!
    this.isPaused = false
    this.currentWinPattern = null
    console.log("✅✅✅ Game RESUMED at START of onFPSBattleEnd, isPaused =", this.isPaused)
    
    const playerIds = Array.from(this.room.state.players.keys())
    const attackerSessionId = playerIds[attackingPlayer - 1] // Get attacker's session ID
    
    console.log('🎮 FPS Battle Ended. Winner session:', result.winner)
    console.log('🎮 Attacker session:', attackerSessionId)
    console.log('🎮 My session:', this.room.sessionId)
    console.log('🎮 Am I attacker?', this.isAttacker)
    console.log('🎮 Saved lastMove:', this.savedLastMove)
    
    if (result.winner === attackerSessionId) {
      console.log("🏆 Attacker won FPS -> Game over!")
      
      // Cleanup FPS battle
      this.removeChild(this.fpsBattle)
      this.fpsBattle.destroy()
      this.fpsBattle = null
      
      // Go to EndGameScreen immediately
      // Server has already set state.winner
      this.room.leave()
      this.emit('goto', EndGameScreen, {
        won: (this.room.sessionId === result.winner)
      })
      
    } else {
      // Defender won FPS -> Attacker must remove their last move
      console.log("🛡️ Defender won FPS -> Removing attacker's last move")
      
      // Cleanup FPS battle FIRST
      this.removeChild(this.fpsBattle)
      this.fpsBattle.destroy()
      this.fpsBattle = null
      
      // Only the ATTACKER should send removeMove (they lost, so their move is removed)
      // Use savedLastMove instead of lastMove!
      if (this.isAttacker && this.savedLastMove) {
        const { x, y } = this.savedLastMove
        console.log(`📤📤📤 I am attacker, sending removeMove for (${x}, ${y})`)
        
        // Send to server to update board state and switch turn to defender
        // Server will broadcast board change, which will update both clients
        this.room.send("removeMove", { x, y })
      } else if (this.isAttacker && !this.savedLastMove) {
        console.error('❌❌❌ ERROR: Attacker but no savedLastMove!')
      } else {
        console.log('🟢 I am defender, waiting for attacker to send removeMove')
      }
      
      // DON'T manually update visual or localBoard here!
      // Let board.onChange handle it when server sends the update
      console.log("⏳ Waiting for server to send board update...")
    }
  }

  nextTurn (playerId) {
    tweener.add(this.statusText).to({
      y: Application.HEIGHT - Application.MARGIN + 10,
      alpha: 0
    }, 200, Tweener.ease.quintOut).then(() => {

      if (playerId == this.room.sessionId) {
        this.statusText.text = "Your move!"

      } else {
        this.statusText.text = "Opponent's turn..."
      }

      this.statusText.x = Application.WIDTH / 2 - this.statusText.width / 2

      tweener.add(this.statusText).to({
        y: Application.HEIGHT - Application.MARGIN,
        alpha: 1
      }, 200, Tweener.ease.quintOut)

    })
  }

  drawGame () {
    this.room.leave()
    this.emit('goto', EndGameScreen, { draw: true })
  }

  showWinner (sessionId) {
    console.log('🏆 showWinner called with sessionId:', sessionId)
    console.log('🏆 My sessionId:', this.room.sessionId)
    
    // Simply go to EndGameScreen
    // Winner is only set by server AFTER attacker wins FPS
    this.room.leave()
    this.emit('goto', EndGameScreen, {
      won: (this.room.sessionId == sessionId)
    })
  }

  onResize () {
    this.waitingText.x = Application.WIDTH / 2
    this.waitingText.y = Application.HEIGHT / 2

    if (this.board.parent) {
      var margin = Application.HEIGHT / 100 * 6

      this.board.x = Application.WIDTH / 2
      this.board.y = Application.HEIGHT / 2

      this.statusText.x = Application.WIDTH / 2 - this.statusText.width / 2
      this.statusText.y = Application.HEIGHT - margin
    }
  }

  onDispose () {
  }

}
