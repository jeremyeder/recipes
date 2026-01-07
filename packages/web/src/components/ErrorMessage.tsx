import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";

import { Button } from "./Button";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorMessage({ message, onRetry, onDismiss }: ErrorMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>⚠️</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.actions}>
        {onRetry && <Button title="Retry" onPress={onRetry} variant="secondary" />}
        {onDismiss && <Button title="Dismiss" onPress={onDismiss} variant="secondary" />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgrounds.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.semantic.danger,
    padding: spacing.lg,
    margin: spacing.lg,
    alignItems: "center",
  },
  icon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: typography.sizes.md,
    color: colors.content.primary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
  },
});
