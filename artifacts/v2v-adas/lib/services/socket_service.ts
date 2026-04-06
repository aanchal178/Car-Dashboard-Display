import type { TelemetryPacket, RiskLevel, LoRaNode } from "../models/telemetry";

type TelemetryListener = (packet: TelemetryPacket) => void;
type ConnectionListener = (connected: boolean) => void;

class SocketService {
  private listeners: TelemetryListener[] = [];
  private connectionListeners: ConnectionListener[] = [];
  private connected = false;
  private simulationInterval: ReturnType<typeof setInterval> | null = null;
  private baseLatitude = 37.7749;
  private baseLongitude = -122.4194;
  private time = 0;

  connect(serverUrl?: string) {
    this.connected = true;
    this.notifyConnectionListeners(true);
    this.startSimulation();
  }

  disconnect() {
    this.connected = false;
    this.notifyConnectionListeners(false);
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  onTelemetry(listener: TelemetryListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  onConnection(listener: ConnectionListener): () => void {
    this.connectionListeners.push(listener);
    return () => {
      this.connectionListeners = this.connectionListeners.filter(
        (l) => l !== listener
      );
    };
  }

  private notifyConnectionListeners(connected: boolean) {
    this.connectionListeners.forEach((l) => l(connected));
  }

  private generateLoRaNodes(time: number): LoRaNode[] {
    const nodes: LoRaNode[] = [];
    const count = 3 + Math.floor(Math.sin(time * 0.05) * 1.5 + 1.5);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + time * 0.02;
      const dist = 0.003 + Math.sin(time * 0.03 + i) * 0.001;
      nodes.push({
        id: `node-${i}`,
        label: `V${i + 1}`,
        rssi: -70 + Math.sin(time * 0.05 + i) * 20,
        latitude: this.baseLatitude + Math.cos(angle) * dist,
        longitude: this.baseLongitude + Math.sin(angle) * dist,
        speed: 30 + Math.sin(time * 0.07 + i * 1.3) * 20,
        bearing: (angle * 180) / Math.PI,
        lastSeen: Date.now(),
      });
    }
    return nodes;
  }

  private computeRisk(
    riskScore: number
  ): { level: RiskLevel; details: string } {
    if (riskScore < 25)
      return { level: "LOW", details: "All systems nominal. Road clear." };
    if (riskScore < 50)
      return {
        level: "MEDIUM",
        details: "Vehicle detected nearby. Maintain distance.",
      };
    if (riskScore < 75)
      return {
        level: "HIGH",
        details: "Collision risk elevated. Reduce speed.",
      };
    return { level: "CRITICAL", details: "Collision Risk: Brake Now!" };
  }

  private startSimulation() {
    this.simulationInterval = setInterval(() => {
      this.time += 1;
      const t = this.time;

      const speed = 60 + Math.sin(t * 0.03) * 25;
      const rssi = -75 + Math.sin(t * 0.04) * 20;
      const riskScore = Math.abs(
        (Math.sin(t * 0.02) * 40 + Math.sin(t * 0.07) * 30 + 50) % 100
      );
      const { level: riskLevel, details: riskDetails } =
        this.computeRisk(riskScore);

      const packet: TelemetryPacket = {
        timestamp: Date.now(),
        deviceId: "HOST-001",
        gps: {
          latitude: this.baseLatitude + Math.sin(t * 0.005) * 0.005,
          longitude: this.baseLongitude + Math.cos(t * 0.005) * 0.005,
          altitude: 50 + Math.sin(t * 0.01) * 5,
        },
        orientation: {
          yaw: (Math.sin(t * 0.02) * 30 * Math.PI) / 180,
          pitch: (Math.sin(t * 0.035) * 8 * Math.PI) / 180,
          roll: (Math.sin(t * 0.025) * 12 * Math.PI) / 180,
        },
        acceleration: {
          x: Math.sin(t * 0.04) * 0.5,
          y: Math.cos(t * 0.03) * 0.3,
          z: 9.8 + Math.sin(t * 0.05) * 0.1,
        },
        speed,
        rssi,
        snr: 8 + Math.sin(t * 0.06) * 4,
        riskLevel,
        riskScore,
        riskDetails,
        loraNodes: this.generateLoRaNodes(t),
      };

      this.listeners.forEach((l) => l(packet));
    }, 100);
  }
}

export const socketService = new SocketService();
