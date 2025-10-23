#!/bin/bash

# Get local IP address automatically
IP=$(node get-ip.js)

echo "🌐 Detected local IP: $IP"
echo "📡 Server will be accessible at: http://$IP:2567"
echo "🎮 Client will be accessible at: http://$IP:8080"
echo ""
echo "✅ Other devices on same WiFi can connect to: http://$IP:8080"
echo ""

# Export environment variable
export SERVER_IP=$IP

# Start Parcel with the IP
echo "🚀 Starting Parcel dev server..."
parcel src/index.html --port 8080 --host 0.0.0.0
