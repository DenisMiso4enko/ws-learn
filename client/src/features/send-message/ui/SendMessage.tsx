/**
 * SEND MESSAGE - Компонент для отправки сообщений
 * 
 * КОМПОНЕНТЫ:
 * - Текстовое поле для ввода сообщения
 * - Кнопка отправки
 * - Индикатор статуса соединения
 */

import type { ChangeEvent, KeyboardEvent } from "react";
import type { WsStatus } from "../../../shared/api/websocket/useWebSocket";

interface SendMessageProps {
  status: WsStatus;
  inputText: string;
  setInputText: (text: string) => void;
  handleKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  handleSend: () => void;
}

export const SendMessage = ({
  status,
  inputText,
  setInputText,
  handleKeyDown,
  handleSend,
}: SendMessageProps) => {
  const isConnected = status === "OPEN";

  return (
    <footer className="border-t border-zinc-800 bg-zinc-900 p-4">
      <div className="flex gap-2 items-center">
        {/* ИНДИКАТОР СТАТУСА */}
        <div
          className={`w-2 h-2 rounded-full flex-shrink-0 ${
            isConnected ? "bg-green-500" : "bg-red-500"
          }`}
          title={`WebSocket: ${status}`}
        />

        {/* ПОЛЕ ВВОДА */}
        <input
          type="text"
          value={inputText}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setInputText(e.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder={
            isConnected
              ? "Напиши сообщение..."
              : "Отключено от сервера"
          }
          disabled={!isConnected}
          className="flex-1 bg-zinc-800 text-zinc-100 px-4 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />

        {/* КНОПКА ОТПРАВКИ */}
        <button
          onClick={handleSend}
          disabled={!isConnected || !inputText.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          Отправить
        </button>
      </div>
    </footer>
  );
};
