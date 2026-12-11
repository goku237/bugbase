import app from "../src/app.js";
import connectDB from "../src/config/db.js";

connectDB().catch((error) => {
  console.error("MongoDB connection failed:", error.message);
});

export default app;
