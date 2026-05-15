/**
 * CHAT PAGE - Основная страница чата
 * 
 * ЛОГИКА РАБОТЫ:
 * 1. Подключаемся к WebSocket серверу (автоматически при монтировании)
 * 2. Слушаем входящие сообщения
 * 3. Фильтруем только CHAT_MESSAGE сообщения
 * 4. Отправляем новые сообщения с CHAT_MESSAGE типом
 * 5. Показываем все сообщения в интерфейсе
 */

import { useState } from "react";
import { useWebSocket } from "../shared/api/websocket/useWebSocket";
import { asChatPayload } from "../shared/utils/message";
import { USER_CONFIG, WS_CONFIG } from "../shared/config/ws.config";
import { ChatHeader } from "../shared/ui/ChatHeader";
import { Messages } from "../entities/message/ui/Messages";
import { SendMessage } from "../features/send-message/ui/SendMessage";

export const ChatPage = () => {
  // Подключаемся к WebSocket серверу
  const { status, messages, send } = useWebSocket(WS_CONFIG.URL);
  
  // Локальное состояние для текстового поля ввода
  const [inputText, setInputText] = useState("");

  /**
   * ОБРАБОТЧИК ОТПРАВКИ СООБЩЕНИЯ
   * 
   * ПОТОК:
   * 1. Берём текст из inputText
   * 2. Триммим пробелы
   * 3. Проверяем что текст не пустой и соединение активно
   * 4. Отправляем сообщение на сервер с типом CHAT_MESSAGE
   *    Формат: { type: "CHAT_MESSAGE", payload: { text: string, author: string } }
   * 5. Сервер получит и разошлёт это сообщение ВСЕМ клиентам (включая нас)
   * 6. Мы получим его обратно в onmessage обработчике
   * 7. Очищаем поле ввода
   */
  const handleSend = () => {
    const text = inputText.trim();
    if (!text || status !== "OPEN") {
      return;
    }

    // Отправляем сообщение на сервер
    send("CHAT_MESSAGE", {
      text,
      author: USER_CONFIG.NAME,
    });

    setInputText("");
  };

  /**
   * ОБРАБОТЧИК КЛАВИШ В ПОЛЕ ВВОДА
   * Enter отправляет сообщение, Shift+Enter добавляет новую строку
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /**
   * ФИЛЬТРАЦИЯ СООБЩЕНИЙ
   * 
   * ПРОЦЕСС:
   * 1. Из массива messages берём каждое сообщение
   * 2. Применяем фильтр asChatPayload() который:
   *    - Возвращает null если это не CHAT_MESSAGE
   *    - Возвращает типизированный payload если это чат-сообщение
   * 3. Оставляем только валидные чат-сообщения
   * 
   * Результат: массив только с CHAT_MESSAGE сообщениями
   */
  const chatMessages = messages
    .map((msg) => ({
      raw: msg,
      payload: asChatPayload(msg),
    }))
    .filter(
      (m): m is { raw: (typeof messages)[0]; payload: NonNullable<ReturnType<typeof asChatPayload>> } =>
        m.payload !== null
    );

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* ЗАГОЛОВОК */}
      <ChatHeader />

      {/* СПИСОК СООБЩЕНИЙ */}
      <Messages chatMessages={chatMessages} />

      {/* ПОЛЕ ВВОДА И ОТПРАВКА */}
      <SendMessage
        status={status}
        inputText={inputText}
        setInputText={setInputText}
        handleKeyDown={handleKeyDown}
        handleSend={handleSend}
      />
    </div>
  );
};
