import { Link, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Button } from "@/components/Button";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { api } from "@/services/api";
import { useStore } from "@/services/store";

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentRecipe, isLoading, error, loadRecipe, deleteRecipe, clearError, clearCurrentRecipe } = useStore();

  useEffect(() => {
    if (id) {
      loadRecipe(parseInt(id, 10));
    }
    return () => clearCurrentRecipe();
  }, [id, loadRecipe, clearCurrentRecipe]);

  const handleDelete = () => {
    if (Platform.OS === "web") {
      if (confirm("Are you sure you want to delete this recipe?")) {
        performDelete();
      }
    } else {
      Alert.alert("Delete Recipe", "Are you sure you want to delete this recipe?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: performDelete },
      ]);
    }
  };

  const performDelete = async () => {
    if (currentRecipe) {
      const success = await deleteRecipe(currentRecipe.id);
      if (success) {
        router.replace("/");
      }
    }
  };

  const handlePrint = () => {
    if (currentRecipe) {
      const printUrl = api.getPrintUrl(currentRecipe.id);
      if (Platform.OS === "web") {
        window.open(printUrl, "_blank");
      } else {
        Linking.openURL(printUrl);
      }
    }
  };

  const handleDownloadPdf = () => {
    if (currentRecipe) {
      const pdfUrl = api.getPdfUrl(currentRecipe.id);
      if (Platform.OS === "web") {
        window.open(pdfUrl, "_blank");
      } else {
        Linking.openURL(pdfUrl);
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading recipe..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => id && loadRecipe(parseInt(id, 10))} onDismiss={clearError} />;
  }

  if (!currentRecipe) {
    return <ErrorMessage message="Recipe not found" onDismiss={() => router.back()} />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{currentRecipe.title}</Text>
        {currentRecipe.description && <Text style={styles.description}>{currentRecipe.description}</Text>}

        {/* Meta */}
        <View style={styles.meta}>
          {currentRecipe.servings && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Servings</Text>
              <Text style={styles.metaValue}>{currentRecipe.servings}</Text>
            </View>
          )}
          {currentRecipe.prep_time && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Prep</Text>
              <Text style={styles.metaValue}>{currentRecipe.prep_time}</Text>
            </View>
          )}
          {currentRecipe.cook_time && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Cook</Text>
              <Text style={styles.metaValue}>{currentRecipe.cook_time}</Text>
            </View>
          )}
          {currentRecipe.total_time && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Total</Text>
              <Text style={styles.metaValue}>{currentRecipe.total_time}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Ingredients */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        {currentRecipe.ingredients.map((ingredient, index) => (
          <View key={index} style={styles.ingredientRow}>
            <Text style={styles.checkbox}>☐</Text>
            <Text style={styles.ingredient}>{ingredient}</Text>
          </View>
        ))}
      </View>

      {/* Instructions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructions</Text>
        {currentRecipe.instructions.map((step, index) => (
          <View key={index} style={styles.instructionRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.instruction}>{step}</Text>
          </View>
        ))}
      </View>

      {/* Notes */}
      {currentRecipe.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notes}>{currentRecipe.notes}</Text>
        </View>
      )}

      {/* Source */}
      {currentRecipe.source_url && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Source</Text>
          <TouchableOpacity onPress={() => Linking.openURL(currentRecipe.source_url!)}>
            <Text style={styles.sourceLink}>{currentRecipe.source_url}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button title="🖨️ Print" onPress={handlePrint} variant="secondary" style={styles.actionButton} />
        <Button title="📄 PDF" onPress={handleDownloadPdf} variant="secondary" style={styles.actionButton} />
      </View>

      <View style={styles.dangerActions}>
        <Button title="Delete Recipe" onPress={handleDelete} variant="danger" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgrounds.app,
  },
  header: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.content.border,
  },
  title: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.content.primary,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.sizes.md,
    color: colors.content.secondary,
    fontStyle: "italic",
    marginBottom: spacing.lg,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xl,
  },
  metaItem: {
    alignItems: "center",
  },
  metaLabel: {
    fontSize: typography.sizes.xs,
    color: colors.content.tertiary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.content.primary,
  },
  section: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.content.border,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.content.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  checkbox: {
    fontSize: typography.sizes.lg,
    color: colors.content.tertiary,
  },
  ingredient: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.content.primary,
  },
  instructionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.semantic.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: "#fff",
  },
  instruction: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.content.primary,
    lineHeight: 24,
  },
  notes: {
    fontSize: typography.sizes.md,
    color: colors.content.secondary,
    fontStyle: "italic",
    lineHeight: 24,
  },
  sourceLink: {
    fontSize: typography.sizes.sm,
    color: colors.semantic.primary,
  },
  actions: {
    flexDirection: "row",
    padding: spacing.lg,
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  dangerActions: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
  },
});
