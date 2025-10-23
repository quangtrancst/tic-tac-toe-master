import { Room, Delayed, Client } from 'colyseus';
import { type, Schema, MapSchema, ArraySchema } from '@colyseus/schema';

const TURN_TIMEOUT = 10
const BOARD_WIDTH = 20; // Changed from 3 to 20

class State extends Schema {
  @type("string") currentTurn: string;
  @type({ map: "boolean" }) players = new MapSchema<boolean>();
  @type(["number"]) board: ArraySchema<number>;
  @type("string") winner: string;
  @type("boolean") draw: boolean;
  
  constructor() {
    super();
    // Initialize 20x20 board (400 cells) with all zeros
    this.board = new ArraySchema<number>(...Array(BOARD_WIDTH * BOARD_WIDTH).fill(0));
  }
}

export class TicTacToe extends Room {
  state = new State();
  maxClients = 2;
  randomMoveTimeout: Delayed;
  fpsPlayers: Map<string, any> = new Map();
  fpsAttackingPlayer: string = null; 

  onCreate () {
    console.log('🎮 [SERVER] Room created!')
    this.onMessage("action", (client, message) => this.playerAction(client, message));
    this.onMessage("removeMove", (client, message) => this.removeMove(client, message));
    this.onMessage("startFPS", (client, message) => this.handleStartFPS(client, message));
    this.onMessage("fpsMove", (client, message) => this.handleFPSMove(client, message));
    this.onMessage("fpsShoot", (client, message) => this.handleFPSShoot(client, message));
  }

  onJoin (client: Client) {
    console.log(`👤 [SERVER] Client joined: ${client.sessionId}`)
    this.state.players.set(client.sessionId, true);
    console.log(`   Total players: ${this.state.players.size}`)

    if (this.state.players.size === 2) {
      this.state.currentTurn = client.sessionId;
      this.setAutoMoveTimeout();

      // lock this room for new users
      this.lock();
    }
  }

  playerAction (client: Client, data: any) {
    if (this.state.winner || this.state.draw) {
      return false;
    }

    if (client.sessionId === this.state.currentTurn) {
      const playerIds = Array.from(this.state.players.keys());

      const index = data.x + BOARD_WIDTH * data.y;

      if (this.state.board[index] === 0) {
        const move = (client.sessionId === playerIds[0]) ? 1 : 2;
        this.state.board[index] = move;

        if (this.checkWin(data.x, data.y, move)) {
          // CRITICAL: Don't set winner yet! Let FPS battle decide.
          // Winner will be set in handleFPSShoot when attacker wins FPS
          console.log(`[SERVER] Player ${client.sessionId} has 5 in a row! Starting FPS battle...`);
          // DO NOT: this.state.winner = client.sessionId;

        } else if (this.checkBoardComplete()) {
          this.state.draw = true;

        } else {
          // switch turn
          const otherPlayerSessionId = (client.sessionId === playerIds[0]) ? playerIds[1] : playerIds[0];

          this.state.currentTurn = otherPlayerSessionId;

          this.setAutoMoveTimeout();
        }

      }
    }
  }

  removeMove (client: Client, data: any) {
    // Remove move from board (used when defender wins FPS battle)
    // client = attacker (who lost FPS and sent removeMove)
    const index = data.x + BOARD_WIDTH * data.y;
    
    console.log(`[SERVER] removeMove called by ${client.sessionId}`);
    console.log(`[SERVER] Removing move at (${data.x}, ${data.y}), index: ${index}`);
    console.log(`[SERVER] Board value BEFORE: ${this.state.board[index]}`);
    
    // Set to 0 to remove
    this.state.board[index] = 0;
    
    console.log(`[SERVER] Board value AFTER: ${this.state.board[index]}`);
    
    // Switch turn to THE OTHER PLAYER (defender who won FPS)
    // client is the attacker, so we need to switch to the other player
    const playerIds = Array.from(this.state.players.keys());
    const defenderSessionId = playerIds.find(id => id !== client.sessionId);
    
    const oldTurn = this.state.currentTurn;
    this.state.currentTurn = defenderSessionId;
    
    console.log(`[SERVER] Turn switched from ${oldTurn} to ${defenderSessionId}`);
    console.log(`[SERVER] ✅ removeMove complete`);
    
    // Set timeout for next turn
    this.setAutoMoveTimeout();
  }

  handleStartFPS(client: Client, data: any) {
    // Track attacking player for FPS Battle
    this.fpsAttackingPlayer = client.sessionId;
    
    // CRITICAL: Clear auto-move timeout during FPS battle
    // Players are actively playing FPS, don't auto-play caro
    if (this.randomMoveTimeout) {
      console.log('[SERVER] FPS Battle started - clearing auto-move timeout');
      this.randomMoveTimeout.clear();
      this.randomMoveTimeout = null;
    }
  }

