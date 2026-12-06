import { createApp } from "./app.js";
import { createDatabase } from "./db/database.js";

const db = createDatabase(process.env.DB_FILE ?? ":memory:");
const port = Number(process.env.PORT ?? 3000);

createApp(db).listen(port, () => {
  console.log(`Server listening on port ${port}`);
});