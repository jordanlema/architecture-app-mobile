import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { fontSize, spacing, useThemeColors } from '@/lib/theme';

// Cada rol ve solo sus pestañas: href null oculta la que no le corresponde.
export default function TabsLayout() {
  const isArchitect = useSessionStore(selectIsArchitect);
  const colors = useThemeColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xs,
        },
        tabBarItemStyle: { paddingVertical: spacing.xs },
        tabBarLabelStyle: { fontSize: fontSize.caption, fontWeight: '500' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name="projects-list"
        options={{
          title: 'Obras',
          href: isArchitect ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <SymbolView name={{ ios: 'building.2', android: 'apartment', web: 'apartment' }} tintColor={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="assigned"
        options={{
          title: 'Mis obras',
          href: isArchitect ? null : undefined,
          tabBarIcon: ({ color, size }) => (
            <SymbolView name={{ ios: 'hammer', android: 'construction', web: 'construction' }} tintColor={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="residents"
        options={{
          title: 'Residentes',
          href: isArchitect ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <SymbolView name={{ ios: 'person.2', android: 'groups', web: 'groups' }} tintColor={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <SymbolView name={{ ios: 'person.crop.circle', android: 'person', web: 'person' }} tintColor={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
