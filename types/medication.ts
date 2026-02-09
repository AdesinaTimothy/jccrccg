

export interface Medication {
  id: string;
  name: string;
  dosage?: string;
  time?: string;
  frequency?: string;
  withDialysis?: boolean;
  reminderEnabled?: boolean;
  color?: string;
  notification_id?: string;
}

export interface MedicationCardProps {
  med: Medication;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onMarkTaken?: (id:string) => void;
  isTakenToday?: boolean;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  profile_id: string;
  taken_at: string;
  created_at?: string;
}