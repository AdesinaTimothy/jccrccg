import { Medication } from "@/types/medication";
import { supabase } from "../lib/supabase";
import { getUserProfile } from "./getUserProfile";

export async function fetchMedications() {
  const profile = await getUserProfile();
  const { id: profileId } = profile;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("User not authenticated");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medications?profile_id=eq.${profileId}&select=*`,
    {
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    console.error('Fetch medications error:', error);
    throw new Error('Failed to fetch medications');
  }

  const data = await response.json();
  return data; 
}

export async function deleteMedication(medId: string) {
  const profile = await getUserProfile();
  const { id: profileId } = profile;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("User not authenticated");

  
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medications?id=eq.${medId}&profile_id=eq.${profileId}`,
    {
      method: "DELETE",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation", 
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    console.error("Delete medication error:", error);
    throw new Error("Failed to delete medication");
  }

  const deletedRows = await response.json();
  return deletedRows; 
}



//Function to add Medication
export async function addMedication(medication: Omit<Medication, "id">) {
  const profile = await getUserProfile();
  const { id: profileId } = profile;
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("User not authenticated");
  const payload = {
    name: medication.name,
    dosage: medication.dosage,
    frequency: medication.frequency,
    time: medication.time,
    with_dialysis: medication.withDialysis, // Convert to snake_case
    profile_id: profileId,
  };
  
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medications`,
    {
      method: "POST",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation", 
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw error; 
  }
  const newMed = await response.json();
  return newMed[0]; 
}

export async function editMedication(
  medicationId: string,
  medication: Omit<Medication, "id" | "profile_id">
) {
  const profile = await getUserProfile();
  const { id: profileId } = profile;
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("User not authenticated");
  }

  const payload = {
    name: medication.name,
    dosage: medication.dosage,
    frequency: medication.frequency,
    time: medication.time,
    with_dialysis: medication.withDialysis, 
    notification_id: medication.notification_id,
    profile_id: profileId,
    
  };


  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medications?id=eq.${medicationId}`,
    {
      method: "PATCH",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw error; 
  }

  const data = await response.json();
  return data[0];
}


//Function to log Medication marked taken

export async function logMedicationTaken(medicationId: string) {
   const profile = await getUserProfile();
  const { id: profileId } = profile;
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("User not authenticated");
  }

  const payload = {
    medication_id: medicationId,
    profile_id: profileId,
    taken_at: new Date().toISOString(),
  };

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medication_logs`,
    {
      method: "POST",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  const data = await response.json();
  return data[0];
}

//Function to get medication logs for today: 
export async function getMedicationLogsForToday() {
  const profile = await getUserProfile();
  const { id: profileId } = profile;
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("User not authenticated");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medication_logs?profile_id=eq.${profileId}&taken_at=gte.
    ${today.toISOString()}&taken_at=lt.${tomorrow.toISOString()}&select=*`,
    {
      method: "GET",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  const data = await response.json();
  return data || [];
}

// api/logMedication.ts - Add this function

export async function unmarkMedicationTaken(medicationId: string) {
  const profile = await getUserProfile();
  const { id: profileId } = profile;

  if (!profileId) {
    throw new Error("Profile ID not found");
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("User not authenticated");

  // Delete today's log for this medication
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/medication_logs?profile_id=eq.${profileId}&medication_id=eq.${medicationId}&taken_at=gte.${today.toISOString()}&taken_at=lt.${tomorrow.toISOString()}`,
    {
      method: "DELETE",
      headers: {
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  return true;
}