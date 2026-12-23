export interface StrokeSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  size: number;
}

export class RoomStore {
  private readonly rooms = new Map<string, StrokeSegment[]>();

  constructor(private readonly maxStrokesPerRoom = 2_000) {}

  getHistory(roomId: string): StrokeSegment[] {
    return this.rooms.get(roomId) ?? [];
  }

  addStroke(roomId: string, stroke: StrokeSegment): void {
    const existing = this.rooms.get(roomId) ?? [];
    existing.push(stroke);
    if (existing.length > this.maxStrokesPerRoom) {
      existing.splice(0, existing.length - this.maxStrokesPerRoom);
    }
    this.rooms.set(roomId, existing);
  }

  clearRoom(roomId: string): void {
    this.rooms.set(roomId, []);
  }

  listRooms(): Array<{ roomId: string; strokeCount: number }> {
    return Array.from(this.rooms.entries()).map(([roomId, strokes]) => ({
      roomId,
      strokeCount: strokes.length,
    }));
  }
}
