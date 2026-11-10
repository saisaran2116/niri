import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "../../../../lib/auth";

export const runtime = "nodejs";

async function handle(request: Request) {
  const auth = await getAuth();
  if (!auth) return Response.json({ message: "Accounts are unavailable on this server." }, { status: 503 });
  const { GET, POST } = toNextJsHandler(auth);
  return request.method === "GET" ? GET(request) : POST(request);
}

export { handle as GET, handle as POST };
