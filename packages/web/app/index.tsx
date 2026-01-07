import { Link } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RecipeCard } from "@/components/RecipeCard";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useStore } from "@/services/store";

export default function HomeScreen() {
  const { recipes, isLoading, error, loadRecipes, clearError } = useStore();
  const [searchQuery, setSearchQuery] = useState("");

  const handleRefresh = useCallback(() => {
    loadRecipes(searchQuery || undefined);
  }, [loadRecipes, searchQuery]);

  const handleSearch = useCallback(() => {
    loadRecipes(searchQuery || undefined);
  }, [loadRecipes, searchQuery]);

  if (isLoading && recipes.length === 0) {
    return <LoadingSpinner message="Loading recipes..." />;
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput style={styles.searchInput} placeholder="Search recipes..." placeholderTextColor={colors.content.tertiary} value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={handleSearch} returnKeyType="search" />
        <Link href="/add" asChild>
          <TouchableOpacity style={styles.addButton} activeOpacity={0.7}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </Link>
      </View>

      {/* Error Message */}
      {error && <ErrorMessage message={error} onDismiss={clearError} onRetry={handleRefresh} />}

      {/* Recipe List */}
      {recipes.length === 0 && !error ? (
        <EmptyState icon="🍳" title="No recipes yet" description="Add your first recipe from a URL, paste text, or upload an image." actionLabel="Add Recipe" onAction={() => {}} />
      ) : (
        <FlatList data={recipes} keyExtractor={(item) => item.id.toString()} renderItem={({ item }) => <RecipeCard recipe={item} />} contentContainerStyle={styles.listContent} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor={colors.semantic.primary} />} showsVerticalScrollIndicator={false} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgrounds.app,
  },
  searchContainer: {
    flexDirection: "row",
    padding: spacing.lg,
    gap: spacing.md,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.backgrounds.input,
    borderRadius: radius.lg,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.content.primary,
  },
  addButton: {
    backgroundColor: colors.semantic.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: 0,
  },
});