  handleFPSMove (client: Client, data: any) {
    // Store player FPS state
    this.fpsPlayers.set(client.sessionId, {
      x: data.x,
      y: data.y,
      z: data.z,
      rotation: data.rotation,
      hp: data.hp
    });

    console.log(`[SERVER] Received fpsMove from ${client.sessionId}: x=${data.x}, y=${data.y}, z=${data.z}`);

    // Broadcast to other players
    const broadcastData = {
      playerId: client.sessionId,
      x: data.x,
      y: data.y,
      z: data.z,
      rotation: data.rotation,
      hp: data.hp
    };
    
    console.log(`[SERVER] Broadcasting fpsUpdate:`, JSON.stringify(broadcastData));
    
    // Log all connected clients BEFORE broadcast
    const allClients = Array.from(this.clients);
    console.log(`[SERVER] Broadcasting to ${allClients.length} total clients`);
    
    // Send to each client individually to ensure delivery
    allClients.forEach((targetClient) => {
      if (targetClient.sessionId !== client.sessionId) {
        try {
          targetClient.send('fpsUpdate', broadcastData);
          console.log(`  ✅ Sent to ${targetClient.sessionId}`);
        } catch (e) {
          console.error(`  ❌ Failed to send to ${targetClient.sessionId}:`, e.message);
        }
      }
    });
    
    console.log(`[SERVER] Broadcast complete!`);
  }

  handleFPSShoot (client: Client, data: any) {
    if (data.hit && data.targetId) {
      const targetState = this.fpsPlayers.get(data.targetId);
      if (targetState) {
        // Apply damage
        targetState.hp -= 20;
        this.fpsPlayers.set(data.targetId, targetState);

        // Notify target
        this.broadcast('fpsHit', {
          targetId: data.targetId,
          newHp: targetState.hp
        });

        // Check if target died
        if (targetState.hp <= 0) {
          // Winner is the shooter
          const winnerId = client.sessionId;
          
          console.log(`[SERVER] FPS Battle ended. Winner: ${winnerId}, Attacker: ${this.fpsAttackingPlayer}`);
          
          // If attacker won FPS -> they win the entire game
          if (winnerId === this.fpsAttackingPlayer) {
            console.log('[SERVER] Attacker won FPS -> Setting game winner');
            this.state.winner = winnerId;
          } else {
            console.log('[SERVER] Defender won FPS -> Game continues, attacker must remove move');
          }
          
          this.broadcast('fpsBattleEnd', {
            winner: winnerId
          });
          
          // Clear FPS state
          this.fpsPlayers.clear();
          this.fpsAttackingPlayer = null;
        }
      }
    }
  }

  setAutoMoveTimeout() {
    if (this.randomMoveTimeout) {
      this.randomMoveTimeout.clear();
    }

    this.randomMoveTimeout = this.clock.setTimeout(() => this.doRandomMove(), TURN_TIMEOUT * 1000);
  }

  checkBoardComplete () {
    return this.state.board
      .filter(item => item === 0)
      .length === 0;
  }

  doRandomMove () {
    const sessionId = this.state.currentTurn;
    for (let x=0; x<BOARD_WIDTH; x++) {
      for (let y=0; y<BOARD_WIDTH; y++) {
        const index = x + BOARD_WIDTH * y;
        if (this.state.board[index] === 0) {
          this.playerAction({ sessionId } as Client, { x, y });
          return;
        }
      }
    }
  }

  checkWin (x, y, move) {
    const board = this.state.board;
    const WIN_LENGTH = 5; // Need 5 in a row to win
    
    // Check 4 directions: horizontal, vertical, diagonal /, diagonal \
    const directions = [
      [1, 0],   // Horizontal
      [0, 1],   // Vertical
      [1, 1],   // Diagonal \
      [1, -1]   // Diagonal /
    ];
    
    for (const [dx, dy] of directions) {
      let count = 1; // Count the piece just placed
      
      // Check in positive direction
      for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x + dx * i;
        const ny = y + dy * i;
        if (nx >= 0 && nx < BOARD_WIDTH && ny >= 0 && ny < BOARD_WIDTH) {
          const index = nx + BOARD_WIDTH * ny;
          if (board[index] === move) {
            count++;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      
      // Check in negative direction
      for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x - dx * i;
        const ny = y - dy * i;
        if (nx >= 0 && nx < BOARD_WIDTH && ny >= 0 && ny < BOARD_WIDTH) {
          const index = nx + BOARD_WIDTH * ny;
          if (board[index] === move) {
            count++;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      
      // Check if we have 5 or more in a row
      if (count >= WIN_LENGTH) {
        return true;
      }
    }
    
    return false;
  }

  onLeave (client) {
    this.state.players.delete(client.sessionId);

    if (this.randomMoveTimeout) {
      this.randomMoveTimeout.clear()
    }

    let remainingPlayerIds = Array.from(this.state.players.keys());
    if (!this.state.winner && !this.state.draw && remainingPlayerIds.length > 0) {
      this.state.winner = remainingPlayerIds[0]
    }
  }

}

