import React, { useState } from "react";
import { useWebSocket } from "../shared/api/websocket/useWebSocket";
import { WS_STATUS } from "../types";

// Цвет индикатора статуса соединения
const STATUS_COLOR = {
  [WS_STATUS.CONNECTING]: "#f59e0b", // жёлтый
  [WS_STATUS.OPEN]: "#10b981", // зелёный
  [WS_STATUS.CLOSING]: "#f59e0b", // жёлтый
  [WS_STATUS.CLOSED]: "#ef4444", // красный
};

export const HomePageTest = () => {
  const [inputText, setInputText] = useState("");

  const { status, messages, send, disconnect } = useWebSocket(
    "ws://localhost:8080",
  );

  const isConnected = status === WS_STATUS.OPEN;

  const renderEmpty = (): React.ReactNode => {
    if (messages.length === 0) {
      return (
        <p style={styles.emptyHint}>
          Сообщений пока нет. Подключись и нажми PING!
        </p>
      );
    }
    return null;
  };

  // --- Handlers ---

  //   const handlePing = () => {
  //     send("PING");
  //     // Сервер ответит { type: "PONG", payload: "pong! 🏓" }
  //   };

  const handleEcho = () => {
    if (!inputText.trim()) return;
    send("ECHO", { text: inputText });
    // Сервер ответит { type: "ECHO_RESPONSE", payload: "Echo: ..." }
    setInputText("");
  };

  const handleBroadcast = () => {
    if (!inputText.trim()) return;
    send("BROADCAST", { text: inputText });
    // Сервер разошлёт это сообщение ВСЕМ подключённым клиентам
    setInputText("");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>WebSocket Playground</h1>

      {/* --- Статус соединения --- */}
      <div style={styles.statusBar}>
        <span
          style={{
            ...styles.statusDot,
            backgroundColor: STATUS_COLOR[status],
          }}
        />
        <span style={styles.statusText}>
          Status: <strong>{status}</strong>
        </span>
      </div>

      {/* --- Кнопки управления соединением --- */}
      <div style={styles.row}>
        {/* <button onClick={connect} disabled={isConnected} style={styles.btn}>
          Connect
        </button> */}
        <button
          onClick={disconnect}
          disabled={!isConnected}
          style={{ ...styles.btn, backgroundColor: "#ef4444" }}
        >
          Disconnect
        </button>
      </div>

      {/* --- Тестовые действия --- */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Actions</h2>

        {/* Ping/Pong */}
        <div style={styles.row}>
          <button
            // onClick={handlePing}
            disabled={!isConnected}
            style={styles.btn}
          >
            Send PING 🏓
          </button>
          <span style={styles.hint}>→ сервер ответит PONG</span>
        </div>

        {/* Echo и Broadcast */}
        <div style={styles.row}>
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Введи текст..."
            style={styles.input}
            onKeyDown={(e) => e.key === "Enter" && handleEcho()}
          />
          <button
            onClick={handleEcho}
            disabled={!isConnected}
            style={styles.btn}
          >
            ECHO
          </button>
          <button
            onClick={handleBroadcast}
            disabled={!isConnected}
            style={{ ...styles.btn, backgroundColor: "#8b5cf6" }}
          >
            BROADCAST 📢
          </button>
        </div>
        <p style={styles.hint}>
          ECHO — сервер вернёт только тебе. BROADCAST — разошлёт всем клиентам.
          <br />
          Открой два окна браузера чтобы увидеть broadcast!
        </p>
      </div>

      {/* --- Лог сообщений --- */}
      <div style={styles.section}>
        <div style={styles.row}>
          <h2 style={styles.sectionTitle}>Messages ({messages.length})</h2>
        </div>

        <div style={styles.log}>
          {renderEmpty()}
          {/* Показываем новые сверху */}
          {[...messages].reverse().map((msg, i) => (
            <div key={i} style={styles.logItem}>
              <span style={styles.msgType}>{msg.type}</span>
              <span style={styles.msgPayload}>
                {typeof msg.payload === "string"
                  ? msg.payload
                  : JSON.stringify(msg.payload ?? msg)}
              </span>
              <span style={styles.msgTime}>
                {msg.receivedAt
                  ? new Date(msg.receivedAt).toLocaleTimeString()
                  : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Простые инлайн-стили, чтобы не добавлять зависимости ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: 700,
    margin: "40px auto",
    padding: "0 20px",
    fontFamily: "system-ui, sans-serif",
    color: "#1f2937",
  },
  title: { fontSize: 28, marginBottom: 16 },
  statusBar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    padding: "10px 14px",
    background: "#f3f4f6",
    borderRadius: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: "50%",
    flexShrink: 0,
  },
  statusText: { fontSize: 15 },
  section: {
    marginTop: 28,
    padding: 20,
    border: "1px solid #e5e7eb",
    borderRadius: 10,
  },
  sectionTitle: { fontSize: 18, margin: "0 0 14px" },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 10,
  },
  btn: {
    padding: "8px 18px",
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14,
    opacity: 1,
  },
  input: {
    flex: 1,
    padding: "8px 12px",
    border: "1px solid #d1d5db",
    borderRadius: 6,
    fontSize: 14,
    minWidth: 180,
  },
  hint: { fontSize: 13, color: "#6b7280", margin: "4px 0" },
  log: {
    background: "#0f172a",
    borderRadius: 8,
    padding: 14,
    minHeight: 180,
    maxHeight: 340,
    overflowY: "auto",
  },
  logItem: {
    display: "flex",
    gap: 10,
    alignItems: "baseline",
    padding: "5px 0",
    borderBottom: "1px solid #1e293b",
  },
  msgType: {
    color: "#38bdf8",
    fontFamily: "monospace",
    fontSize: 13,
    minWidth: 160,
    flexShrink: 0,
  },
  msgPayload: {
    color: "#e2e8f0",
    fontSize: 14,
    flex: 1,
  },
  msgTime: {
    color: "#64748b",
    fontSize: 12,
    flexShrink: 0,
  },
  emptyHint: { color: "#475569", margin: 0, fontSize: 14 },
};
