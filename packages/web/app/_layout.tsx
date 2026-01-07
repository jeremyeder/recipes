import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { colors } from "@/constants/theme";
import { useStore } from "@/services/store";

export default function RootLayout() {
  const loadRecipes = useStore((state) => state.loadRecipes);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#000" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: colors.backgrounds.app },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Recipes" }} />
        <Stack.Screen name="add" options={{ title: "Add Recipe", presentation: "modal" }} />
        <Stack.Screen name="edit" options={{ title: "Edit Recipe", presentation: "modal" }} />
        <Stack.Screen name="recipe/[id]" options={{ title: "Recipe" }} />
        <Stack.Screen name="print/[id]" options={{ title: "Print Recipe", headerShown: false }} />
      </Stack>
    </>
  );
}
