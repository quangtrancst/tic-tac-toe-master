---
noteId: "162cde20aba811f0839a59f4f96aa01b"
tags: []

---

# FPS Battle - Connection State Fix

## Vấn đề ban đầu
- Cả 2 player đã kết nối với server thành công
- Server log hiển thị đúng 2 clients: `Vpn6nO2cf` và `5A4oN6_P1`
- **NHƯNG**: Player không thấy được đối thủ trong FPS Battle 3D
- Console log hiển thị lỗi: `CANNOT SEND - Connection not ready!`

## Nguyên nhân
Khi FPS Battle 3D được khởi tạo, **WebSocket connection đang ở trạng thái không ổn định**:
- Connection có thể đang ở trạng thái `CONNECTING` (0) thay vì `OPEN` (1)
- Connection có thể đang ở trạng thái `CLOSING` (2) hoặc `CLOSED` (3)
- Code cũ không kiểm tra WebSocket.readyState một cách chính xác

## Các thay đổi đã thực hiện

### 1. Kiểm tra Connection State khi khởi tạo
```javascript
setupNetworking() {
  console.log('🔌 Room connection state:', this.room.connection?.ws?.readyState)
  
  // Kiểm tra nếu connection KHÔNG phải OPEN
  if (!this.room.connection || this.room.connection.ws.readyState !== WebSocket.OPEN) {
    console.error('❌ Room connection is not OPEN!')
    
    // Nếu đang CONNECTING, đợi nó mở
    if (this.room.connection.ws.readyState === WebSocket.CONNECTING) {
      this.room.connection.ws.addEventListener('open', () => {
        console.log('✅ Connection opened!')
      }, { once: true })
    }
  }
}
```

### 2. Đợi Connection OPEN trước khi gửi initial position
```javascript
startGame() {
  const waitForConnectionAndSend = () => {
    const wsState = this.room.connection.ws?.readyState
    
    if (wsState === WebSocket.OPEN) {
      // Gửi position
      this.room.send('fpsMove', { ... })
    } else if (wsState === WebSocket.CONNECTING) {
      // Đợi 100ms và thử lại
      setTimeout(waitForConnectionAndSend, 100)
    }
  }
  
  setTimeout(waitForConnectionAndSend, 100)
}
```

### 3. Kiểm tra WebSocket State trong Update Loop
```javascript
update() {
  const wsState = this.room?.connection?.ws?.readyState
  const canSend = wsState === WebSocket.OPEN
  
  if (canSend) {
    this.room.send('fpsMove', { ... })
  } else {
    // Log chi tiết state
    console.error('Connection state:', {
      wsReadyState: wsState,
      wsStateName: wsState === 0 ? 'CONNECTING' : 
                   wsState === 1 ? 'OPEN' : 
                   wsState === 2 ? 'CLOSING' : 
                   wsState === 3 ? 'CLOSED' : 'UNKNOWN'
    })
  }
}
```

## WebSocket ReadyState Values
- `0` = **CONNECTING** - Connection chưa mở
- `1` = **OPEN** - Connection đã mở, có thể gửi/nhận data
- `2` = **CLOSING** - Connection đang đóng
- `3` = **CLOSED** - Connection đã đóng hoặc không thể mở

## Cách test

### 1. Restart server
```bash
cd server
npm run dev
```

### 2. Mở 2 browser windows
- Window 1: http://localhost:8080
- Window 2: http://localhost:8080

### 3. Chơi game và trigger FPS Battle
- Chơi Tic-Tac-Toe để tạo điều kiện 3-in-a-row
- Khi FPS Battle bắt đầu, mở Console (F12)

### 4. Kiểm tra Console logs

#### Console phải hiển thị:
```
✅ Connection is OPEN and ready!
✅ Connection is OPEN! Sending initial position...
✅ Initial position sent successfully!
📤 ✅ SUCCESSFULLY SENT position: -20.0 1.6 0.0
```

#### Khi nhận được opponent position:
```
📡📡📡 RECEIVED fpsUpdate from: 5A4oN6_P1
📡 ✅ OPPONENT MESH MOVED to: 20.0 1.6 0.0 | Distance: 40.0 m
```

#### Background screen phải flash:
- **YELLOW** khi gửi position thành công (mỗi giây 1 lần)
- **GREEN** khi nhận được opponent position
- **WHITE** khi opponent mesh được cập nhật

### 5. Kiểm tra visual

Bạn phải thấy:
- **GIANT MAGENTA CUBE** (10m x 10m) ở vị trí đối thủ
- HP bar màu xanh lá phía trên cube
- Cube phải luôn visible, không bị culling

## Nếu vẫn không thấy opponent

### Check 1: WebSocket State
```javascript
// Trong console của browser
console.log('WS State:', window.room?.connection?.ws?.readyState)
// Phải là 1 (OPEN)
```

### Check 2: Room ID
```javascript
console.log('Room ID:', window.room?.id)
// Phải có giá trị, không phải null/undefined
```

### Check 3: Scene Children
```javascript
// Kiểm tra có bao nhiêu objects trong scene
console.log('Scene children:', window.fpsBattle?.scene?.children?.length)
// Phải > 20 (grid, axes, trees, opponent mesh, etc.)
```

### Check 4: Opponent Mesh
```javascript
console.log('Opponent mesh:', window.fpsBattle?.opponentData?.mesh)
console.log('Opponent position:', window.fpsBattle?.opponentData?.mesh?.position)
// Phải có object, không phải null
```

## Debug Button

Trong game có button màu hồng góc trên bên trái:
```
DEBUG: Create Opponent Mesh
```

Click vào để **force tạo opponent mesh** nếu nó bị missing.

## Kết luận

Sau khi fix này, FPS Battle sẽ:
1. ✅ Đợi WebSocket connection OPEN trước khi gửi data
2. ✅ Kiểm tra connection state trước mỗi lần send
3. ✅ Log chi tiết connection state khi có lỗi
4. ✅ Flash màn hình để visualize network activity
5. ✅ Tạo GIANT opponent mesh dễ thấy (10m cube thay vì 2m)

Player sẽ thấy được opponent ngay khi vào FPS Battle!
