# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### V2V-ADAS Dashboard (artifacts/v2v-adas)

A high-performance futuristic automotive HMI mobile dashboard for a V2V-ADAS-LoRa system.

**Theme**: Deep Navy (#0D1117), Electric Blue (#58A6FF), Alert Red (#F85149)

**Features**:
- Dashboard screen with 3D-style animated vehicle (yaw/pitch/roll via Transform)
- Real-time telemetry tiles (glassmorphic) with sparkline charts — Speed, RSSI, XYZ acceleration, GPS
- AI Risk Indicator widget (Green/Yellow/Red/Critical) with pulsing animations
- Live Map showing host vehicle + ghost nodes (web: custom radar visualization; native: react-native-maps)
- Alert overlay notification system for driver alerts (slide-up with haptic feedback)
- LoRa Nodes tab listing all V2V network peers with RSSI quality indicators
- Alerts tab with full alert history log

**Architecture**:
- `lib/models/telemetry.ts` — TypeScript interfaces (TelemetryPacket, LoRaNode, etc.)
- `lib/services/socket_service.ts` — SocketService class (real-time data, currently simulating with 100ms intervals)
- `lib/providers/TelemetryProvider.tsx` — React Context for global telemetry state
- `lib/providers/AlertProvider.tsx` — React Context for alert management
- `components/` — VehicleView3D, TelemetryTile, RiskIndicator, LiveMap, AlertOverlay, etc.
- `app/(tabs)/` — Dashboard, Nodes, Alerts screens

**Packages added**: react-native-svg, react-native-maps@1.18.0

**Platform notes**: LiveMap uses `.web.tsx` / `.tsx` split for web compatibility (react-native-maps doesn't work on web)
