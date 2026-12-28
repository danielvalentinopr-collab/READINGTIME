import { httpServerHandler } from "cloudflare:node";
import "./server";

// The Express API starts on port 3000 in server.ts.
export default httpServerHandler({ port: 3000 });
