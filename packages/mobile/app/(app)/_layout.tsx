import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="home" />
      <Stack.Screen name="ads" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="withdraw" />
    </Stack>
  );
}
