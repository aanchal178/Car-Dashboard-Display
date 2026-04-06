import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { socketService } from "../services/socket_service";
import type {
  TelemetryPacket,
  SparklinePoint,
  RiskLevel,
} from "../models/telemetry";

const MAX_HISTORY = 60;
const MAX_NODE_HISTORY = 20;

function haversineMeters(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface TelemetryState {
  connected: boolean;
  latest: TelemetryPacket | null;
  speedHistory: SparklinePoint[];
  rssiHistory: SparklinePoint[];
  riskHistory: SparklinePoint[];
  riskLevel: RiskLevel;
  riskScore: number;
  nodeSpeedHistories: Record<string, SparklinePoint[]>;
  nodeDistances: Record<string, number>;
}

interface TelemetryContextValue extends TelemetryState {
  connect: () => void;
  disconnect: () => void;
}

const TelemetryContext = createContext<TelemetryContextValue | null>(null);

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [latest, setLatest] = useState<TelemetryPacket | null>(null);
  const [speedHistory, setSpeedHistory] = useState<SparklinePoint[]>([]);
  const [rssiHistory, setRssiHistory] = useState<SparklinePoint[]>([]);
  const [riskHistory, setRiskHistory] = useState<SparklinePoint[]>([]);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>("LOW");
  const [riskScore, setRiskScore] = useState(0);
  const [nodeSpeedHistories, setNodeSpeedHistories] = useState<Record<string, SparklinePoint[]>>({});
  const [nodeDistances, setNodeDistances] = useState<Record<string, number>>({});

  const appendHistory = useCallback(
    (setter: React.Dispatch<React.SetStateAction<SparklinePoint[]>>, value: number) => {
      setter((prev) => {
        const next = [...prev, { value, timestamp: Date.now() }];
        return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
      });
    },
    []
  );

  const connect = useCallback(() => { socketService.connect(); }, []);
  const disconnect = useCallback(() => { socketService.disconnect(); }, []);

  useEffect(() => {
    const unsubConn = socketService.onConnection(setConnected);
    const unsubTelemetry = socketService.onTelemetry((packet) => {
      setLatest(packet);
      setRiskLevel(packet.riskLevel);
      setRiskScore(packet.riskScore);
      appendHistory(setSpeedHistory, packet.speed);
      appendHistory(setRssiHistory, packet.rssi);
      appendHistory(setRiskHistory, packet.riskScore);

      if (packet.loraNodes && packet.loraNodes.length > 0 && packet.gps) {
        const hostLat = packet.gps.latitude;
        const hostLon = packet.gps.longitude;
        const now = Date.now();

        setNodeSpeedHistories((prev) => {
          const next = { ...prev };
          for (const node of packet.loraNodes) {
            const existing = next[node.id] ?? [];
            const updated = [...existing, { value: node.speed, timestamp: now }];
            next[node.id] = updated.length > MAX_NODE_HISTORY ? updated.slice(-MAX_NODE_HISTORY) : updated;
          }
          return next;
        });

        setNodeDistances(() => {
          const next: Record<string, number> = {};
          for (const node of packet.loraNodes) {
            next[node.id] = haversineMeters(hostLat, hostLon, node.latitude, node.longitude);
          }
          return next;
        });
      }
    });

    socketService.connect();
    return () => {
      unsubConn();
      unsubTelemetry();
      socketService.disconnect();
    };
  }, [appendHistory]);

  return (
    <TelemetryContext.Provider value={{
      connected, latest, speedHistory, rssiHistory, riskHistory,
      riskLevel, riskScore, nodeSpeedHistories, nodeDistances,
      connect, disconnect,
    }}>
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry(): TelemetryContextValue {
  const ctx = useContext(TelemetryContext);
  if (!ctx) throw new Error("useTelemetry must be used within TelemetryProvider");
  return ctx;
}
