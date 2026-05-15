export const ChatHeader = () => {
  return (
    <header className="flex items-center gap-3 px-5 py-4 border-b border-zinc-800 bg-zinc-900">
      <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold shrink-0">
        WS
      </div>
      <div>
        <p className="text-sm font-semibold leading-none">WebSocket Chat</p>
      </div>
    </header>
  );
};
