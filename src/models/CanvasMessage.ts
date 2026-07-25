import type { Stroke } from "./Stroke";

export type CanvasMessage =
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "DRAW";
          payload: {
              stroke: Stroke;
          };
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "UNDO";
          payload: {
              strokeId: string;
          };
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "REDO";
          payload: {
              stroke: Stroke;
          };
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "CLEAR";
          payload: null;
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "JOIN_ROOM";
          payload: {
              username: string;
          };
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "LEAVE_ROOM";
          payload: {
              username: string;
          };
      }
    | {
          messageId: string;
          roomId: string;
          userId: string;
          timestamp: number;
          type: "CURSOR";
          payload: {
              x: number;
              y: number;
              username: string;
          };
      };
