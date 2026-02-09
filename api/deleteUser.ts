// api/deleteUser.ts
import { supabase } from "@/lib/supabase";

export async function deleteUser() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) throw new Error("User not authenticated");

  try {

    const { error } = await supabase.rpc('delete_user');

    if (error) {
      throw new Error(`Failed to delete account: ${error.message}`);
    }

    
    await supabase.auth.signOut();

    return { success: true };
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw error;
  }
}