import { colors } from "@/constants/theme";
import { monthKey, useMonthlyPlan } from "@/hooks/useMonthlyPlan";
import { ShoppingItem, ShoppingItemInput } from "@/types/shopping";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  items: ShoppingItem[];
  total: number;
  onAdd: (data: ShoppingItemInput) => unknown;
};

const rupiah = (value: number) => "Rp" + value.toLocaleString("id-ID");
const normalize = (name: string) => name.trim().toLowerCase();

export function MonthlyPlanner({ items, total, onAdd }: Props) {
  const { budget, routine, appliedMonth, ready, update } = useMonthlyPlan();
  const [queue, setQueue] = useState<ShoppingItemInput[]>([]);
  const [message, setMessage] = useState("");
  const busy = useRef(false);

  // Tambahkan satu per satu supaya onAdd selalu memakai data daftar terbaru.
  useEffect(() => {
    if (!queue.length || busy.current) return;
    busy.current = true;
    const [next, ...rest] = queue;
    Promise.resolve(onAdd(next))
      .then(() => setQueue(rest))
      .catch(() => {
        setQueue([]);
        setMessage("Sebagian barang gagal ditambahkan. Coba tekan lagi.");
      })
      .finally(() => {
        busy.current = false;
      });
  }, [queue]);

  if (!ready) return null;

  const monthName = new Date().toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const isNewMonth = routine.length > 0 && appliedMonth !== monthKey();
  const routineTotal = routine.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0,
  );
  const left = budget - total;

  const saveRoutine = () => {
    const copy = items.map((item) => {
      // Buang id dan status beli; sisanya disimpan sebagai barang rutin.
      const { id, isPurchased, ...data } = item;
      return data as unknown as ShoppingItemInput;
    });
    update({ routine: copy, appliedMonth: monthKey() });
    setMessage(`${copy.length} barang disimpan sebagai belanja rutin.`);
  };

  const applyRoutine = () => {
    const existing = new Set(items.map((i) => normalize(i.name)));
    const missing = routine.filter((i) => !existing.has(normalize(i.name)));
    setQueue(missing);
    update({ appliedMonth: monthKey() });
    const skipped = routine.length - missing.length;
    setMessage(
      `${missing.length} barang ditambahkan` +
        (skipped ? `, ${skipped} dilewati karena sudah ada di daftar.` : "."),
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Belanja bulanan {monthName}</Text>

      <Text style={styles.label}>Anggaran bulan ini (Rp)</Text>
      <TextInput
        value={budget ? budget.toLocaleString("id-ID") : ""}
        onChangeText={(text) =>
          update({ budget: Number(text.replace(/\D/g, "")) })
        }
        keyboardType="number-pad"
        placeholder="Contoh: 1.500.000"
        placeholderTextColor="#9AA39A"
        style={styles.input}
      />
      {budget > 0 && (
        <Text style={[styles.note, left < 0 && { color: colors.danger }]}>
          {left >= 0
            ? `Sisa anggaran dari daftar saat ini: ${rupiah(left)}`
            : `Daftar melebihi anggaran sebesar ${rupiah(-left)}`}
        </Text>
      )}

      <Text style={styles.note}>
        {routine.length
          ? `${routine.length} barang rutin, perkiraan ${rupiah(routineTotal)}`
          : "Belum ada barang rutin. Isi daftar belanja, lalu simpan sebagai rutin."}
      </Text>
      {isNewMonth && (
        <Text style={styles.reminder}>
          Belanja rutin bulan ini belum ditambahkan.
        </Text>
      )}

      <View style={styles.row}>
        {routine.length > 0 && (
          <Pressable
            style={styles.primary}
            onPress={applyRoutine}
            disabled={queue.length > 0}
          >
            <Text style={styles.primaryText}>Tambahkan barang rutin</Text>
          </Pressable>
        )}
        {items.length > 0 && queue.length === 0 && (
          <Pressable style={styles.secondary} onPress={saveRoutine}>
            <Text style={styles.secondaryText}>
              {routine.length
                ? "Ganti rutin dengan daftar ini"
                : "Simpan sebagai rutin"}
            </Text>
          </Pressable>
        )}
      </View>
      {!!message && <Text style={styles.note}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAECE5",
    padding: 16,
    marginTop: 13,
  },
  title: {
    color: colors.heading,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 12,
  },
  label: { color: colors.muted, fontSize: 11, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#E8EAE2",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    color: colors.heading,
    fontSize: 14,
  },
  note: { color: colors.muted, fontSize: 11, marginTop: 8 },
  reminder: { color: "#9B5A2E", fontSize: 11, fontWeight: "800", marginTop: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  primary: {
    backgroundColor: "#245C43",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  primaryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  secondary: {
    backgroundColor: "#E6EEE2",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  secondaryText: { color: "#315D43", fontSize: 11, fontWeight: "800" },
});
