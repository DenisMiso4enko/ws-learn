// useWebSocket.ts
import { useEffect, useRef, useState, useCallback } from "react";

export type WsStatus = "CONNECTING" | "OPEN" | "CLOSING" | "CLOSED";

export interface WsMessage {
  type: string;
  payload: Record<string, unknown>;
  receivedAt: string;
}

export interface ChatMessagePayload {
  text: string;
  author: string;
}

export function useWebSocket(url: string) {
  // Инициализируем сразу как CONNECTING — раз всегда коннектимся при монтировании,
  // нет смысла начинать с CLOSED и сразу делать setState в теле эффекта
  const [status, setStatus] = useState<WsStatus>("CONNECTING");
  const [messages, setMessages] = useState<WsMessage[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(url);
    socketRef.current = ws;
    // ✅ setState только в колбэках, не в теле эффекта

    ws.onopen = () => {
      setStatus("OPEN");
    };

    ws.onmessage = (event: MessageEvent) => {
      const parsed = JSON.parse(event.data as string) as Omit<
        WsMessage,
        "receivedAt"
      >;
      setMessages((prev) => [
        ...prev,
        { ...parsed, receivedAt: new Date().toISOString() },
      ]);
    };

    ws.onclose = () => {
      setStatus("CLOSED");
    };

    ws.onerror = () => {
      console.error("WebSocket error");
      // onclose вызовется автоматически после onerror — статус обновится там
    };

    return () => {
      ws.close();
    };
  }, [url]);

  const disconnect = useCallback(() => {
    // code 1000 — нормальное закрытие по инициативе клиента
    socketRef.current?.close(1000, "User disconnected");
    setStatus("CLOSED");
  }, []);

  const send = useCallback((type: string, payload: Record<string, unknown>) => {
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    socketRef.current.send(JSON.stringify({ type, payload }));
  }, []);

  return { status, messages, send, disconnect };
}
