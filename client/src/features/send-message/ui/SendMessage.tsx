import type { WsStatus } from "../../../shared/api/websocket/useWebSocket";

interface SendMessageProps {
  status: WsStatus;
  inputText: string;
  setInputText: (text: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleSend: () => void;
}

export const SendMessage = ({
  status,
  inputText,
  setInputText,
  handleKeyDown,
  handleSend,
}: SendMessageProps) => {
  return (
    <footer className="px-4 py-4 border-t border-zinc-800 bg-zinc-900">
      <div className="flex items-center gap-3 max-w-3xl mx-auto">
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            status === "OPEN" ? "Написать сообщение..." : "Нет соединения..."
          }
          disabled={status !== "OPEN"}
          className="
              flex-1 bg-zinc-800 text-zinc-100 placeholder-zinc-500
              rounded-xl px-4 py-2.5 text-sm outline-none
              border border-zinc-700 focus:border-indigo-500
              transition-colors duration-150
              disabled:opacity-40 disabled:cursor-not-allowed
            "
        />
        <button
          onClick={handleSend}
          disabled={status !== "OPEN" || !inputText.trim()}
          className="
              w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500
              flex items-center justify-center shrink-0
              transition-colors duration-150
              disabled:opacity-40 disabled:cursor-not-allowed
            "
        >
          {/* Иконка отправки */}
          <svg
            className="w-4 h-4 text-white translate-x-px"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
      <p className="text-center text-[11px] text-zinc-600 mt-2">
        Enter — отправить
      </p>
    </footer>
  );
};
