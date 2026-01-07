import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { Button } from "@/components/Button";
import { ErrorMessage } from "@/components/ErrorMessage";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useStore } from "@/services/store";
import type { RecipeCreate } from "@/types/recipe";

export default function EditRecipeScreen() {
  const { pendingRecipe, saveRecipe, isLoading, error, clearError, clearPendingRecipe } = useStore();

  const [recipe, setRecipe] = useState<RecipeCreate>(
    pendingRecipe || {
      title: "",
      description: "",
      servings: "",
      prep_time: "",
      cook_time: "",
      ingredients: [],
      instructions: [],
      notes: "",
    }
  );

  const [ingredientsText, setIngredientsText] = useState(recipe.ingredients.join("\n"));
  const [instructionsText, setInstructionsText] = useState(recipe.instructions.join("\n"));

  const updateField = (field: keyof RecipeCreate, value: string) => {
    setRecipe((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    const recipeToSave: RecipeCreate = {
      ...recipe,
      ingredients: ingredientsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      instructions: instructionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const saved = await saveRecipe(recipeToSave);
    if (saved) {
      clearPendingRecipe();
      router.replace(`/recipe/${saved.id}`);
    }
  };

  const handleCancel = () => {
    clearPendingRecipe();
    router.back();
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {error && <ErrorMessage message={error} onDismiss={clearError} />}

      {/* Title */}
      <View style={styles.field}>
        <Text style={styles.label}>Title *</Text>
        <TextInput style={styles.input} placeholder="Recipe title" placeholderTextColor={colors.content.tertiary} value={recipe.title} onChangeText={(v) => updateField("title", v)} />
      </View>

      {/* Description */}
      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Brief description of the recipe" placeholderTextColor={colors.content.tertiary} value={recipe.description || ""} onChangeText={(v) => updateField("description", v)} multiline numberOfLines={3} />
      </View>

      {/* Time & Servings Row */}
      <View style={styles.row}>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Servings</Text>
          <TextInput style={styles.input} placeholder="4 servings" placeholderTextColor={colors.content.tertiary} value={recipe.servings || ""} onChangeText={(v) => updateField("servings", v)} />
        </View>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Prep Time</Text>
          <TextInput style={styles.input} placeholder="15 min" placeholderTextColor={colors.content.tertiary} value={recipe.prep_time || ""} onChangeText={(v) => updateField("prep_time", v)} />
        </View>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Cook Time</Text>
          <TextInput style={styles.input} placeholder="30 min" placeholderTextColor={colors.content.tertiary} value={recipe.cook_time || ""} onChangeText={(v) => updateField("cook_time", v)} />
        </View>
      </View>

      {/* Ingredients */}
      <View style={styles.field}>
        <Text style={styles.label}>Ingredients *</Text>
        <Text style={styles.hint}>One ingredient per line</Text>
        <TextInput style={[styles.input, styles.largeTextArea]} placeholder="1 cup flour&#10;2 eggs&#10;1/2 cup sugar" placeholderTextColor={colors.content.tertiary} value={ingredientsText} onChangeText={setIngredientsText} multiline numberOfLines={8} textAlignVertical="top" />
      </View>

      {/* Instructions */}
      <View style={styles.field}>
        <Text style={styles.label}>Instructions *</Text>
        <Text style={styles.hint}>One step per line</Text>
        <TextInput style={[styles.input, styles.largeTextArea]} placeholder="Preheat oven to 350°F&#10;Mix dry ingredients&#10;Add wet ingredients" placeholderTextColor={colors.content.tertiary} value={instructionsText} onChangeText={setInstructionsText} multiline numberOfLines={10} textAlignVertical="top" />
      </View>

      {/* Notes */}
      <View style={styles.field}>
        <Text style={styles.label}>Notes</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Tips, variations, or storage instructions" placeholderTextColor={colors.content.tertiary} value={recipe.notes || ""} onChangeText={(v) => updateField("notes", v)} multiline numberOfLines={3} />
      </View>

      {/* Source URL (read-only if present) */}
      {recipe.source_url && (
        <View style={styles.field}>
          <Text style={styles.label}>Source</Text>
          <Text style={styles.sourceUrl}>{recipe.source_url}</Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button title="Cancel" onPress={handleCancel} variant="secondary" style={styles.actionButton} />
        <Button title="Save Recipe" onPress={handleSave} loading={isLoading} disabled={!recipe.title.trim() || !ingredientsText.trim() || !instructionsText.trim()} style={styles.actionButton} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgrounds.app,
    padding: spacing.lg,
  },
  field: {
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  flex1: {
    flex: 1,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.content.primary,
    marginBottom: spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  hint: {
    fontSize: typography.sizes.xs,
    color: colors.content.tertiary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.backgrounds.input,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.content.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  largeTextArea: {
    minHeight: 150,
    textAlignVertical: "top",
  },
  sourceUrl: {
    fontSize: typography.sizes.sm,
    color: colors.semantic.primary,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xxl,
  },
  actionButton: {
    flex: 1,
  },
});
