import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Button } from "@/components/Button";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { colors, spacing, typography } from "@/constants/theme";
import { api } from "@/services/api";
import { useStore } from "@/services/store";

export default function PrintRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentRecipe, isLoading, loadRecipe } = useStore();

  useEffect(() => {
    if (id) {
      loadRecipe(parseInt(id, 10));
    }
  }, [id, loadRecipe]);

  const handlePrint = () => {
    if (Platform.OS === "web") {
      window.print();
    }
  };

  const handleDownloadPdf = () => {
    if (currentRecipe) {
      const pdfUrl = api.getPdfUrl(currentRecipe.id);
      if (Platform.OS === "web") {
        window.open(pdfUrl, "_blank");
      }
    }
  };

  if (isLoading || !currentRecipe) {
    return <LoadingSpinner message="Loading recipe..." />;
  }

  return (
    <View style={styles.container}>
      {/* Print Controls (hidden in print) */}
      <View style={styles.controls}>
        <Button title="🖨️ Print" onPress={handlePrint} style={styles.controlButton} />
        <Button title="📄 Download PDF" onPress={handleDownloadPdf} variant="secondary" style={styles.controlButton} />
      </View>

      {/* Printable Recipe Card */}
      <ScrollView style={styles.printArea} contentContainerStyle={styles.printContent}>
        <View style={styles.recipeCard}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{currentRecipe.title}</Text>
            {currentRecipe.description && <Text style={styles.description}>{currentRecipe.description}</Text>}
            <View style={styles.meta}>
              {currentRecipe.servings && (
                <Text style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Servings: </Text>
                  {currentRecipe.servings}
                </Text>
              )}
              {currentRecipe.prep_time && (
                <Text style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Prep: </Text>
                  {currentRecipe.prep_time}
                </Text>
              )}
              {currentRecipe.cook_time && (
                <Text style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Cook: </Text>
                  {currentRecipe.cook_time}
                </Text>
              )}
              {currentRecipe.total_time && (
                <Text style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Total: </Text>
                  {currentRecipe.total_time}
                </Text>
              )}
            </View>
          </View>

          {/* Two Column Layout */}
          <View style={styles.columns}>
            {/* Left: Ingredients */}
            <View style={styles.column}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              {currentRecipe.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientRow}>
                  <Text style={styles.checkbox}>☐</Text>
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                </View>
              ))}
            </View>

            {/* Right: Instructions */}
            <View style={[styles.column, styles.instructionsColumn]}>
              <Text style={styles.sectionTitle}>Instructions</Text>
              {currentRecipe.instructions.map((step, index) => (
                <View key={index} style={styles.instructionRow}>
                  <Text style={styles.stepNumber}>{index + 1}.</Text>
                  <Text style={styles.instructionText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            {currentRecipe.notes && (
              <Text style={styles.notes}>
                <Text style={styles.notesLabel}>Notes: </Text>
                {currentRecipe.notes}
              </Text>
            )}
            {currentRecipe.source_url && <Text style={styles.source}>Source: {currentRecipe.source_url}</Text>}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  controls: {
    flexDirection: "row",
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.backgrounds.app,
    borderBottomWidth: 1,
    borderBottomColor: colors.content.border,
  },
  controlButton: {
    flex: 1,
  },
  printArea: {
    flex: 1,
  },
  printContent: {
    padding: spacing.lg,
  },
  recipeCard: {
    backgroundColor: "#fff",
    borderRadius: 4,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    borderBottomWidth: 3,
    borderBottomColor: "#333",
    paddingBottom: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#555",
    fontStyle: "italic",
    marginBottom: 12,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
  },
  metaItem: {
    fontSize: 12,
    color: "#444",
  },
  metaLabel: {
    fontWeight: "600",
    color: "#666",
  },
  columns: {
    flexDirection: "row",
    gap: 24,
  },
  column: {
    flex: 1,
  },
  instructionsColumn: {
    flex: 1.5,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "#333",
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: "#ddd",
  },
  ingredientRow: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    borderStyle: "dotted",
  },
  checkbox: {
    width: 20,
    fontSize: 14,
    color: "#888",
  },
  ingredientText: {
    flex: 1,
    fontSize: 12,
    color: "#333",
  },
  instructionRow: {
    flexDirection: "row",
    paddingVertical: 6,
    gap: 8,
  },
  stepNumber: {
    width: 20,
    fontSize: 12,
    fontWeight: "600",
    color: "#333",
  },
  instructionText: {
    flex: 1,
    fontSize: 12,
    color: "#333",
    lineHeight: 18,
  },
  footer: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  notes: {
    fontSize: 11,
    color: "#666",
    fontStyle: "italic",
    marginBottom: 8,
  },
  notesLabel: {
    fontWeight: "600",
    color: "#444",
  },
  source: {
    fontSize: 10,
    color: "#888",
  },
});
