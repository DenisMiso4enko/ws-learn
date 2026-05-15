/**
 * Конфигурация WebSocket
 * Централизованное место для хранения параметров подключения
 */
export const WS_CONFIG = {
  URL: import.meta.env.VITE_WS_URL || "ws://localhost:8080",
};

/**
 * Конфигурация пользователя
 * TODO: Перенести в context/store для динамической смены имени
 */
export const USER_CONFIG = {
  NAME: "Denis", // Текущее имя пользователя в чате
};
