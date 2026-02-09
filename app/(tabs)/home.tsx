import { getFluidEntries } from "@/api/addFluid";
import {
  fetchMedications,
  getMedicationLogsForToday,
  logMedicationTaken,
  unmarkMedicationTaken,
} from "@/api/medication";
import { DecorativeCircles } from "@/components/Decorative";
import FeatureCard from "@/components/FeatureCard";
import HomeMedicationCard from "@/components/HomeMedicationCard";
import { getNextMedication } from "@/services/medication.service";
import { useFluidLimitStore, useFluidTakenStore } from "@/store/fluidStore";
import { FluidEntry } from "@/types/fluid";
import { Medication, MedicationLog } from "@/types/medication";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const home = () => {
  const router = useRouter();

  const [nextMedication, setNextMedication] = useState<Medication | null>(null);
  const { fluidLimit, setFluidLimit } = useFluidLimitStore();
  const { fluidTakenToday, setFluidTakenToday } = useFluidTakenStore();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [takenToday, setTakenToday] = useState<Set<string>>(new Set());
  const [takenTodayTotal, setTakenTodayTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [fluids, setFluids] = useState<FluidEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadNextMed = async () => {
        const med = await getNextMedication();
        setNextMedication(med);
      };

      loadNextMed();
    }, []),
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const meds = await fetchMedications();
      setMedications(meds);

      const logs = await getMedicationLogsForToday();
      const logsTotal = logs.length;
      setTakenTodayTotal(logsTotal);

      const takenIds = new Set<string>(
        logs.map((log: MedicationLog) => log.medication_id),
      );
      setTakenToday(takenIds);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkTaken = async (medicationId: string) => {
    try {
      await logMedicationTaken(medicationId);
      setTakenToday((prev) => new Set([...prev, medicationId]));
      Alert.alert("Success", "Medication marked as taken!");
    } catch (error) {
      console.error("Error marking medication:", error);
      Alert.alert("Error", "Failed to mark medication as taken");
    }

    await loadData();
  };

  const handleMarkUntaken = async (medicationId: string) => {
    try {
      await unmarkMedicationTaken(medicationId);
      setTakenToday((prev) => {
        const newSet = new Set(prev);
        newSet.delete(medicationId);
        return newSet;
      });
      Alert.alert("Success", "Medication unmarked!");
    } catch (error) {
      console.error("Error unmarking medication:", error);
      Alert.alert("Error", "Failed to unmark medication");
    }

    await loadData();
  };
  const todaysMedications = medications.filter((med) => med.time);

  //UseEffect to log Today's fluid everytime the screen shows
  useEffect(() => {
    const allFluidLogs = async () => {
      try {
        const allfluids = await getFluidEntries();

        if (Array.isArray(allfluids)) {
          setFluids(allfluids);
          const total = allfluids.reduce((sum, f) => sum + f.amount, 0);
          setFluidTakenToday(total);
        } else {
          setFluids([]);
        }
      } catch (error: any) {
        console.error("Error loading fluids:", error);
        setFluids([]);
      }
    };

    allFluidLogs();
  }, []);

  return (
    <View className="flex-1">
      <LinearGradient
        colors={["#3b82f6", "#1d4ed8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 350,
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30,
        }}
      >
        <DecorativeCircles />
        <SafeAreaView className="flex-1 p-4">
          <View className="flex-row items-center justify-end">
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              className="p-2 bg-white/15 rounded-full "
            >
              <Ionicons name="person-circle-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>

          <View className="flex items-center gap-8 mt-6">
            <View className="flex items-center ">
              <Text className="text-[32px] font-bold text-white mb-2 tracking-[0.5px]">
                Dialysis Companion
              </Text>
              <Text className="text-[16px] font-medium text-white">
                Your partner in kidney care
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3 mt-5 w-full px-4">
            {/* Fluid Card */}
            <View className="flex-1 bg-white/15 py-3 px-4 rounded-2xl border border-white/10">
              <View className="flex-row items-center gap-2 mb-1">
                <Ionicons name="water-outline" size={16} color="white" />
                <Text className="text-white/70 text-[11px] font-semibold uppercase tracking-wide">
                  Fluid
                </Text>
              </View>
              <Text className="text-white font-bold text-[20px]">
                {fluidTakenToday}ml
              </Text>
              <Text className="text-white/60 text-[11px]">
                of {fluidLimit}ml limit
              </Text>
            </View>

            {/* Meds Card */}
            <View className="flex-1 bg-white/15 py-3 px-4 rounded-2xl border border-white/10">
              <View className="flex-row items-center gap-2 mb-1">
                <Ionicons name="medical-outline" size={16} color="white" />
                <Text className="text-white/70 text-[11px] font-semibold uppercase tracking-wide">
                  Meds
                </Text>
              </View>
              <Text className="text-white font-bold text-[20px]">
                {takenTodayTotal}/{medications.length}
              </Text>
              <Text className="text-white/60 text-[11px]">taken today</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
      <ScrollView className="flex-1">
        <View className="flex-1 p-6">
          <View>
            {nextMedication && (
              <View className="flex gap-2 mb-4">
                <Text className="text-gray-700 text-xl font-bold ">
                  Next Medication
                </Text>
                <View className=" bg-white rounded-2xl py-4 px-4 flex-row items-center justify-between border border-violet-100 shadow-sm shadow-violet-400/20">
                  {/* Left side */}

                  <View className="flex-row items-center gap-[14px] flex-1">
                    <View className="w-[46px] h-[46px] rounded-[14px] bg-violet-100 items-center justify-center">
                      <Ionicons
                        name="medkit-outline"
                        size={20}
                        color="#8b5cf6"
                      />
                    </View>

                    <View>
                      <Text className="text-[15px] font-semibold text-slate-800">
                        {nextMedication.name}
                      </Text>
                      <Text className="text-[12px] text-slate-400 mt-[2px]">
                        {nextMedication.dosage}
                      </Text>
                    </View>
                  </View>

                  {/* Right side */}
                  <View className="flex-row items-center gap-[5px] bg-violet-100 px-[10px] py-[6px] rounded-full">
                    <Ionicons name="time-outline" size={14} color="#8b5cf6" />
                    <Text className="text-[13px] font-semibold text-violet-500">
                      {nextMedication.time}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          <View className="flex gap-3 mb-3 mt-5">
            <Text className="text-gray-700 text-xl font-bold ">
              Quick Actions
            </Text>
          </View>
          <View className="flex-1 gap-4">
            <View className="flex-row gap-2">
              <FeatureCard
                title="Add Fluid"
                iconName="water-outline"
                iconColor="#38bdf8"
                iconBgColor="#38bdf815"
                onPress={() => router.push("/(tabs)/fluid")}
              />
              <FeatureCard
                title="Medications"
                iconName="bandage-outline"
                iconColor="#a78bfa"
                iconBgColor="#a78bfa15"
                onPress={() => router.push("/(tabs)/meds")}
              />
              <FeatureCard
                title="Learn"
                iconName="book-outline"
                iconColor="#34d399"
                iconBgColor="#34d39915"
                onPress={() => router.push("/learn")}
              />
              <FeatureCard
                title="Quiz"
                iconName="school-outline"
                iconColor="#fb923c"
                iconBgColor="#fb923c15"
                onPress={() => router.push("/quiz")}
              />
            </View>

            <View className="mt-5">
              <Text className="text-gray-700 text-xl font-bold ">
                Today's Medications
              </Text>
              <Text className="text-gray-600 mb-4 mt-2">
                {todaysMedications.length} medication
                {todaysMedications.length !== 1 ? "s" : ""} scheduled
              </Text>

              {todaysMedications.length === 0 ? (
                <View className="bg-white rounded-xl p-8 items-center">
                  <Text className="text-gray-500 text-center">
                    No medications scheduled for today
                  </Text>
                </View>
              ) : (
                <View className="gap-4">
                  {todaysMedications.map((med) => (
                    <HomeMedicationCard
                      key={med.id}
                      med={med}
                      onMarkTaken={handleMarkTaken}
                      isTakenToday={takenToday.has(med.id)}
                      onMarkUntaken={handleMarkUntaken}
                    />
                  ))}
                </View>
              )}
            </View>

            <View className="flex bg-white gap-3 p-6 mt-3 rounded-3xl border border-gray-200">
              <Text className="text-gray-800 text-xl font-bold ">
                Welcome to Renapal Hub
              </Text>
              <Text className="text-gray-500 text-md leading-6">
                This app is designed to support you throughout your dialysis
                journey. Track your daily fluid intake, manage medications,
                monitor your health, and stay on top of your treatment schedule.
              </Text>
            </View>

            <View className="flex justify-center items-center">
              <Text className="text-sm text-gray-500">
                Built and developed by a team of dialysis nurses 👩‍⚕️
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default home;

const styles = StyleSheet.create({
  progressContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  progressTextContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  progressDetails: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
  },
  progressPercentage: {
    fontSize: 36,
    fontWeight: "bold",
    color: "white",
  },
  progressLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
  },
  progressRing: {
    transform: [{ rotate: "-90deg" }],
  },
});
