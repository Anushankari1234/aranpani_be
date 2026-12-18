import { createTodoServer } from "./server.js";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";

if (!Number.isInteger(port) || port < 0 || port > 65_535) {
  throw new Error("PORT must be an integer between 0 and 65535.");
}

const server = createTodoServer();
server.listen(port, host, () => {
  const address = server.address();
  const listeningPort =
    typeof address === "object" && address ? address.port : port;
  console.log(`Todo API listening at http://${host}:${listeningPort}`);
});
