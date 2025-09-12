import { useClerk } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { Text } from "@rneui/themed";

export const SignOutButton = () => {
  const { signOut } = useClerk();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch (err) {
      console.error(JSON.stringify(err, null, 2));
    }
  };

  return (
    <Text
      onPress={handleSignOut}
      style={{
        color: "#6B8E5A",
        fontSize: 14,
        fontWeight: "500",
      }}
    >
      Sign out
    </Text>
  );
};
