// server.js
// Запуск: node server.js
// Нужно установить: npm install ws

const { WebSocketServer } = require("ws");
const http = require("http");

const httpServer = http.createServer();
const wss = new WebSocketServer({ server: httpServer });

console.log("🚀 WebSocket server on ws://localhost:8080");

wss.on("connection", (socket) => {
  console.log("✅ Client connected. Total:", wss.clients.size);

  socket.on("message", (rawData) => {
    const message = JSON.parse(rawData.toString());
    console.log("📨 Received:", message);

    if (message.type === "CHAT_MESSAGE") {
      const outgoing = JSON.stringify({
        type: "CHAT_MESSAGE",
        payload: {
          text: message.payload.text,
          author: message.payload.author,
        },
      });

      // Рассылаем ВСЕМ подключённым клиентам
      wss.clients.forEach((client) => {
        if (client.readyState === 1) {
          client.send(outgoing);
        }
      });
    }
  });

  socket.on("close", () => {
    console.log("❌ Client disconnected. Remaining:", wss.clients.size);
  });

  socket.on("error", (err) => {
    console.error("⚠️ Socket error:", err.message);
  });
});

httpServer.listen(8080);
