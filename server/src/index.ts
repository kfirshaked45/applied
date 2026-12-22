import { createApp } from "./app.js";

// Render sets PORT in production; 3001 is only the local default.
const port = Number(process.env.PORT) || 3001;

createApp().listen(port, () => {
  console.log(`server listening on http://localhost:${port}`);
});
