---
noteId: "7d2a4ef0ab3011f0a56f3ff44b191506"
tags: []

---

# 🎮 Tic-Tac-Toe FPS Battle - Hướng dẫn đầy đủ

## 📋 Tổng quan

Game Tic-Tac-Toe đã được nâng cấp với **FPS Battle Mode**! Khi có người chơi sắp thắng (đánh được 2 ô liên tiếp), game sẽ chuyển sang chế độ bắn súng để quyết định kết quả.

---

## 🎯 Cơ chế game

### Flow cơ bản:
1. **Chơi Tic-Tac-Toe** bình thường
2. **Khi có người đánh 2 ô liên tiếp** → Kích hoạt FPS Battle
3. **FPS Battle bắt đầu**:
   - Countdown 3 giây
   - 2 players xuất hiện ở 2 bên map
   - Bắn nhau cho đến khi có người chết (HP = 0)
4. **Kết quả**:
   - **Attacker thắng** → Giữ nguyên → Thắng game Tic-Tac-Toe
   - **Defender thắng** → Xóa nước đi cuối của Attacker → Tiếp tục chơi

---

## 🎮 Controls (FPS Battle)

### Player 1 (X):
- **Di chuyển**: `W` (lên), `A` (trái), `S` (xuống), `D` (phải)
- **Bắn**: `SPACE`
- **Màu**: 🔵 Xanh dương

### Player 2 (O):
- **Di chuyển**: `Arrow Keys` (↑ ↓ ← →)
- **Bắn**: `ENTER`
- **Màu**: 🔴 Đỏ

---

## ✨ Tính năng đầy đủ

### 1. **Hệ thống Combat**
- ❤️ **HP**: 100 HP mỗi player
- 💥 **Damage**: 20 HP/viên đạn (40 HP với power-up)
- 🔫 **Cooldown**: 0.5 giây giữa các phát bắn
- 🎯 **Auto-aim**: Nhân vật tự động ngắm về đối thủ

### 2. **Map & Obstacles**
- 🗺️ Map 800x600 với grid pattern
- 🧱 **11 chướng ngại vật** để ẩn náu
- 🚫 Đạn và nhân vật không đi xuyên tường

### 3. **Power-ups System** ⭐
Xuất hiện ngẫu nhiên trên map, tồn tại 10 giây:

#### ❤️ Health Power-up (Màu xanh lá)
- Hồi +30 HP
- Icon: ❤️

#### ⚡ Speed Power-up (Màu cyan)
- Tăng tốc độ di chuyển x1.5
- Thời gian: 10 giây
- Icon: ⚡

#### 🔥 Damage Power-up (Màu cam)
- Tăng damage lên 40 HP/viên
- Thời gian: 10 giây
- Icon: 🔥

### 4. **Visual Effects** 💫
- ✨ **Particle effects** khi:
  - Bắn đạn (particles vàng)
  - Trúng đạn (particles đỏ)
  - Đạn trúng tường (particles cam)
  - Nhặt power-up (particles xanh)
  - Chết (explosion lớn)
- 🎨 **Animations**:
  - Health bar giảm dần
  - Flash effect khi bị bắn
  - Power-up xoay và lơ lửng
  - Countdown animation

### 5. **Sound Effects** 🔊
Sử dụng Web Audio API:
- 🔫 **Shoot**: Âm thanh súng (square wave, 400Hz)
- 💥 **Hit**: Âm thanh trúng đích (sawtooth wave, 150Hz)
- ⭐ **Power-up**: Âm thanh nhặt đồ (sine wave, 200-800Hz)
- ☠️ **Death**: Âm thanh chết (sawtooth wave, 400-50Hz)

---

## 🚀 Cách chạy game

### Terminal 1: Server
```bash
cd /Users/phanthienan/Documents/demo-tic-tac-toe-master
npm start
```

### Terminal 2: Client
```bash
cd /Users/phanthienan/Documents/demo-tic-tac-toe-master/javascript-pixi
npm install  # Chỉ chạy lần đầu
npm start
```

