/**
 * ROUTER - Настройка маршрутизации приложения
 * 
 * МАРШРУТЫ:
 * / - домашняя страница (чат)
 * /chat - страница с WebSocket чатом
 */

import { Route, Routes } from "react-router";
import { ChatPage } from "../../pages/ChatPage";

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<ChatPage />} />
      <Route path="/chat" element={<ChatPage />} />
    </Routes>
  );
};
