import React from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from "react-native-maps";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { GpsPosition, LoRaNode } from "@/lib/models/telemetry";

interface LiveMapProps {
  hostPosition: GpsPosition;
  loraNodes: LoRaNode[];
  riskColor: string;
}

export function LiveMap({ hostPosition, loraNodes, riskColor }: LiveMapProps) {
  const colors = useColors();

  const region = {
    latitude: hostPosition.latitude,
    longitude: hostPosition.longitude,
    latitudeDelta: 0.008,
    longitudeDelta: 0.008,
  };

  return (
    <View
      style={[
        styles.mapContainer,
        { borderColor: colors.glassBorder, backgroundColor: colors.card },
      ]}
    >
      <View style={styles.mapHeader}>
        <MaterialCommunityIcons
          name="map-marker-radius"
          size={14}
          color={colors.electricBlue}
        />
        <Text
          style={[
            styles.mapTitle,
            { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
          ]}
        >
          V2V NETWORK
        </Text>
        <View style={[styles.nodeBadge, { backgroundColor: colors.electricBlue + "20" }]}>
          <Text style={[styles.nodeCount, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
            {loraNodes.length} NODES
          </Text>
        </View>
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        region={region}
        showsUserLocation={false}
        showsCompass={false}
        showsScale={false}
        showsMyLocationButton={false}
        mapType="mutedStandard"
        customMapStyle={darkMapStyle}
        scrollEnabled={false}
        zoomEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
      >
        <Circle
          center={{ latitude: hostPosition.latitude, longitude: hostPosition.longitude }}
          radius={200}
          strokeColor={riskColor + "80"}
          fillColor={riskColor + "15"}
          strokeWidth={1}
        />
        <Marker
          coordinate={{ latitude: hostPosition.latitude, longitude: hostPosition.longitude }}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={[styles.hostMarker, { borderColor: riskColor, backgroundColor: riskColor + "30" }]}>
            <MaterialCommunityIcons name="car" size={14} color={riskColor} />
          </View>
        </Marker>

        {loraNodes.map((node) => (
          <Marker
            key={node.id}
            coordinate={{ latitude: node.latitude, longitude: node.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={[styles.ghostMarker, { borderColor: colors.electricBlue }]}>
              <Text style={[styles.ghostLabel, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
                {node.label}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: riskColor }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Host</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.electricBlue }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Ghost Nodes</Text>
        </View>
        <Text style={[styles.coordText, { color: colors.mutedForeground }]}>
          {hostPosition.latitude.toFixed(4)}, {hostPosition.longitude.toFixed(4)}
        </Text>
      </View>
    </View>
  );
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#0D1117" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0D1117" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8B949E" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#21262D" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#30363D" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#161B22" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#30363D" }] },
];

const styles = StyleSheet.create({
  mapContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  mapHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mapTitle: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    flex: 1,
  },
  nodeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  nodeCount: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  map: {
    height: 200,
  },
  hostMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  ghostMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(88,166,255,0.15)",
  },
  ghostLabel: {
    fontSize: 8,
  },
  legend: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  coordText: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    marginLeft: "auto" as any,
  },
});
