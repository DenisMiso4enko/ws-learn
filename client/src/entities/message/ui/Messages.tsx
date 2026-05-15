/**
 * MESSAGES - Компонент списка сообщений чата
 * 
 * ЛОГИКА ОТОБРАЖЕНИЯ:
 * 1. Отображает пустое состояние если нет сообщений
 * 2. Для каждого сообщения показывает:
 *    - Имя автора (только если это не мое сообщение)
 *    - Текст сообщения в пузырьке (свои справа, чужие слева)
 *    - Время отправления
 * 3. Разные стили для своих (синий, справа) и чужих (серый, слева) сообщений
 */

import type { WsMessage } from "../../../shared/api/websocket/useWebSocket";
import type { ChatMessagePayload } from "../../../shared/utils/message";
import { USER_CONFIG } from "../../../shared/config/ws.config";
import { formatTime } from "../../../shared/utils/message";

interface MessagesProps {
  chatMessages: Array<{
    raw: WsMessage;
    payload: ChatMessagePayload;
  }>;
}

export const Messages = ({ chatMessages }: MessagesProps) => {
  return (
    <main className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
      {/* ПУСТОЕ СОСТОЯНИЕ */}
      {chatMessages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-600">
          <span className="text-4xl">💬</span>
          <p className="text-sm">Сообщений пока нет. Напиши первым!</p>
        </div>
      )}

      {/* СПИСОК СООБЩЕНИЙ */}
      {chatMessages.map(({ raw, payload }) => {
        // Проверяем является ли это моим сообщением
        const isMe = payload.author === USER_CONFIG.NAME;

        return (
          <div
            key={raw.receivedAt}
            className={`flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}
          >
            {/* ИМЯ АВТОРА - показываем только для чужих сообщений */}
            {!isMe && (
              <span className="text-xs text-zinc-500 px-1">
                {payload.author}
              </span>
            )}

            {/* ПУЗЫРЬ С СООБЩЕНИЕМ */}
            <div
              className={`
                max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                ${
                  isMe
                    ? "bg-indigo-600 text-white rounded-br-sm"
                    : "bg-zinc-800 text-zinc-100 rounded-bl-sm"
                }
              `}
            >
              {payload.text}
            </div>

            {/* ВРЕМЯ СООБЩЕНИЯ */}
            <span className="text-[11px] text-zinc-600 px-1">
              {formatTime(raw.receivedAt)}
            </span>
          </div>
        );
      })}
    </main>
  );
};
