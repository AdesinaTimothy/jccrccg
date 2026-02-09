// components/HomeMedicationCard.tsx
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface HomeMedicationCardProps {
  med: {
    id: string;
    name: string;
    dosage?: string;
    time?: string;
    withDialysis?: boolean;
    color?: string;
  };
  onMarkTaken?: (id: string) => void;
  onMarkUntaken?: (id: string) => void;
  isTakenToday?: boolean;
}

export default function HomeMedicationCard({
  med,
  onMarkTaken,
  onMarkUntaken,
  isTakenToday = false,
}: HomeMedicationCardProps) {
  const [isMarking, setIsMarking] = useState(false);

  const handleCheckboxPress = async () => {
    if (isMarking) return;

    if (isTakenToday) {
      if (onMarkUntaken) {
        setIsMarking(true);
        await onMarkUntaken(med.id);
        setIsMarking(false);
      }
    } else {
      // Mark as taken
      if (onMarkTaken) {
        setIsMarking(true);
        await onMarkTaken(med.id);
        setIsMarking(false);
      }
    }
  };

  return (
    <View className="rounded-xl bg-white p-3 shadow-sm">
      <View className="flex-row items-center justify-between">
        {/* Left side - Medication info */}
        <View className="flex-row items-center flex-1">
          <View
            className={`mr-3 h-11 w-11 items-center justify-center rounded-full ${
              isTakenToday
                ? "bg-green-100"
                : med.color
                ? med.color + "20"
                : "bg-red-100"
            }`}
          >
            <Image
              style={styles.image}
              source={require("../assets/images/drugs.png")}
              contentFit="cover"
              transition={1000}
            />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-slate-900">
              {med.name}
            </Text>
            {med.dosage && (
              <Text className="text-sm text-slate-500">{med.dosage}</Text>
            )}
            {med.time && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="time-outline" size={14} color="#64748b" />
                <Text className="text-xs font-medium text-slate-600">
                  {med.time}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Right side - Checkbox with label */}
        <View className="items-end  gap-1">
          <Text
            className={`text-[10px] mb-1 ${
              isTakenToday ? "text-green-600" : "text-gray-500"
            }`}
          >
            {isTakenToday ? "Taken" : "Mark as taken"}
          </Text>
          <TouchableOpacity
            onPress={handleCheckboxPress}
            disabled={isMarking}
            className={`h-8 w-8 rounded-lg items-center justify-center ${
              isTakenToday ? "bg-green-500" : "bg-gray-200"
            }`}
          >
            {isTakenToday && (
              <Ionicons name="checkmark" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Dialysis Badge */}
      {med.withDialysis && (
        <View className="mt-3 self-start rounded-full bg-blue-50 px-3 py-1">
          <View className="flex-row items-center gap-1">
            <Ionicons name="water-outline" size={12} color="#3b82f6" />
            <Text className="text-xs font-semibold text-blue-700">
              With dialysis
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 24,
    height: 24,
  },
});
