import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";
import type { Recipe } from "@/types/recipe";

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const timeDisplay = recipe.total_time || recipe.cook_time || recipe.prep_time;

  return (
    <Link href={`/recipe/${recipe.id}`} asChild>
      <TouchableOpacity style={styles.card} activeOpacity={0.7}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>

        {recipe.description && (
          <Text style={styles.description} numberOfLines={2}>
            {recipe.description}
          </Text>
        )}

        <View style={styles.meta}>
          {recipe.servings && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Serves</Text>
              <Text style={styles.metaValue}>{recipe.servings}</Text>
            </View>
          )}
          {timeDisplay && (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Time</Text>
              <Text style={styles.metaValue}>{timeDisplay}</Text>
            </View>
          )}
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Ingredients</Text>
            <Text style={styles.metaValue}>{recipe.ingredients.length}</Text>
          </View>
        </View>

        {recipe.source_url && (
          <Text style={styles.source} numberOfLines={1}>
            {new URL(recipe.source_url).hostname}
          </Text>
        )}
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.backgrounds.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.content.primary,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.sizes.sm,
    color: colors.content.secondary,
    marginBottom: spacing.md,
  },
  meta: {
    flexDirection: "row",
    gap: spacing.lg,
    marginBottom: spacing.sm,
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
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.content.primary,
  },
  source: {
    fontSize: typography.sizes.xs,
    color: colors.content.tertiary,
    marginTop: spacing.xs,
  },
});
