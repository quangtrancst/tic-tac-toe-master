---
noteId: "645f0ab0aed611f0baa173d2e8d3958f"
tags: []

---

# 🎮 Quick Start Guide

## 🚀 Chơi game trên 1 máy (2 tabs)

```bash
# Terminal 1: Start server
cd server && npm start

# Terminal 2: Start client  
cd javascript-pixi && npm start
```

Mở 2 tabs browser: `http://localhost:8080`

---

## 🌐 Chơi game trên 2 máy khác nhau (LAN)

```bash
# Terminal 1: Start server
cd server && npm start

# Terminal 2: Start client (LAN mode - TỰ ĐỘNG DETECT IP)
cd javascript-pixi && npm run start:lan
```

**Trên máy khác (cùng WiFi):**
- Nhìn Terminal 2, copy URL (ví dụ: `http://192.168.1.18:8080`)
- Mở browser, paste URL
- Play! 🎮

---

## ✨ Khi đổi WiFi?

**KHÔNG CẦN SỬA CODE!** Chỉ cần:
```bash
cd javascript-pixi && npm run start:lan
```

Script sẽ tự động detect IP mới! 🌐✨

---

## 📚 Chi tiết

Xem thêm:
- [`LAN_AUTO_SETUP.md`](LAN_AUTO_SETUP.md) - Hướng dẫn chi tiết LAN
- [`LAN_SETUP_GUIDE.md`](LAN_SETUP_GUIDE.md) - Hướng dẫn manual (cũ)

---

**Enjoy the game!** 🎉
