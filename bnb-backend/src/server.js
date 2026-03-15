import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import logger from "./utils/logger.js";
import { initializeChatService } from "./routes/enhanced-chat.routes.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  logger.info(`Server started on port ${PORT}`);
});

// Initialize real-time chat service
initializeChatService(server);
