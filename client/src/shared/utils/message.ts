import type { WsMessage } from "../api/websocket/useWebSocket";

export interface ChatMessagePayload {
  text: string;
  author: string;
}

/**
 * ФИЛЬТР СООБЩЕНИЙ
 * Преобразует входящее WebSocket сообщение в чат-сообщение
 * 
 * ЛОГИКА:
 * 1. Проверяем что type === "CHAT_MESSAGE"
 * 2. Валидируем что payload содержит text и author (оба строки)
 * 3. Возвращаем типизированный payload или null
 * 
 * @param msg - входящее сообщение с сервера
 * @returns типизированное чат-сообщение или null если это не чат-сообщение
 */
export function asChatPayload(msg: WsMessage): ChatMessagePayload | null {
  if (msg.type !== "CHAT_MESSAGE") return null;

  const p = msg.payload as { text?: unknown; author?: unknown };
  
  // Валидация типов
  if (typeof p.text !== "string" || typeof p.author !== "string") {
    return null;
  }

  return { text: p.text, author: p.author };
}

/**
 * ФОРМАТИРОВАНИЕ ВРЕМЕНИ СООБЩЕНИЯ
 * Преобразует ISO строку в локализованный формат
 * 
 * @param iso - ISO string (например "2026-05-15T20:30:00.000Z")
 * @returns отформатированное время (например "20:30")
 */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
