import { Stack, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, View } from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function RootLayout() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  const auth = useQuery({
    queryKey: ["auth"],
    queryFn: async () => {
      try {
        const res = await api.auth.me.$get();
        return res.json();
      } catch {
        return null;
      }
    },
    enabled: false,
  });

  useEffect(() => {
    if (auth.data?.user) {
      router.replace("/(app)/home");
    } else {
      router.replace("/(auth)/login");
    }
    setReady(true);
  }, [auth.data]);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: "#fff" },
      }}
    >
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(app)" options={{ headerShown: false }} />
    </Stack>
  );
}
