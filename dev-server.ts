import "dotenv/config";
import { createServer } from "vite";
import { app } from "./server";

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "spa",
});

app.use(vite.middlewares);

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`READING TIME server listening on http://localhost:${port}`);
});
