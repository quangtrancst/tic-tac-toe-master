---
noteId: "5720c500ab8911f0b8a01b9f6257afb2"
tags: []

---

# 🐛 FPS Battle Network Debug - Không nhận được opponent updates

## Vấn đề phát hiện

Qua phân tích console logs, tôi phát hiện:

### ❌ Những gì KHÔNG thấy trong console:
1. **"📤 Sent position:"** - Message KHÔNG được gửi đến server!
2. **"📡 Received fpsUpdate from:"** - KHÔNG nhận message từ server!
3. **"⚠️ Room not connected"** - KHÔNG có warning về connection!

### ✅ Những gì THẤY:
1. "🎮 Game started!" ✅
2. "✅ GIANT CUBE created!" ✅
3. "Distance from camera: 20.06m" ✅
4. "Opponent Debug: ▶︎ Object" (nhưng position KHÔNG update!)

## 🔍 Root Cause

**Vấn đề:** `update()` loop CHẠY nhưng **KHÔNG gửi message lên server!**

**Lý do có thể:**
1. `room.connection` undefined → check bị fail
2. `room.send()` không work với Colyseus v0.16
3. Update loop bị pause khi không lock mouse

## ✅ Các sửa đổi mới

### 1. Server Logging
Thêm log trong `handleFPSMove()`:
```typescript
console.log(`[SERVER] Received fpsMove from ${client.sessionId}`);
console.log(`[SERVER] Broadcasted fpsUpdate to other players`);
```

### 2. Client Networking Debug
```javascript
// Trong setupNetworking():
console.log('🔌 Setting up networking listeners...')
console.log('🔌 My session ID:', this.room.sessionId)
console.log('🔌 Opponent session ID:', this.opponentSessionId)

// Trong onMessage:
console.log('📡 Received fpsUpdate from:', data.playerId)
console.log('📡 Is from opponent?', data.playerId !== this.room.sessionId)
```

### 3. Connection Status Check
```javascript
// Frame 6 (sau 0.1s):
console.log('🔌 Room connection status:', this.room.connection)
console.log('🔌 Room state:', this.room.state ? 'exists' : 'undefined')
```

### 4. Xóa điều kiện `room.connection`
```javascript
// TRƯỚC:
if (this.room && this.room.connection) { ... }

// SAU:
if (this.room) { ... } // Không check connection nữa
```

## 🧪 Test Plan

### Bước 1: Restart tất cả
```bash
# Terminal 1 - Server
cd server
npm start

# Terminal 2 - Client
cd javascript-pixi
npm start
```

### Bước 2: Mở 2 browser tabs
1. Tab 1: `localhost:2567`
2. Tab 2: `localhost:2567` (incognito hoặc browser khác)

### Bước 3: Trigger FPS Battle
- Chơi tic-tac-toe đến khi có 3 ô liên tiếp

### Bước 4: Xem Console Logs

**Server console NÊN thấy:**
```
[SERVER] Received fpsMove from tUwsGSRA8: x=-20, y=1.6, z=0
[SERVER] Broadcasted fpsUpdate to other players
[SERVER] Received fpsMove from wMy3DdmLa: x=20, y=1.6, z=0
[SERVER] Broadcasted fpsUpdate to other players
```

**Client console NÊN thấy:**
```
🔌 Setting up networking listeners...
🔌 My session ID: tUwsGSRA8
🔌 Opponent session ID: wMy3DdmLa
📤 Sending initial position...
✅ Initial position sent!
🔌 Room connection status: [object]
🔌 Room state: exists
📤 Sent position: -20 1.6 0
📡 Received fpsUpdate from: wMy3DdmLa
📡 Is from opponent? true
📡 Updating opponent to X: 20 Y: 1.6 Z: 0
📡 Opponent mesh updated! Distance from me: 40.00 m
👁️ Opponent mesh visible: true
```

## 🎯 Expected Result

Sau khi fix:
- ✅ Thấy **log gửi/nhận message** trong console
- ✅ Thấy **cube magenta 10x10x10m** ở vị trí opponent
- ✅ Cube di chuyển khi opponent di chuyển
- ✅ HP bar update khi bắn trúng

## 🔧 Nếu vẫn lỗi

### Nếu Server KHÔNG log "Received fpsMove":
→ Message không đến server
→ Check: `room.send()` có work không?
→ Thử: `this.room.send('fpsMove', {...})` trong console

### Nếu Server LOG nhưng Client KHÔNG nhận:
→ Broadcast không work
→ Check: `this.room.onMessage('fpsUpdate')` có được setup không?
→ Check: Event listener có bị override không?

### Nếu CẢ HAI đều log NHƯNG vẫn không thấy opponent:
→ Mesh rendering issue
→ Check: Camera position, frustum culling, render order
→ Thử: Di chuyển camera xung quanh (W/A/S/D)

## 💡 Tips

1. **Mở DevTools trước khi chơi** để không miss log
2. **Filter console** bằng keywords: "📡", "📤", "[SERVER]"
3. **Check Network tab** → WS → xem messages qua lại
4. **Dùng 2 browsers khác nhau** (Chrome + Firefox) để tránh session conflict

## 📝 Notes

- Colyseus v0.16 có thể không có `room.connection` property
- `room.send()` là async - không cần await
- Message rate: 10/s = safe cho WebSocket
- Opponent mesh: 10x10x10m magenta at opponent position + 5m height
