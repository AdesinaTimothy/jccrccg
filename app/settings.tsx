import { deleteUser } from "@/api/deleteUser";
import AccountComp from "@/components/AccountComp";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/authStore";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";

const settings = () => {
  const signOut = useAuthStore((state) => state.signOut);
  const [isDeleting, setIsDeleting] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const getUserData = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setUserEmail(session.user.email || "");
        setUserName(session.user.user_metadata?.name || "Timothy");
      }
    };

    getUserData();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      Alert.alert("Signed out", "You have successfully signed out.");
    } catch (error) {
      console.error("Error signing out:", error);
      Alert.alert("Error", "Something went wrong while signing out.");
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account?\n\nThis action cannot be undone and will permanently delete:\n\n• All your personal data\n• Your fluid logs and history\n• Your settings and preferences\n\nYou will need to create a new account to use the app again.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: confirmDeleteAccount,
        },
      ],
    );
  };

  const confirmDeleteAccount = async () => {
    setIsDeleting(true);

    try {
      await deleteUser();

      Alert.alert(
        "Account Deleted",
        "Your account and all associated data have been permanently deleted.",
        [
          {
            text: "OK",
            onPress: () => {},
          },
        ],
      );
    } catch (error) {
      console.error("Error deleting account:", error);
      Alert.alert(
        "Error",
        "Failed to delete your account. Please try again or contact support if the problem persists.",
        [{ text: "OK" }],
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View className="flex-1 p-4 ">
      <View className="flex-row gap-5 items-center">
        <View className="bg-green-500 p-4 rounded-full h-16 w-16 items-center justify-center">
          <Text className="text-white text-2xl font-bold">{userName[0]}</Text>
        </View>
        <View className="flex gap-1">
          <Text className="text-gray-900 font-bold">{userName}</Text>
          <Text className="text-gray-500">{userEmail}</Text>
        </View>
      </View>

      <View className="flex gap-1 mt-6">
        <View>
          <Text className="text-MD text-gray-500">Resources</Text>
        </View>

        <View className="flex gap-2 ">
          <AccountComp
            label="Rate in App Store"
            leftIcon="star-half"
            leftIconColor="#FFFFFF"
            leftIconBg="#32ADE6"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() => console.log("Custom press!")}
            disabled={false}
          />
          <AccountComp
            label="Feature Request"
            leftIcon="hand-right"
            leftIconColor="#FFFFFF"
            leftIconBg="#5856D6"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() => console.log("Custom press!")}
            disabled={false}
          />
          <AccountComp
            label="App Feedback"
            leftIcon="chatbox-ellipses"
            leftIconColor="#FFFFFF"
            leftIconBg="#9966CC"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() => console.log("Custom press!")}
            disabled={false}
          />

          <AccountComp
            label="Help & Support"
            leftIcon="help-circle"
            leftIconColor="#FFFFFF"
            leftIconBg="#00C7BE"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() =>
              WebBrowser.openBrowserAsync("https://www.renalpal.com/legal")
            }
            disabled={false}
          />
        </View>
      </View>

      <View className="flex gap-1 mt-6">
        <View>
          <Text className="text-MD text-gray-500">Legal</Text>
        </View>

        <View className="flex gap-2 ">
          <AccountComp
            label="Terms and Conditions"
            leftIcon="document-text"
            leftIconColor="#FFFFFF"
            leftIconBg="#FF9500"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() =>
              WebBrowser.openBrowserAsync("https://www.renalpal.com/legal")
            }
            disabled={false}
          />
          <AccountComp
            label="Privacy Policy"
            leftIcon="document-lock"
            leftIconColor="#FFFFFF"
            leftIconBg="#9F6CB8"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() =>
              WebBrowser.openBrowserAsync("https://www.renalpal.com/legal")
            }
            disabled={false}
          />
          <AccountComp
            label="Support Email"
            leftIcon="mail"
            leftIconColor="#FFFFFF"
            leftIconBg="#34C759"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={() =>
              WebBrowser.openBrowserAsync("https://www.renalpal.com/legal")
            }
            disabled={false}
          />
        </View>
      </View>
      <View className="flex gap-1 mt-6">
        <View>
          <Text className="text-MD text-gray-500">Account</Text>
        </View>

        <View className="flex gap-2 ">
          <AccountComp
            label="Logout"
            leftIcon="log-out"
            leftIconColor="#FFFFFF"
            leftIconBg="#DC4661"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={handleSignOut}
            disabled={false}
          />
          <AccountComp
            label="Delete Account"
            leftIcon="trash"
            leftIconColor="#FFFFFF"
            leftIconBg="#FF3B30"
            rightIcon="chevron-forward"
            rightIconColor="#6B7280"
            href="/meds"
            onPress={handleDeleteAccount}
            disabled={isDeleting}
          />
        </View>

        {isDeleting && (
          <View className="absolute inset-0 bg-black/50 items-center justify-center">
            <ActivityIndicator size="large" color="#FF3B30" />
            <Text className="text-white mt-4">Deleting account...</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default settings;

const styles = StyleSheet.create({});
