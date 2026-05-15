// pages/ChatPage.tsx
import { useState, useRef, useEffect } from "react";
import {
  useWebSocket,
  type ChatMessagePayload,
  type WsMessage,
} from "../shared/api/websocket/useWebSocket";
import { asChatPayload } from "../shared/utils/asChatPayload";
import { MY_NAME } from "../shared/config/cnstants";
import { Messages } from "../entities/message/ui/Messages";
import { SendMessage } from "../features/send-message/ui/sendMessage";
import { ChatHeader } from "../shared/ui/ChatHeader";

export const ChatPage = () => {
  const { status, messages, send } = useWebSocket("ws://localhost:8080");
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Автоскролл вниз при новом сообщении
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text || status !== "OPEN") return;
    send("CHAT_MESSAGE", { text, author: MY_NAME });
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Только CHAT_MESSAGE сообщения
  const chatMessages = messages
    .map((msg) => ({ raw: msg, payload: asChatPayload(msg) }))
    .filter(
      (m): m is { raw: WsMessage; payload: ChatMessagePayload } =>
        m.payload !== null,
    );

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Header */}
      <ChatHeader />
      {/* Messages */}
      <Messages chatMessages={chatMessages} />
      {/* Input */}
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
