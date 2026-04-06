import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { socketService } from "../services/socket_service";
import type {
  TelemetryPacket,
  SparklinePoint,
  RiskLevel,
} from "../models/telemetry";

const MAX_HISTORY = 60;

interface TelemetryState {
  connected: boolean;
  latest: TelemetryPacket | null;
  speedHistory: SparklinePoint[];
  rssiHistory: SparklinePoint[];
  riskHistory: SparklinePoint[];
  riskLevel: RiskLevel;
  riskScore: number;
}

interface TelemetryContextValue extends TelemetryState {
  connect: () => void;
  disconnect: () => void;
}

const TelemetryContext = createContext<TelemetryContextValue | null>(null);

export function TelemetryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [connected, setConnected] = useState(false);
  const [latest, setLatest] = useState<TelemetryPacket | null>(null);
  const [speedHistory, setSpeedHistory] = useState<SparklinePoint[]>([]);
  const [rssiHistory, setRssiHistory] = useState<SparklinePoint[]>([]);
  const [riskHistory, setRiskHistory] = useState<SparklinePoint[]>([]);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>("LOW");
  const [riskScore, setRiskScore] = useState(0);

  const appendHistory = useCallback(
    (
      setter: React.Dispatch<React.SetStateAction<SparklinePoint[]>>,
      value: number
    ) => {
      setter((prev) => {
        const next = [...prev, { value, timestamp: Date.now() }];
        return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
      });
    },
    []
  );

  const connect = useCallback(() => {
    socketService.connect();
  }, []);

  const disconnect = useCallback(() => {
    socketService.disconnect();
  }, []);

  useEffect(() => {
    const unsubConn = socketService.onConnection(setConnected);
    const unsubTelemetry = socketService.onTelemetry((packet) => {
      setLatest(packet);
      setRiskLevel(packet.riskLevel);
      setRiskScore(packet.riskScore);
      appendHistory(setSpeedHistory, packet.speed);
      appendHistory(setRssiHistory, packet.rssi);
      appendHistory(setRiskHistory, packet.riskScore);
    });

    socketService.connect();

    return () => {
      unsubConn();
      unsubTelemetry();
      socketService.disconnect();
    };
  }, [appendHistory]);

  return (
    <TelemetryContext.Provider
      value={{
        connected,
        latest,
        speedHistory,
        rssiHistory,
        riskHistory,
        riskLevel,
        riskScore,
        connect,
        disconnect,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry(): TelemetryContextValue {
  const ctx = useContext(TelemetryContext);
  if (!ctx)
    throw new Error("useTelemetry must be used within TelemetryProvider");
  return ctx;
}
