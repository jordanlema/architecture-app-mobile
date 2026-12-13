import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ResidentForm } from '@/modules/residents/components/ResidentForm';
import { useCreateResident } from '@/modules/residents/hooks/mutations/useCreateResident';
import type { CreateResidentPayload } from '@/modules/residents/schemas/create-resident.schema';
import { BackButton } from '@/shared/components/BackButton';

export function NewResidentScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { mutate, isPending } = useCreateResident();

  const create = (payload: CreateResidentPayload) => mutate(payload, { onSuccess: () => router.back() });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.titleRow}>
        <BackButton onPress={() => router.back()} />
        <Text style={styles.title}>Nuevo residente</Text>
      </View>
      <ResidentForm isSaving={isPending} onSubmit={create} />
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { flex: 1, fontSize: fontSize.section, fontWeight: '700', color: colors.text },
  });
}
