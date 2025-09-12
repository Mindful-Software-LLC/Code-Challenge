import { Stack } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import { Redirect } from 'expo-router';

export default function RootLayout() {
  const { isSignedIn } = useAuth();

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#2C2C2E' },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="journal/[id]"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="journal/[id]/entry/[entryId]"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}