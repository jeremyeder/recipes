import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { Button } from "@/components/Button";
import { ErrorMessage } from "@/components/ErrorMessage";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useStore } from "@/services/store";

type InputMode = "url" | "text" | "image";

export default function AddRecipeScreen() {
  const [mode, setMode] = useState<InputMode>("url");
  const [url, setUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const { scrapeRecipe, parseText, uploadImage, isLoading, error, clearError, pendingRecipe } = useStore();

  const handleUrlSubmit = async () => {
    if (!url.trim()) return;
    const recipe = await scrapeRecipe(url.trim());
    if (recipe) {
      router.push("/edit");
    }
  };

  const handleTextSubmit = async () => {
    if (!rawText.trim()) return;
    const recipe = await parseText(rawText.trim());
    if (recipe) {
      router.push("/edit");
    }
  };

  const handleImagePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];

      // For web, fetch the blob
      if (Platform.OS === "web") {
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const ocrResult = await uploadImage(blob);
        if (ocrResult) {
          setRawText(ocrResult.text);
          setMode("text");
          if (ocrResult.recipe) {
            router.push("/edit");
          }
        }
      } else {
        // For native, create a file-like object
        const file = {
          uri: asset.uri,
          type: asset.mimeType || "image/jpeg",
          name: asset.fileName || "photo.jpg",
        } as unknown as File;
        const ocrResult = await uploadImage(file);
        if (ocrResult) {
          setRawText(ocrResult.text);
          setMode("text");
          if (ocrResult.recipe) {
            router.push("/edit");
          }
        }
      }
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Mode Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, mode === "url" && styles.activeTab]} onPress={() => setMode("url")} activeOpacity={0.7}>
          <Text style={[styles.tabText, mode === "url" && styles.activeTabText]}>URL</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, mode === "text" && styles.activeTab]} onPress={() => setMode("text")} activeOpacity={0.7}>
          <Text style={[styles.tabText, mode === "text" && styles.activeTabText]}>Text</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, mode === "image" && styles.activeTab]} onPress={() => setMode("image")} activeOpacity={0.7}>
          <Text style={[styles.tabText, mode === "image" && styles.activeTabText]}>Image</Text>
        </TouchableOpacity>
      </View>

      {/* Error Message */}
      {error && <ErrorMessage message={error} onDismiss={clearError} />}

      {/* URL Input */}
      {mode === "url" && (
        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Paste Recipe URL</Text>
          <Text style={styles.sectionDescription}>Enter the URL of a recipe page. We support 100+ recipe websites.</Text>
          <TextInput style={styles.input} placeholder="https://example.com/recipe..." placeholderTextColor={colors.content.tertiary} value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          <Button title="Fetch Recipe" onPress={handleUrlSubmit} loading={isLoading} disabled={!url.trim()} />
        </View>
      )}

      {/* Text Input */}
      {mode === "text" && (
        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Paste Recipe Text</Text>
          <Text style={styles.sectionDescription}>Paste the recipe text directly. We'll try to parse ingredients and instructions.</Text>
          <TextInput style={[styles.input, styles.textArea]} placeholder="Paste recipe text here..." placeholderTextColor={colors.content.tertiary} value={rawText} onChangeText={setRawText} multiline numberOfLines={12} textAlignVertical="top" />
          <Button title="Parse Recipe" onPress={handleTextSubmit} loading={isLoading} disabled={!rawText.trim()} />
        </View>
      )}

      {/* Image Upload */}
      {mode === "image" && (
        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>Upload Recipe Image</Text>
          <Text style={styles.sectionDescription}>Take a photo or upload an image of a recipe. We'll extract the text using OCR.</Text>
          <TouchableOpacity style={styles.uploadArea} onPress={handleImagePick} activeOpacity={0.7}>
            <Text style={styles.uploadIcon}>📷</Text>
            <Text style={styles.uploadText}>Tap to select an image</Text>
            <Text style={styles.uploadHint}>JPG, PNG, or WebP</Text>
          </TouchableOpacity>
          <Button title="Select Image" onPress={handleImagePick} loading={isLoading} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgrounds.app,
    padding: spacing.lg,
  },
  tabs: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  tab: {
    flex: 1,
    backgroundColor: colors.backgrounds.card,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: colors.semantic.primary,
  },
  tabText: {
    color: colors.content.secondary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  activeTabText: {
    color: "#fff",
  },
  inputSection: {
    gap: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    color: colors.content.primary,
  },
  sectionDescription: {
    fontSize: typography.sizes.md,
    color: colors.content.secondary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.backgrounds.input,
    borderRadius: radius.lg,
    padding: spacing.lg,
    fontSize: typography.sizes.md,
    color: colors.content.primary,
  },
  textArea: {
    minHeight: 200,
  },
  uploadArea: {
    backgroundColor: colors.backgrounds.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.content.border,
    borderStyle: "dashed",
    padding: spacing.xxl,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  uploadText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    color: colors.content.primary,
    marginBottom: spacing.xs,
  },
  uploadHint: {
    fontSize: typography.sizes.sm,
    color: colors.content.tertiary,
  },
});
