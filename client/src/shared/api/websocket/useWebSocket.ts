// ============================================================================
// useWebSocket Hook
// ============================================================================
// Основной хук для управления WebSocket соединением и обработкой сообщений
// 
// ЛОГИКА РАБОТЫ:
// 1. При монтировании компонента создаём новое WebSocket соединение
// 2. Подписываемся на события: onopen, onmessage, onclose, onerror
// 3. Каждое входящее сообщение добавляется в массив messages
// 4. При размонтировании закрываем соединение
// ============================================================================

import { useEffect, useRef, useState, useCallback } from "react";

export type WsStatus = "CONNECTING" | "OPEN" | "CLOSING" | "CLOSED";

/**
 * Структура входящего сообщения с WebSocket сервера
 */
export interface WsMessage {
  type: string;
  payload: Record<string, unknown>;
  receivedAt: string; // ISO string для сортировки и отображения времени
}

/**
 * Payload для CHAT_MESSAGE сообщений
 * Используется в компонентах чата для отображения сообщений
 */
export interface ChatMessagePayload {
  text: string;
  author: string;
}

/**
 * Основной хук для управления WebSocket соединением
 * 
 * @param url - адрес WebSocket сервера (например: ws://localhost:8080)
 * @returns {{ status, messages, send, disconnect }}
 * 
 * СТАТУСЫ СОЕДИНЕНИЯ:
 * - CONNECTING: Идёт подключение к серверу
 * - OPEN: Соединение активно, можно отправлять сообщения
 * - CLOSING: Идёт процесс закрытия
 * - CLOSED: Соединение закрыто
 */
export function useWebSocket(url: string) {
  // Инициализируем как CONNECTING — соединение начнётся при монтировании
  const [status, setStatus] = useState<WsStatus>("CONNECTING");
  
  // Массив всех полученных сообщений
  const [messages, setMessages] = useState<WsMessage[]>([]);
  
  // Ref на WebSocket объект для прямого доступа без пересоздания
  const socketRef = useRef<WebSocket | null>(null);

  /**
   * ЭФФЕКТ ПОДКЛЮЧЕНИЯ
   * Срабатывает один раз при монтировании и при изменении URL
   */
  useEffect(() => {
    const ws = new WebSocket(url);
    socketRef.current = ws;

    /**
     * ONOPEN - соединение успешно установлено
     * Можно начинать отправлять сообщения
     */
    ws.onopen = () => {
      console.log("✅ WebSocket connected");
      setStatus("OPEN");
    };

    /**
     * ONMESSAGE - получено сообщение с сервера
     * 
     * ЛОГИКА:
     * 1. Парсим JSON из event.data
     * 2. Добавляем временную метку receivedAt
     * 3. Сохраняем в массив messages (новое сообщение в конце)
     * 4. React ре-рендерит компоненты с новым значением
     */
    ws.onmessage = (event: MessageEvent) => {
      const parsed = JSON.parse(event.data as string) as Omit<
        WsMessage,
        "receivedAt"
      >;
      
      // Добавляем время получения сообщения
      const messageWithTime: WsMessage = {
        ...parsed,
        receivedAt: new Date().toISOString(),
      };

      // Функция обновления (prev) гарантирует корректное добавление
      // в асинхронной среде браузера
      setMessages((prev) => [...prev, messageWithTime]);
    };

    /**
     * ONCLOSE - соединение закрыто
     * Срабатывает после явного close() или после ошибки
     */
    ws.onclose = () => {
      console.log("❌ WebSocket disconnected");
      setStatus("CLOSED");
    };

    /**
     * ONERROR - произошла ошибка WebSocket
     * После этого автоматически сработает onclose
     */
    ws.onerror = () => {
      console.error("⚠️ WebSocket error");
    };

    /**
     * CLEANUP ФУНКЦИЯ
     * Срабатывает при размонтировании компонента
     * Закрываем соединение чтобы освободить ресурсы
     */
    return () => {
      ws.close();
    };
  }, [url]);

  /**
   * ОТКЛЮЧЕНИЕ ОТ СЕРВЕРА
   * Закрываем соединение с кодом 1000 (нормальное закрытие)
   */
  const disconnect = useCallback(() => {
    socketRef.current?.close(1000, "User disconnected");
    setStatus("CLOSED");
  }, []);

  /**
   * ОТПРАВКА СООБЩЕНИЯ НА СЕРВЕР
   * 
   * ЛОГИКА:
   * 1. Проверяем что соединение активно (readyState === WebSocket.OPEN)
   * 2. Формируем объект { type, payload }
   * 3. Преобразуем в JSON и отправляем
   * 
   * @param type - тип сообщения (например "CHAT_MESSAGE")
   * @param payload - данные сообщения (например { text, author })
   */
  const send = useCallback((type: string, payload: Record<string, unknown>) => {
    if (socketRef.current?.readyState !== WebSocket.OPEN) {
      console.warn("Cannot send: WebSocket is not OPEN");
      return;
    }

    const message = JSON.stringify({ type, payload });
    socketRef.current.send(message);
    console.log("📤 Sent:", type, payload);
  }, []);

  return { status, messages, send, disconnect };
}