### Truy cập:
- 🎮 **Game**: http://localhost:3000
- 🔧 **Server Debug**: http://localhost:2567

---

## 📁 Files đã thêm/sửa

### ✅ Files mới:
1. **`javascript-pixi/src/components/FPSBattle.js`** (~700 lines)
   - Class `ParticleEmitter`: Hệ thống particle
   - Class `SoundManager`: Quản lý âm thanh
   - Class `PowerUp`: Power-ups system
   - Class `Player`: Nhân vật với HP, movement, shooting
   - Class `Bullet`: Đạn với collision
   - Class `Obstacle`: Chướng ngại vật
   - Class `FPSBattle`: Main game loop

### ✅ Files đã sửa:
2. **`javascript-pixi/src/components/Board.js`**
   - Đã có method `remove(x, y)` để xóa nước đi

3. **`javascript-pixi/src/screens/GameScreen.js`**
   - Import `FPSBattle`
   - Thêm `localBoard` tracking
   - Method `checkAlmostWin()`: Phát hiện sắp thắng
   - Method `startFPSBattle()`: Khởi động FPS
   - Method `onFPSBattleEnd()`: Xử lý kết quả

4. **`server/src/rooms/tictactoe.ts`**
   - Thêm handler `removeMove`: Xóa nước đi từ server

---

## 🎲 Chiến thuật chơi

### Trong Tic-Tac-Toe:
- 🎯 Cố gắng tạo 2 ô liên tiếp để kích hoạt FPS Battle
- 🛡️ Ngăn đối thủ tạo 2 ô liên tiếp

### Trong FPS Battle:
- 🏃 **Di chuyển liên tục** để tránh đạn
- 🧱 **Dùng tường** để ẩn náu và phục kích
- ⭐ **Thu thập power-ups** để lợi thế
- 🎯 **Timing**: Chờ đối thủ reload (0.5s cooldown)
- 💪 **Aggro hoặc Defend**:
  - Attacker: Nên chơi aggressive để giữ chiến thắng
  - Defender: Có thể chơi defensive, chỉ cần hạ gục attacker

---

## 🐛 Troubleshooting

### Game không chạy?
```bash
# Kill processes cũ
killall node

# Restart server
cd /Users/phanthienan/Documents/demo-tic-tac-toe-master
npm start

# Restart client (terminal mới)
cd /Users/phanthienan/Documents/demo-tic-tac-toe-master/javascript-pixi
npm start
```

### FPS Battle không kích hoạt?
- Kiểm tra console (F12) xem có lỗi không
- Đảm bảo đã đánh đúng 2 ô liên tiếp
- Refresh page và thử lại

### Không nghe thấy âm thanh?
- Web Audio API cần user interaction
- Click vào trang web trước khi chơi
- Kiểm tra volume trình duyệt

---

## 🎨 Customization

### Thay đổi damage:
```javascript
// FPSBattle.js, line ~230
this.damage = 20  // Đổi thành 30, 40, etc.
```

### Thay đổi tốc độ:
```javascript
// FPSBattle.js, line ~228
this.speed = 3  // Đổi thành 4, 5 để di chuyển nhanh hơn
```

### Thay đổi thời gian power-up:
```javascript
// FPSBattle.js, line ~270
this.powerups.speed = Date.now() + 10000  // 10 giây -> đổi thành 15000 (15s)
```

### Thay đổi số lượng chướng ngại vật:
```javascript
// FPSBattle.js, line ~642-653
// Thêm/bớt object trong obstacleData array
```

---

## 🏆 Credits

- **Original Game**: Tic-Tac-Toe Colyseus Demo
- **FPS Battle**: Phát triển mới với PixiJS
- **Inspiration**: FPS Chess game
- **Framework**: PixiJS + Colyseus
- **Sound**: Web Audio API

---

## 📝 Notes

- Game hỗ trợ 2 players multiplayer qua Colyseus
- FPS Battle chạy local trên client, kết quả sync về server
- Tất cả tính năng được optimize cho performance 60 FPS
- Compatible với Chrome, Firefox, Safari mới nhất

**Chúc bạn chơi vui vẻ!** 🎮🎯🔥
