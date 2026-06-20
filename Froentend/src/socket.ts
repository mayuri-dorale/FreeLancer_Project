import { io } from "socket.io-client";

export const socket = io(
  "https://freelance-marketplace-platform-backend.onrender.com",
  {
    transports: ["websocket", "polling"],
  }
);