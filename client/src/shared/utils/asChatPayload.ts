import type {
  ChatMessagePayload,
  WsMessage,
} from "../api/websocket/useWebSocket";

// Вычленяем payload чата из общего WsMessage
export function asChatPayload(msg: WsMessage): ChatMessagePayload | null {
  if (msg.type !== "CHAT_MESSAGE") return null;
  const p = msg.payload as { text?: unknown; author?: unknown };
  if (typeof p.text !== "string" || typeof p.author !== "string") return null;
  return { text: p.text, author: p.author };
}
