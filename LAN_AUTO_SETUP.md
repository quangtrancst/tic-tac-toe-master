---
noteId: "5014a510aed611f0baa173d2e8d3958f"
tags: []

---

# 🌐 LAN Setup - Tự Động Detect IP

## ✨ **GIẢI PHÁP MỚI: Không cần sửa code khi đổi WiFi!**

### 🎯 **Vấn đề cũ:**
- Mỗi lần đổi WiFi (nhà → công ty → quán cafe) phải sửa code
- Phải tìm IP mới rồi cập nhật `GameScreen.js`
- Mất thời gian và dễ quên

### ✅ **Giải pháp mới:**
- **Tự động detect IP** của máy hiện tại
- **Không cần sửa code** khi đổi WiFi
- Chỉ cần chạy 1 lệnh duy nhất!

---

## 🚀 **CÁCH SỬ DỤNG**

### **Bước 1: Start Server (Terminal 1)**
```bash
cd server
npm start
```

### **Bước 2: Start Client với LAN mode (Terminal 2)**
```bash
cd javascript-pixi
npm run start:lan
```

Script sẽ tự động:
1. ✅ Detect IP của máy bạn
2. ✅ Hiển thị IP để máy khác connect
3. ✅ Start Parcel với config LAN
4. ✅ Inject IP vào code tự động

### **Bước 3: Máy khác (cùng WiFi)**
Nhìn vào Terminal, bạn sẽ thấy:
```
🌐 Detected local IP: 192.168.1.13
🎮 Client will be accessible at: http://192.168.1.13:8080
```

Trên máy khác, mở browser và truy cập URL đó!

---

## 📱 **Khi đổi WiFi**

### **Trước đây (phải sửa code):**
1. Tìm IP mới: `ipconfig getifaddr en0`
2. Sửa `GameScreen.js`: Thay IP cũ → IP mới
3. Rebuild code
4. Start lại server

### **Bây giờ (TỰ ĐỘNG):**
1. Chỉ cần chạy: `npm run start:lan`
2. ✨ **XONG!** IP tự động update!

---

## 🎮 **2 Chế độ chơi**

### **Chế độ 1: Local (1 máy, 2 tabs)**
```bash
cd javascript-pixi
npm start
```
Mở 2 tabs: `http://localhost:8080`

### **Chế độ 2: LAN (2 máy khác nhau)**
```bash
cd javascript-pixi
npm run start:lan
```
- Máy 1: Xem IP trong terminal
- Máy 2: Truy cập `http://IP:8080`

---

## 🔧 **Chi tiết kỹ thuật**

### **Files đã thêm:**
1. **`get-ip.js`**: Script Node.js tự động detect IP
   - Ưu tiên WiFi (en0)
   - Fallback về localhost nếu không có mạng

2. **`start-lan.sh`**: Script bash tự động start với LAN mode
   - Detect IP
   - Export biến môi trường `SERVER_IP`
   - Start Parcel với `--host 0.0.0.0`

### **Files đã sửa:**
1. **`GameScreen.js`**: 
   - Đọc IP từ `process.env.SERVER_IP`
   - Fallback về `localhost` khi chạy local

2. **`package.json`**:
   - Thêm script `start:lan`
   - Giữ nguyên `start` cho chế độ local

---

## 📝 **Tóm tắt lệnh**

| Chế độ | Lệnh | Máy khác truy cập |
|--------|------|-------------------|
| **Local** (1 máy) | `npm start` | `http://localhost:8080` |
| **LAN** (2 máy) | `npm run start:lan` | `http://[AUTO-IP]:8080` |

---

## ⚡ **Quick Start**

**Terminal 1:**
```bash
cd server && npm start
```

**Terminal 2:**
```bash
cd javascript-pixi && npm run start:lan
```

**Máy khác:**
- Nhìn Terminal 2 → Copy URL → Paste vào browser
- Enjoy! 🎮

---

## 🎯 **Kết luận**

✅ **Không cần sửa code** khi đổi WiFi  
✅ **Tự động detect IP**  
✅ **Dễ sử dụng** hơn nhiều  
✅ **Hỗ trợ cả local và LAN**  

**Giờ đây, bạn có thể chơi ở bất kỳ đâu mà không phải lo lắng về IP!** 🌐🎉
