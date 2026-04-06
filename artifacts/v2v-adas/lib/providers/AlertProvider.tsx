import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { useTelemetry } from "./TelemetryProvider";
import type { RiskLevel } from "../models/telemetry";

export interface Alert {
  id: string;
  message: string;
  level: RiskLevel;
  timestamp: number;
}

interface AlertContextValue {
  alerts: Alert[];
  currentAlert: Alert | null;
  dismissAlert: (id: string) => void;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const { riskLevel, latest } = useTelemetry();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currentAlert, setCurrentAlert] = useState<Alert | null>(null);
  const prevRiskRef = useRef<RiskLevel>("LOW");
  const alertTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!latest) return;
    const prev = prevRiskRef.current;
    const curr = riskLevel;
    prevRiskRef.current = curr;

    const elevated = ["HIGH", "CRITICAL"].includes(curr);
    const wasLower =
      curr === "CRITICAL"
        ? prev !== "CRITICAL"
        : curr === "HIGH"
          ? !["HIGH", "CRITICAL"].includes(prev)
          : false;

    if (elevated && wasLower) {
      const alert: Alert = {
        id: `${Date.now()}-${Math.random()}`,
        message: latest.riskDetails,
        level: curr,
        timestamp: Date.now(),
      };
      setAlerts((prev) => [alert, ...prev].slice(0, 20));
      setCurrentAlert(alert);

      if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
      alertTimeoutRef.current = setTimeout(() => {
        setCurrentAlert(null);
      }, 5000);
    }

    if (curr === "LOW" || curr === "MEDIUM") {
      setCurrentAlert(null);
    }
  }, [riskLevel, latest]);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    if (currentAlert?.id === id) setCurrentAlert(null);
  };

  return (
    <AlertContext.Provider value={{ alerts, currentAlert, dismissAlert }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts(): AlertContextValue {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlerts must be used within AlertProvider");
  return ctx;
}
