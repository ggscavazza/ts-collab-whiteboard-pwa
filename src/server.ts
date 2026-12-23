import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { RoomStore, type StrokeSegment } from "./room-store";

interface WsClientMessage {
  type: "stroke" | "clear";
  stroke?: StrokeSegment;
}

const app = express();
app.use(cors());
app.use(express.json());

const store = new RoomStore();
const socketsByRoom = new Map<string, Set<WebSocket>>();

app.get("/health", (_req, res) => {
  res.json({ status: "UP", activeRooms: socketsByRoom.size });
});

app.get("/api/v1/rooms", (_req, res) => {
  res.json(store.listRooms());
});

const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

function broadcast(roomId: string, payload: string, except?: WebSocket) {
  const peers = socketsByRoom.get(roomId);
  if (!peers) return;
  for (const peer of peers) {
    if (peer !== except && peer.readyState === WebSocket.OPEN) {
      peer.send(payload);
    }
  }
}

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "/ws", "http://localhost");
  const roomId = (url.searchParams.get("room") ?? "default").trim() || "default";

  const roomSet = socketsByRoom.get(roomId) ?? new Set<WebSocket>();
  roomSet.add(ws);
  socketsByRoom.set(roomId, roomSet);

  ws.send(JSON.stringify({ type: "history", strokes: store.getHistory(roomId) }));

  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString()) as WsClientMessage;
      if (msg.type === "stroke" && msg.stroke) {
        store.addStroke(roomId, msg.stroke);
        broadcast(roomId, JSON.stringify({ type: "stroke", stroke: msg.stroke }), ws);
      } else if (msg.type === "clear") {
        store.clearRoom(roomId);
        broadcast(roomId, JSON.stringify({ type: "clear" }));
      }
    } catch {
      // ignore malformed messages
    }
  });

  ws.on("close", () => {
    roomSet.delete(ws);
    if (roomSet.size === 0) {
      socketsByRoom.delete(roomId);
    }
  });
});

const port = Number(process.env.PORT ?? 3020);
server.listen(port, () => {
  console.log(`ts-collab-whiteboard-pwa server listening on http://localhost:${port}`);
});
