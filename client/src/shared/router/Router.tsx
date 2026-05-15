import { Route, Routes } from "react-router";
import { HomePageTest } from "../../pages/HomePageTest";
import { ChatPage } from "../../pages/ChatPage";

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePageTest />} />
      <Route path="/chat" element={<ChatPage />} />
    </Routes>
  );
};
