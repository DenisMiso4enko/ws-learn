// ============================================================================
// WebSocket Chat Server
// ============================================================================
// Запуск: node server.js
// Зависимость: npm install ws
//
// АРХИТЕКТУРА:
// - Используется встроенный HTTP сервер с WebSocket поддержкой
// - При подключении клиента добавляем его в список wss.clients
// - Каждое сообщение парсится и обрабатывается по типу
// - Для CHAT_MESSAGE рассылаем всем подключённым клиентам (broadcast)
// ============================================================================

const { WebSocketServer } = require("ws");
const http = require("http");

// Создаём HTTP сервер и навешиваем на него WebSocket сервер
const httpServer = http.createServer();
const wss = new WebSocketServer({ server: httpServer });

console.log("🚀 WebSocket server на ws://localhost:8080");

/**
 * ОСНОВНОЙ ОБРАБОТЧИК ПОДКЛЮЧЕНИЯ
 * Каждый раз, когда клиент коннектится, срабатывает этот обработчик
 */
wss.on("connection", (socket) => {
  console.log("✅ Клиент подключился. Всего клиентов:", wss.clients.size);

  /**
   * ОБРАБОТЧИК ВХОДЯЩИХ СООБЩЕНИЙ
   * 
   * Типы сообщений:
   * 1. CHAT_MESSAGE - сообщение для чата (рассылается всем)
   *    Формат: { type: "CHAT_MESSAGE", payload: { text: string, author: string } }
   */
  socket.on("message", (rawData) => {
    try {
      const message = JSON.parse(rawData.toString());
      console.log("📨 Получено сообщение:", message.type);

      // ========================================================================
      // CHAT_MESSAGE - обработка сообщений чата
      // ========================================================================
      if (message.type === "CHAT_MESSAGE") {
        const { text, author } = message.payload;

        // Формируем исходящее сообщение (копируем структуру входящего)
        const broadcastMessage = JSON.stringify({
          type: "CHAT_MESSAGE",
          payload: {
            text,
            author,
          },
        });

        // Рассылаем сообщение ВСЕМ подключённым клиентам (broadcast)
        // readyState === 1 означает WebSocket.OPEN (соединение активно)
        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(broadcastMessage);
          }
        });

        console.log(
          `📢 Рассыпано ${wss.clients.size} клиентам: "${text}" от ${author}`
        );
      }
    } catch (err) {
      console.error("⚠️ Ошибка при обработке сообщения:", err.message);
    }
  });

  /**
   * ОБРАБОТЧИК ОТКЛЮЧЕНИЯ КЛИЕНТА
   * Срабатывает когда клиент закрывает соединение
   */
  socket.on("close", () => {
    console.log("❌ Клиент отключился. Осталось:", wss.clients.size);
  });

  /**
   * ОБРАБОТЧИК ОШИБОК SOCKET'а
   * После этого автоматически срабатывает 'close' событие
   */
  socket.on("error", (err) => {
    console.error("⚠️ Ошибка WebSocket:", err.message);
  });
});

// Запускаем сервер на порту 8080
httpServer.listen(8080, () => {
  console.log("✅ HTTP+WebSocket сервер запущен на http://localhost:8080");
});
