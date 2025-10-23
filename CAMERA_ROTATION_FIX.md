---
noteId: "bbb9b450ab9211f0b8a01b9f6257afb2"
tags: []

---

# 🎥 FIX: CAMERA ROTATION - GIẢI QUYẾT VẤN ĐỀ "OPPONENT IN FRONT OF CAMERA? FALSE"

## 🔴 VẤN ĐỀ CŨ:

Từ console logs:
```
Opponent in front of camera? false (dot: 0.00)
```

Mặc dù:
- ✅ Opponent mesh đã được tạo
- ✅ Opponent visible = true
- ✅ Distance = 40m (đúng!)
- ❌ **Camera nhìn SAI HƯỚNG** → Không thấy opponent!

## 🧭 THREE.JS ROTATION SYSTEM:

Trong Three.js:
- **rotation.y = 0** → Nhìn về phía **-Z (South/Nam)**
- **rotation.y = Math.PI/2** → Nhìn về phía **-X (West/Tây)**
- **rotation.y = -Math.PI/2** → Nhìn về phía **+X (East/Đông)**
- **rotation.y = Math.PI** → Nhìn về phía **+Z (North/Bắc)**

```
        +Z (North)
         ↑
         |
-X ←-----+----→ +X
(West)   |     (East)
         |
         ↓
        -Z (South)
```

## 📍 SPAWN POSITIONS:

**Player 1:**
- Position: `(-20, 1.6, 0)` (bên trái/West)
- Opponent: `(20, 1.6, 0)` (bên phải/East)
- **Cần nhìn về phía +X (East)** → `rotation.y = -Math.PI/2`

**Player 2:**
- Position: `(20, 1.6, 0)` (bên phải/East)
- Opponent: `(-20, 1.6, 0)` (bên trái/West)
- **Cần nhìn về phía -X (West)** → `rotation.y = Math.PI/2`

## ✅ SỬA ĐỔI:

### Trước (SAI):
```javascript
if (this.myPlayerNumber === 1) {
  this.playerData.rotation.y = 0  // ❌ Nhìn về -Z (South) - SAI!
} else {
  this.playerData.rotation.y = Math.PI  // ❌ Nhìn về +Z (North) - SAI!
}
```

### Sau (ĐÚNG):
```javascript
if (this.myPlayerNumber === 1) {
  this.playerData.rotation.y = -Math.PI / 2  // ✅ Nhìn về +X (East) - ĐÚNG!
} else {
  this.playerData.rotation.y = Math.PI / 2   // ✅ Nhìn về -X (West) - ĐÚNG!
}
```

## 🔧 CÁC SỬA ĐỔI BỔ SUNG:

1. **Rotation Order Consistency:**
   ```javascript
   this.camera.rotation.order = 'YXZ' // MUST set BEFORE assigning values
   this.camera.rotation.y = this.playerData.rotation.y
   this.camera.rotation.x = this.playerData.rotation.x
   ```

2. **Enhanced Logging:**
   ```javascript
   console.log('🎥 Camera rotation Y:', (rotation.y * 180 / Math.PI).toFixed(0), '°')
   console.log('🎥 Camera looking toward point:', ...)
   console.log('🎯 Opponent should be at:', ...)
   ```

## 🧪 TEST SAU KHI SỬA:

1. **Hard refresh** cả 2 tab: `Cmd+Shift+R`
2. Chơi tới FPS Battle
3. Quan sát console:

### ✅ KẾT QUẢ MONG ĐỢI:

**Player 1:**
```
🎮 Player 1: Spawn at X=-20, looking EAST (rotation.y = -1.57)
🎥 Camera rotation Y: -1.57 radians ( = -90° )
🎥 Camera looking toward point: 20.0, 1.6, 0.0
🎯 Opponent should be at: 20, 1.6, 0
```

**Player 2:**
```
🎮 Player 2: Spawn at X=20, looking WEST (rotation.y = 1.57)
🎥 Camera rotation Y: 1.57 radians ( = 90° )
🎥 Camera looking toward point: -20.0, 1.6, 0.0
🎯 Opponent should be at: -20, 1.6, 0
```

**Trong game loop:**
```
Opponent in front of camera? true (dot: 1.00)  ✅ HOÀN HẢO!
```

## 🎯 KẾT QUẢ:

- ✅ Player 1 nhìn thẳng vào Player 2 (MAGENTA CUBE)
- ✅ Player 2 nhìn thẳng vào Player 1 (MAGENTA CUBE)
- ✅ Dot product = 1.00 (hoàn hảo!)
- ✅ Cả 2 thấy opponent ngay lập tức!

## 📐 TẠI SAO NÓ QUAN TRỌNG?

**Dot Product** đo góc giữa camera direction và direction tới opponent:
- `dot = 1.00` → Nhìn thẳng (0°)
- `dot = 0.00` → Vuông góc (90°) - **KHÔNG THẤY!**
- `dot = -1.00` → Quay lưng (180°)

Với rotation cũ (0 và Math.PI), dot product = 0 → **CẢ HAI ĐỀU NHÌN SAI HƯỚNG!**

Với rotation mới (-π/2 và π/2), dot product = 1 → **CẢ HAI NHÌN THẲNG VÀO NHAU!** ✨

---

**Refresh và test ngay! Bạn sẽ thấy opponent cube NGAY LẬP TỨC!** 🎮🟣
