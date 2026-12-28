import { httpServerHandler } from "cloudflare:node";
import { app } from "./server";

app.listen(3000);

const api = httpServerHandler({ port: 3000 });

export default {
  async fetch(request: Request, env: { ASSETS: { fetch: (request: Request) => Promise<Response> } }, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return api.fetch(request, env, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
