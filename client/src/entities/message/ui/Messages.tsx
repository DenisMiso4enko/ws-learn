import type {
  ChatMessagePayload,
  WsMessage,
} from "../../../shared/api/websocket/useWebSocket";
import { MY_NAME } from "../../../shared/config/cnstants";
import { formatTime } from "../../../shared/utils/formatTime";

interface ChatMessageProps {
  chatMessages: {
    raw: WsMessage;
    payload: ChatMessagePayload;
  }[];
}

export const Messages = ({ chatMessages }: ChatMessageProps) => {
  return (
    <main className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
      {chatMessages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-600">
          <span className="text-4xl">💬</span>
          <p className="text-sm">Сообщений пока нет. Напиши первым!</p>
        </div>
      )}

      {chatMessages.map(({ raw, payload }) => {
        const isMe = payload.author === MY_NAME;
        return (
          <div
            key={raw.receivedAt}
            className={`flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}
          >
            {/* Имя автора — показываем только для чужих сообщений */}
            {!isMe && (
              <span className="text-xs text-zinc-500 px-1">
                {payload.author}
              </span>
            )}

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

            <span className="text-[11px] text-zinc-600 px-1">
              {formatTime(raw.receivedAt)}
            </span>
          </div>
        );
      })}

      {/* Якорь для автоскролла */}
      {/* <div ref={bottomRef} /> */}
    </main>
  );
};
