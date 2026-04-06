export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Orientation {
  yaw: number;
  pitch: number;
  roll: number;
}

export interface GpsPosition {
  latitude: number;
  longitude: number;
  altitude: number;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface LoRaNode {
  id: string;
  label: string;
  rssi: number;
  latitude: number;
  longitude: number;
  speed: number;
  bearing: number;
  lastSeen: number;
}

export interface TelemetryPacket {
  timestamp: number;
  deviceId: string;
  gps: GpsPosition;
  orientation: Orientation;
  acceleration: Vector3D;
  speed: number;
  rssi: number;
  snr: number;
  riskLevel: RiskLevel;
  riskScore: number;
  riskDetails: string;
  loraNodes: LoRaNode[];
}

export interface SparklinePoint {
  value: number;
  timestamp: number;
}
