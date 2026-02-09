import { fetchFluidLimit } from "@/api/fluidLimit";
import { usePush } from "@/hooks/usePush";
import { useAuthStore } from "@/store/authStore";
import { useFluidLimitStore } from "@/store/fluidStore";
import * as Notifications from "expo-notifications";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import "react-native-url-polyfill/auto";

export default function Index() {
  const { registerForPushNotificationsAsync } = usePush();
  const [expoPushToken, setExpoPushToken] = useState("");
  const { user, initialized } = useAuthStore();
  const { setFluidLimit } = useFluidLimitStore();

  useEffect(() => {
    // Register for push notifications
    registerForPushNotificationsAsync()
      .then((token) => {
        // console.log("Push notification token:", token);
        if (token) {
          setExpoPushToken(token);
        }
      })
      .catch((error) => {
        console.error("Error registering for push notifications:", error);
      });
  }, []);

  useEffect(() => {
    fetchFluidLimit().then(setFluidLimit);
  }, []);

  useEffect(() => {
    const checkPermissions = async () => {
      const { status } = await Notifications.getPermissionsAsync();
    };

    checkPermissions();
  }, []);

  // Add notification listeners
  useEffect(() => {
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        alert("Notification received: " + notification.request.content.title);
      },
    );

    // Handle notification tapped
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        alert("Notification tapped!");
      });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  if (!initialized) {
    return null;
  }

  // If authenticated, go to tabs
  if (user) {
    // return <Redirect href="/(tabs)/home" />;
    return <Redirect href="/onboarding/screen1" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
