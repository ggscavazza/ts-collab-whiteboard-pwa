import { describe, expect, it } from "vitest";
import { RoomStore, type StrokeSegment } from "./room-store";

const stroke = (x: number): StrokeSegment => ({
  x0: x,
  y0: x,
  x1: x + 10,
  y1: x + 10,
  color: "#7f52ff",
  size: 3,
});

describe("RoomStore", () => {
  it("stores strokes per room, enforces max cap, and clears cleanly", () => {
    const store = new RoomStore(2);
    store.addStroke("design", stroke(1));
    store.addStroke("design", stroke(2));
    store.addStroke("design", stroke(3));

    expect(store.getHistory("design")).toHaveLength(2);
    expect(store.getHistory("design")[0]?.x0).toBe(2);

    store.clearRoom("design");
    expect(store.getHistory("design")).toHaveLength(0);
  });

  it("lists rooms with stroke counts", () => {
    const store = new RoomStore();
    store.addStroke("alpha", stroke(0));
    store.addStroke("beta", stroke(1));
    store.addStroke("beta", stroke(2));

    expect(store.listRooms()).toEqual([
      { roomId: "alpha", strokeCount: 1 },
      { roomId: "beta", strokeCount: 2 },
    ]);
  });
});
