---
noteId: "8ea35230ab8a11f0b8a01b9f6257afb2"
tags: []

---

# 🧪 HƯỚNG DẪN TEST FPS BATTLE - BẮT BUỘC ĐỌC!

## ⚠️ VẤN ĐỀ PHÁT HIỆN

Từ console logs, tôi thấy:
- ✅ Opponent mesh được tạo thành công
- ✅ Distance = 20.06m (đúng)
- ✅ Mesh in scene, visible = true
- ❌ **renderOrder = 0** (SHOULD BE 9999!) → **Browser đang dùng CODE CŨ!**
- ❌ **KHÔNG có logs networking** → Có thể bị scroll mất

## 🔧 CÁC THAY ĐỔI MỚI

### 1. Visual Debugging
- 🟡 **Sky flash VÀNG** khi GỬI message (mỗi giây)
- 🟢 **Sky flash XANH LÁ** khi NHẬN message từ opponent
- ⏰ **Console log mỗi giây**: Frame count, positions

### 2. Console Logs Rõ Ràng Hơn
```
⏰ UPDATE LOOP RUNNING - Frame: 60
   My position: -20 1.6 0
   Opponent mesh exists? true
   Opponent position: 20 6.6 0
📤📤📤 SENT position: -20 1.6 0
📡📡📡 RECEIVED fpsUpdate from: wMy3DdmLa
```

## 🎯 HƯỚNG DẪN TEST (QUAN TRỌNG!)

### Bước 1: HARD REFRESH Browser
```
❗ CỰC KỲ QUAN TRỌNG ❗

Trên mỗi tab:
- Mac: Cmd + Shift + R
- Windows/Linux: Ctrl + Shift + R

HOẶC:
- F12 → DevTools → Network tab → Check "Disable cache" → Reload
```

### Bước 2: Mở DevTools TRƯỚC khi chơi
```
F12 hoặc Cmd/Ctrl + Option/Alt + I
```

### Bước 3: Clear Console
```
Click icon 🚫 (Clear console) hoặc Ctrl/Cmd + K
```

### Bước 4: Chơi game
1. Tab 1: Click "Play"
2. Tab 2: Click "Play" 
3. Chơi tic-tac-toe cho đến khi có 3 ô liên tiếp
4. FPS Battle sẽ bắt đầu

### Bước 5: Click vào màn hình để lock mouse
```
Click anywhere → Con trỏ sẽ biến mất → Bạn có thể nhìn xung quanh
```

## 👀 ĐIỀU BẠN SẼ THẤY (NẾU CODE MỚI)

### Visual:
- ✅ **Sky màu XANH DA TRỜI** bình thường
- ✅ **Flash VÀNG** mỗi giây (khi gửi position)
- ✅ **Flash XANH LÁ** khi nhận message từ opponent
- ✅ **CUBE MAGENTA 10x10x10m** ở vị trí opponent

### Console (mỗi giây):
```
⏰ UPDATE LOOP RUNNING - Frame: 60
   My position: -20 1.6 0
   Opponent mesh exists? true
   Opponent position: 20 6.6 0
📤📤📤 SENT position: -20 1.6 0
🔌 Room connection status: WebSocket {...}
🔌 Room state: exists
```

### Khi opponent di chuyển:
```
📡📡📡 RECEIVED fpsUpdate from: wMy3DdmLa
📡 My session ID: 04sCMCBnWU
📡 Is from opponent? true
📡 Updating opponent to X: 19.5 Y: 1.6 Z: 0.3
📡 Opponent mesh updated! Distance from me: 39.51 m
```

## ❌ ĐIỀU BẠN SẼ THẤY (NẾU VẪN CODE CŨ)

### Visual:
- ❌ Sky KHÔNG flash màu
- ❌ Không thấy cube magenta

### Console:
- ❌ Chỉ có "Opponent Debug: ▶︎ Object" (không có emoji ⏰📤📡)
- ❌ renderOrder: 0 (thay vì 9999)

→ **HARD REFRESH lại!**

## 🚨 TROUBLESHOOTING

### Vấn đề: Không thấy flash màu
**Nguyên nhân:** Code cũ vẫn đang chạy
**Giải pháp:** 
1. Hard refresh (Cmd/Ctrl + Shift + R)
2. Xóa cache browser
3. Restart server và client

### Vấn đề: Thấy flash VÀNG nhưng KHÔNG có XANH LÁ
**Nguyên nhân:** Gửi được nhưng không nhận message từ server
**Kiểm tra:**
1. Server có đang chạy không?
2. Check server terminal có log "[SERVER] Received fpsMove"?
3. Thử refresh cả 2 tabs cùng lúc

### Vấn đề: Có cả VÀNG và XANH nhưng không thấy cube
**Nguyên nhân:** Rendering issue
**Giải pháp:**
1. Di chuyển bằng W/A/S/D
2. Nhìn xung quanh bằng chuột
3. Check console: "Opponent position:" có đúng không?

### Vấn đề: Console báo lỗi
**Screenshot lỗi và gửi cho tôi!**

## 📊 CHECKLIST

Trước khi báo lỗi, check:
- [ ] Đã HARD REFRESH cả 2 tabs
- [ ] DevTools đã mở và console clear
- [ ] Server đang chạy (check terminal)
- [ ] Đã click để lock mouse
- [ ] Đã đợi ít nhất 5 giây sau khi FPS Battle bắt đầu

## 🎮 ĐỂ DI CHUYỂN TRONG FPS

- **W** = Đi tới
- **S** = Lùi lại
- **A** = Sang trái
- **D** = Sang phải
- **Space** = Nhảy
- **Shift** = Chạy nhanh
- **Chuột** = Nhìn xung quanh
- **Click** = Bắn

## 💡 TIPS

1. Nếu bị mất console logs, SCROLL LÊN TRÊN!
2. Dùng Console filter: gõ "📤" hoặc "📡" để lọc
3. Click vào "▶︎ Object" trong console để mở xem chi tiết
4. Dùng Network tab → WS để xem WebSocket messages

---

**Hãy test lại với HARD REFRESH và cho tôi biết:**
1. Có thấy flash VÀNG không?
2. Có thấy flash XANH LÁ không?
3. Console logs có giống như ví dụ trên không?
4. Screenshot nếu vẫn lỗi!
