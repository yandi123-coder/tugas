import { ShoppingItemInput } from "@/types/shopping";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const KEY = "monthly-plan-v1";

type Plan = {
  budget: number;
  routine: ShoppingItemInput[];
  appliedMonth: string; // contoh: "2026-12"
};

const emptyPlan: Plan = { budget: 0, routine: [], appliedMonth: "" };

export const monthKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

export function useMonthlyPlan() {
  const [plan, setPlan] = useState<Plan>(emptyPlan);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setPlan({ ...emptyPlan, ...JSON.parse(raw) });
        setReady(true);
      })
      // Jika gagal dibaca, ready tetap false agar data lama tidak tertimpa.
      .catch((e) => console.warn("Gagal memuat rencana bulanan", e));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(plan)).catch((e) =>
      console.warn("Gagal menyimpan rencana bulanan", e),
    );
  }, [plan, ready]);

  const update = (changes: Partial<Plan>) =>
    setPlan((current) => ({ ...current, ...changes }));

  return { ...plan, ready, update };
}
