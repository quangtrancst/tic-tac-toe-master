---
noteId: "0db17140ab8811f0b8a01b9f6257afb2"
tags: []

---

# FPS Battle Debug - Các thay đổi để fix vấn đề không thấy opponent

## 🐛 Vấn đề
Players không thể nhìn thấy nhau trong FPS Battle mode, mặc dù:
- Console log cho thấy opponent mesh đã được tạo
- Distance giữa 2 players là ~40m (đúng)
- Position được sync qua server

## ✅ Các sửa đổi đã thực hiện

### 1. Đơn giản hóa Opponent Mesh
**Trước:** Mesh phức tạp với nhiều parts (debug marker, body, head, HP bar)
**Sau:** CHỈ MỘT CUBE KHỔNG LỒ 10x10x10m màu MAGENTA (0xff00ff)

```javascript
// Lý do: Đơn giản = dễ debug, loại bỏ các vấn đề về frustum culling, render order
const geometry = new THREE.BoxGeometry(10, 10, 10)
const material = new THREE.MeshBasicMaterial({ color: 0xff00ff })
```

### 2. Thêm Debug Helpers
- ✅ **GridHelper:** Lưới 100x100m để visualize không gian
- ✅ **AxesHelper:** Trục tọa độ (Red=X, Green=Y, Blue=Z)
- ✅ **ArrowHelper:** Mũi tên vàng chỉ hướng camera đang nhìn

### 3. Force Visibility mỗi frame
```javascript
if (this.opponentData.mesh) {
  this.opponentData.mesh.visible = true
}
```

### 4. Fix Camera Setup
- Tăng FOV: 75° → 90° (nhìn rộng hơn)
- Set rotation order = 'YXZ' ngay từ đầu
- Log camera direction vector

### 5. Enhanced Console Logging
Mỗi giây log:
- 👁️ Opponent mesh visible status
- 📤 Player position sent to server
- 🔍 Detailed mesh info (position, distance, in scene, etc.)

## 🎮 Cách test

1. **Reload cả 2 browser tabs**
2. **Chơi tic-tac-toe cho đến khi trigger FPS Battle**
3. **Click vào màn hình để lock mouse (pointer lock)**

### Điều bạn NÊN thấy:
- 🟣 **CUBE MAGENTA KHỔNG LỒ** (10m x 10m) ở vị trí đối thủ
- 🟢 **Lưới màu xám** trên ground
- 🎯 **Trục tọa độ** ở center (0,0,0)
- 🟡 **Mũi tên vàng** chỉ hướng bạn đang nhìn

### Console logs quan trọng:
```
✅ GIANT CUBE created!
   Cube position X: 20 Y: 6.6 Z: 0
   Distance from camera: 40.00 meters
🔧 Added grid and axes helpers for debugging
🎯 Added arrow helper showing camera direction
🔍 Scene children count: [số lượng]
🔍 Opponent mesh is in scene? true
👁️ Opponent mesh visible: true
```

## 🔍 Nếu vẫn không thấy

### Kiểm tra Console:
1. **"Opponent mesh is in scene? true"** - Nếu false → mesh không được add vào scene
2. **"Mesh visible: true"** - Nếu false → bị ẩn
3. **"Distance from camera: XX.XXm"** - Nếu > 500m → ngoài far plane

### Kiểm tra trong game:
1. Có thấy **lưới ground** không? → Renderer hoạt động
2. Có thấy **trục tọa độ** không? → Scene đang render
3. Có thấy **mũi tên vàng** không? → Camera direction helper

### Camera rotation:
- **Player 1** (spawn X=-20): Rotation Y = 0° (nhìn về phía +X, bên phải)
- **Player 2** (spawn X=+20): Rotation Y = 180° (nhìn về phía -X, bên trái)

## 📝 Notes

- Opponent mesh giờ đơn giản hơn NHIỀU → dễ debug
- MeshBasicMaterial không bị ảnh hưởng bởi lighting
- frustumCulled = false → luôn render dù camera không nhìn thẳng
- renderOrder = 9999 → render trên tất cả objects khác

## 🔧 Next Steps nếu vẫn lỗi

Nếu vẫn không thấy cube magenta sau những thay đổi này, vấn đề có thể là:
1. **WebGL context bị lỗi** → Check browser console cho WebGL errors
2. **Renderer không được mount đúng** → Kiểm tra DOM
3. **PixiJS conflict với Three.js** → Kiểm tra z-index và rendering order
