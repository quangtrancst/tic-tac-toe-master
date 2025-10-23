import * as PIXI from 'pixi.js'

export default class Board extends PIXI.Container {

  constructor () {
    super()

    const BOARD_SIZE = 20
    this.cellSize = 30 // Smaller cells for 20x20 board
    this.boardSize = BOARD_SIZE

    // Draw grid lines instead of using background image
    const graphics = new PIXI.Graphics()
    graphics.lineStyle(1, 0x000000, 0.3)
    
    // Draw vertical lines
    for (let i = 0; i <= BOARD_SIZE; i++) {
      graphics.moveTo(i * this.cellSize, 0)
      graphics.lineTo(i * this.cellSize, BOARD_SIZE * this.cellSize)
    }
    
    // Draw horizontal lines
    for (let i = 0; i <= BOARD_SIZE; i++) {
      graphics.moveTo(0, i * this.cellSize)
      graphics.lineTo(BOARD_SIZE * this.cellSize, i * this.cellSize)
    }
    
    this.addChild(graphics)

    // Create interactive slots
    let slot = new PIXI.Graphics()
    slot.beginFill(0x000000, 0.0)
    slot.drawRect(0, 0, this.cellSize, this.cellSize)

    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        let s = slot.clone()
        s.x = x * this.cellSize
        s.y = y * this.cellSize
        s.interactive = true
        s.on('click', this.onSelect.bind(this, x, y))
        s.on('touchend', this.onSelect.bind(this, x, y))
        this.addChild(s)
      }
    }
  }

  set (x, y, value) {
    var label = "";

    if (value === 1) {
      label = "X";

    } else if (value === 2) {
      label = "O"
    }

    var move = new PIXI.Text(label, {
      font: (this.cellSize - 5) + "px JennaSue", 
      fill: '#000', 
      textAlign: 'center'
    })
    
    move.pivot.x = move.width / 2
    move.pivot.y = move.height / 2
    move.x = (x * this.cellSize) + (this.cellSize / 2)
    move.y = (y * this.cellSize) + (this.cellSize / 2)

    // Store position for removal
    move._boardX = x
    move._boardY = y

    this.addChild(move)
    tweener.add(move).from({ alpha: 0 }, 300, Tweener.ease.quintOut)
    tweener.add(move.scale).from({x: 2, y: 2}, 500, Tweener.ease.quintOut)
  }

  remove (x, y) {
    // Find and remove the move at position (x, y)
    for (let i = this.children.length - 1; i >= 0; i--) {
      const child = this.children[i]
      if (child._boardX === x && child._boardY === y) {
        tweener.add(child).to({ alpha: 0 }, 300, Tweener.ease.quintIn)
        tweener.add(child.scale).to({ x: 0, y: 0 }, 300, Tweener.ease.quintIn)
        setTimeout(() => {
          this.removeChild(child)
        }, 300)
        break
      }
    }
  }

  onSelect (x, y) {
    console.log(x, y)
    this.emit('select', x, y)
  }

}
