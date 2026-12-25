import { colors } from "@/constants/theme";
import { ShoppingItem } from "@/types/shopping";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const rupiah = (value: number) => "Rp" + value.toLocaleString("id-ID");

export function CategoryChart({ items }: { items: ShoppingItem[] }) {
  const totals: Record<string, number> = {};
  items.forEach((item) => {
    totals[item.category] = (totals[item.category] || 0) + item.price * item.quantity;
  });

  const data = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = data.length ? data[0][1] : 0;
  if (!max) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Perkiraan belanja per kategori</Text>
      {data.map(([category, value]) => (
        <View key={category} style={styles.row}>
          <View style={styles.labels}>
            <Text style={styles.name}>{category}</Text>
            <Text style={styles.value}>{rupiah(value)}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(value / max) * 100}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#FFFFFF", borderRadius: 17, borderWidth: 1, borderColor: "#EAECE5", padding: 16, marginTop: 13 },
  title: { color: colors.heading, fontSize: 16, fontWeight: "900", marginBottom: 4 },
  row: { marginTop: 10 },
  labels: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginBottom: 5 },
  name: { flex: 1, color: colors.muted, fontSize: 11 },
  value: { color: colors.heading, fontSize: 11, fontWeight: "800" },
  track: { height: 10, borderRadius: 5, backgroundColor: "#EAECE5", overflow: "hidden" },
  bar: { height: 10, borderRadius: 5, backgroundColor: "#245C43" },
});