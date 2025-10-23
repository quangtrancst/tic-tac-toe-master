---
noteId: "7ee12c30ae9d11f0baa173d2e8d3958f"
tags: []

---

# 🎮 LAN Setup Guide - Chơi Game Trên 2 Máy Khác Nhau

## ✅ Setup đã hoàn tất!

### 📍 **IP Address của máy này: `192.168.1.13`**

---

## 🖥️ **Trên máy này (Máy Server)**

### 1. Start Server
```bash
cd server
npm start
```
Server sẽ chạy tại: `http://localhost:2567`

### 2. Start Client (QUAN TRỌNG: Phải dùng --host 0.0.0.0)
```bash
cd javascript-pixi
npm start
```

**⚠️ LƯU Ý:** File `package.json` đã được cập nhật với flag `--host 0.0.0.0` để cho phép các máy khác truy cập!

Server sẽ chạy tại: `http://0.0.0.0:8080` (lắng nghe tất cả network interfaces)

### 3. Chơi game trên máy này
Mở browser và truy cập: 
- `http://localhost:8080` HOẶC
- `http://192.168.1.13:8080`

---

## 💻 **Trên máy khác (Máy Client - Cùng mạng WiFi)**

### 1. Đảm bảo cùng mạng WiFi
Cả 2 máy phải kết nối cùng 1 mạng WiFi/LAN

### 2. Mở browser và truy cập
```
http://192.168.1.13:8080
```

### 3. Chơi game!
- Máy 1: Player 1
- Máy 2: Player 2

---

## 🔧 **Nếu gặp lỗi "Cannot connect"**

### 1. Kiểm tra Parcel có bind đúng không
```bash
lsof -i TCP:8080 -sTCP:LISTEN
```
Phải thấy process Node đang LISTEN trên `*:8080` (tất cả interfaces)

### 2. Kiểm tra Firewall (macOS)
```bash
# Tắt firewall tạm thời để test
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off

# Hoặc bật lại
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate on
```

### 3. Kiểm tra cả 2 máy cùng mạng
Từ máy 2, mở Terminal và ping:
```bash
ping 192.168.1.13
```

Nếu thấy reply → Mạng OK ✅

### 4. Test từ máy server trước
Trên máy server, mở browser và test:
```
http://192.168.1.13:8080
```

Nếu OK → Vấn đề là firewall/network giữa 2 máy
Nếu FAIL → Vấn đề là Parcel chưa bind đúng

### 5. Kiểm tra server đang chạy
```bash
lsof -i :2567
```

Phải thấy process Node.js đang lắng nghe port 2567.

---

## 📱 **Chơi trên điện thoại (cùng WiFi)**

Trên điện thoại, mở browser và truy cập:
```
http://192.168.1.13:8080
```

---

## 🌐 **Nếu IP thay đổi**

Nếu IP của máy thay đổi (khi restart router), cần:

1. Tìm IP mới:
```bash
ipconfig getifaddr en0
```

2. Sửa file `javascript-pixi/src/screens/GameScreen.js`:
```javascript
const colyseusSDK = new Client("http://NEW_IP:2567");
```

3. Rebuild client:
```bash
cd javascript-pixi
npm run build
npm start
```

---

## 🎯 **Tóm tắt**

| Máy | URL truy cập | Role |
|-----|-------------|------|
| **Máy 1** (Server) | `http://localhost:8080` | Player 1 |
| **Máy 2** (Client) | `http://192.168.1.13:8080` | Player 2 |
| **Server** | `http://192.168.1.13:2567` | Game Server |
| **Dashboard** | `http://192.168.1.13:2567/monitor` | Monitor |

---

## 🚀 **Ready to play!**

✅ Server: Running on port 2567  
✅ Client: Running on port 8080  
✅ LAN: Enabled with IP 192.168.1.13  
✅ Game: Ready for 2 players!

Enjoy! 🎮🎉
