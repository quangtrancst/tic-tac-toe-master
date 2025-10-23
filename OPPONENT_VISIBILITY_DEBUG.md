---
noteId: "15b2f530ab9211f0b8a01b9f6257afb2"
tags: []

---

# 🔍 HƯỚNG DẪN DEBUG - KHÔNG THẤY ĐỐI PHƯƠNG

## ✅ CÁC SỬA ĐỔI ĐÃ THỰC HIỆN:

### 1. **Kiểm tra WebSocket State**
- ✅ Chỉ gửi dữ liệu khi `ws.readyState === 1` (OPEN)
- ✅ Tự động retry nếu đang CONNECTING
- ✅ Log rõ ràng trạng thái WebSocket

### 2. **Tự động tạo Opponent Mesh**
- ✅ Nếu nhận `fpsUpdate` mà mesh chưa có → tạo ngay
- ✅ Update matrix để force render
- ✅ Disable depth test để luôn hiển thị

### 3. **Enhanced Logging**
Mỗi giây (60 frames) sẽ log:
- Vị trí của mình
- Vị trí đối phương
- Khoảng cách
- Opponent có visible không
- Opponent có trong scene không
- Opponent có ở phía trước camera không (dot product)

### 4. **Visual Debug Tools**
- 🎯 **Yellow Arrow**: Hướng camera đang nhìn
- 🧪 **Cyan Test Cube**: Cube test xuất hiện 5s để verify rendering
- 🟣 **Debug Button**: Nút "DEBUG: Create Opponent Mesh" để tạo thủ công

## 🧪 CÁCH TEST:

### Bước 1: Mở Console của cả 2 trình duyệt
1. Tab 1 (Player 1): F12 → Console
2. Tab 2 (Player 2): F12 → Console

### Bước 2: Chơi game tới FPS Battle
1. Một người đánh 3 ô để tạo winning condition
2. FPS Battle sẽ bắt đầu

### Bước 3: Quan sát Console Logs

#### ✅ LOG THÀNH CÔNG - NÊN THẤY:

**Khi khởi tạo:**
```
=== FPS Battle Init ===
Player IDs: Array(2)
My session ID: [sessionId]
Opponent session ID: [opponentSessionId]
My player number: 1 hoặc 2
🔌 WebSocket state: 1 (OPEN)
✅ Initial position sent!
✅ GIANT CUBE created!
🧪 Added TEST CYAN CUBE
```

**Mỗi giây trong game loop:**
```
⏰ UPDATE LOOP RUNNING - Frame: 60
   My position: X Y Z
   Opponent mesh exists? true
   Opponent position: X Y Z
   Distance to opponent: 40m (hoặc khoảng 40m nếu đứng xa)
   Opponent visible: true
   Opponent in scene: true
   Opponent in front of camera? true (dot: 0.9)
📤 SENT position: X Y Z
🔌 WebSocket State: 1
```

**Khi nhận update từ opponent:**
```
📡📡📡 RECEIVED fpsUpdate from: [opponentId]
📡 Is from opponent? true
📡 Updating opponent to X: ... Y: ... Z: ...
📡 Opponent mesh updated! Distance from me: 40m
```

**Màn hình sẽ flash:**
- 🟡 **VÀNG** mỗi giây khi GỬI position
- 🟢 **XANH LÁ** khi NHẬN opponent update

#### ❌ LOG LỖI - KHÔNG NÊN THẤY:

```
❌ WebSocket is already in CLOSING or CLOSED state
⚠️ WebSocket not OPEN! State: 2 hoặc 3
⚠️ Opponent mesh not found!
❌ FAILED to create opponent mesh!
⚠️ Cannot shoot - WebSocket not connected!
```

### Bước 4: Kiểm tra Visual

**NÊN THẤY trên màn hình:**
1. 🟦 **CYAN CUBE** xuất hiện 5 giây trước mặt (test rendering)
2. 🟣 **MAGENTA CUBE khổng lồ** (10m x 10m) ở xa (~40m)
3. 🟡 **Yellow Arrow** chỉ hướng camera
4. 🎯 **White Crosshair** ở giữa màn
5. 💚 **Green HP Bar** phía trên opponent cube

