// Auto-detect local IP address
const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  
  // Priority order: en0 (WiFi) > en1 > eth0 > others
  const priorityInterfaces = ['en0', 'en1', 'eth0'];
  
  // Try priority interfaces first
  for (const ifName of priorityInterfaces) {
    if (interfaces[ifName]) {
      for (const iface of interfaces[ifName]) {
        // Skip internal (loopback) and non-IPv4 addresses
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  }
  
  // Fallback: try all interfaces
  for (const ifName in interfaces) {
    for (const iface of interfaces[ifName]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  
  // Fallback to localhost
  return 'localhost';
}

const ip = getLocalIP();
console.log(ip);