**KHÔNG NÊN THẤY:**
- Màn hình đen hoàn toàn
- Chỉ thấy ground không thấy gì khác

### Bước 5: Test với Debug Button

Nếu vẫn không thấy opponent:
1. Click nút **"DEBUG: Create Opponent Mesh"** (góc trên bên trái)
2. Xem console log:
   ```
   🔧 Manual opponent mesh creation triggered!
   🎨 Creating opponent mesh...
   ✅ GIANT CUBE created!
   ```
3. Opponent cube nên xuất hiện ngay lập tức

### Bước 6: Di chuyển và test

**Player 1 (spawn ở X=-20):**
- Camera nhìn về phía ĐÔNG (rotation Y = 0°)
- Opponent ở X=20 (phía đông, 40m)
- Dùng WASD di chuyển về phía opponent

**Player 2 (spawn ở X=20):**
- Camera nhìn về phía TÂY (rotation Y = 180°)
- Opponent ở X=-20 (phía tây, 40m)
- Dùng WASD di chuyển về phía opponent

## 🐛 TROUBLESHOOTING

### Vấn đề 1: "WebSocket state: 0 (CONNECTING)"
**Nguyên nhân:** WebSocket chưa kết nối xong
**Giải pháp:** Đợi vài giây, code sẽ tự động retry

### Vấn đề 2: "Opponent mesh exists? false"
**Nguyên nhân:** Chưa nhận được `fpsUpdate` từ opponent
**Giải pháp:** 
1. Check server console xem có log "Broadcasted fpsUpdate" không
2. Check opponent có gửi position không (xem console của opponent)
3. Click nút DEBUG để tạo thủ công

### Vấn đề 3: "Opponent in front of camera? false"
**Nguyên nhân:** Camera đang nhìn sai hướng hoặc opponent ở phía sau
**Giải pháp:**
1. Quay camera 180° (di chuột quay lại)
2. Check rotation Y trong log
3. Di chuyển để thay đổi góc nhìn

### Vấn đề 4: Thấy TEST CUBE nhưng không thấy OPPONENT CUBE
**Nguyên nhân:** Opponent cube chưa được tạo hoặc ở vị trí sai
**Giải pháp:**
1. Click nút DEBUG để force tạo
2. Check "Distance to opponent" - nếu > 100m thì có thể bị fog
3. Check "Opponent in scene: true/false"

### Vấn đề 5: Vẫn thấy lỗi "CLOSING or CLOSED state"
**Nguyên nhân:** Code cũ vẫn đang chạy
**Giải pháp:**
1. Hard refresh: Cmd+Shift+R (Mac) hoặc Ctrl+Shift+R (Windows)
2. Clear cache
3. Đóng tất cả tab và mở lại

## 📊 METRICS KỲ VỌNG

| Metric | Giá trị kỳ vọng |
|--------|-----------------|
| WebSocket State | 1 (OPEN) |
| Distance to opponent | ~40m ban đầu |
| Opponent visible | true |
| Opponent in scene | true |
| Dot product (in front) | > 0.8 khi nhìn thẳng |
| FPS send rate | 10 lần/giây |
| Flash yellow | Mỗi 1 giây |
| Flash green | Khi nhận update (10 lần/giây) |

## 🎯 MỤC TIÊU

Sau khi sửa, cả 2 players phải:
1. ✅ Thấy **MAGENTA CUBE khổng lồ** của đối phương
2. ✅ Thấy **GREEN HP BAR** của đối phương
3. ✅ Thấy **CYAN TEST CUBE** 5 giây đầu
4. ✅ Không có lỗi WebSocket trong console
5. ✅ Màn hình flash VÀNG và XANH đều đặn

Nếu vẫn không hoạt động, copy TOÀN BỘ console log và gửi lại!
