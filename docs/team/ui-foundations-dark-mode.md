# UI 1: sistema visual y modo oscuro

## Objetivo

Darle a la app una base visual coherente: paleta clara y oscura, tipografía, espaciados y componentes base reutilizables. Al terminar, cualquier pantalla se ve bien en modo claro y oscuro sin escribir un color a mano.

Esta tarea es **solo visual**. No cambia datos, endpoints, validaciones ni navegación.

## Alcance

**Puedes tocar**

- `src/lib/theme/`: tokens y utilidades de estilo.
- `src/shared/components/`: componentes base presentacionales.
- `src/app/_layout.tsx`, `src/app/(app)/_layout.tsx`, `src/app/(app)/(tabs)/_layout.tsx` y `src/app/(auth)/_layout.tsx`, **solo** para aplicar el tema (colores de fondo, barra de pestañas, barra de estado).
- `app.json`, solo `userInterfaceStyle` si hace falta. Hoy ya está en `automatic`.

**No toques**

- `actions/`, `services/`, `repositories/`, `schemas/`, `hooks/` de datos, `lib/api`, `lib/db`, `lib/session` ni `lib/query`.
- Las pantallas de los módulos (`src/modules/*/screens` y `components`). Eso es de UI 2. Si migras un componente compartido y una pantalla debe cambiar su import, coordínalo con UI 2 en el PR.
- No agregues librerías de UI (NativeBase, Paper, Tamagui, etc.). Si de verdad necesitas una dependencia, pregúntale a Pedro antes.

## Estado actual

- `src/lib/theme/index.ts` exporta `colors`, `spacing`, `radius`, `fontSize` y `hitSlop`. Hay una sola paleta, clara.
- Quedan literales sueltos fuera del tema: `BudgetCategoryCard.tsx` (`#ddd`, `#f8fafc`, `#64748b`, `#eee`), y estilos en línea en `ProfileDetails`, `DateFilterPicker`, `PhotoThumbnails` y `ChipSelect`.
- `LoadErrorState` usa el `Button` nativo, que no respeta el tema.
- Estilos copiados entre pantallas: contenedor con `padding: spacing.lg, paddingTop: spacing.screenTop` (13 pantallas), título `fontSize.title` + `fontWeight: '600'` (10) e indicador de carga `loader: { flex: 1 }` (11). Son los primeros candidatos para `Screen`, la tipografía del tema y `LoadingState`.
- `app.json` ya tiene `"userInterfaceStyle": "automatic"`, así que el sistema operativo informa el modo claro u oscuro.

## Diseño propuesto

### 1. Tokens semánticos

Nombra los colores por **función**, no por apariencia (`textMuted`, no `gray500`). Así el modo oscuro cambia el valor sin cambiar el nombre.

```
src/lib/theme/
  palette.ts        valores crudos (escala de grises, azul de marca, rojo, verde, ámbar)
  colors.ts         lightColors y darkColors con las MISMAS claves (tipo ThemeColors)
  typography.ts     fontSize, fontWeight, lineHeight
  spacing.ts        spacing, radius, hitSlop (lo que ya existe)
  elevation.ts      sombras / elevation por nivel
  useTheme.ts       hook que devuelve el tema activo
  createThemedStyles.ts
  index.ts          reexporta lo público
```

- `palette.ts` es el **único** archivo con códigos hex.
- `colors.ts` declara `type ThemeColors = { background; surface; surfaceMuted; text; textMuted; border; primary; onPrimary; danger; ... }` y dos objetos `lightColors` y `darkColors` que cumplen ese tipo. TypeScript avisa si a una paleta le falta una clave.
- Conserva los nombres que ya se usan (`primary`, `muted`, `danger`, `warningBackground`…) o renómbralos en el mismo PR en todo el repo. Nunca dejes dos nombres para lo mismo.
- Contraste mínimo WCAG AA: 4.5:1 para texto normal y 3:1 para texto grande e íconos. Compruébalo con cualquier verificador de contraste, en ambos modos.

### 2. Tema activo

```ts
// useTheme.ts
export function useTheme(): Theme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkTheme : lightTheme;
}
```

- `Theme` agrupa `colors`, `spacing`, `typography`, `radius` y `isDark`. Los objetos se crean una vez a nivel de módulo, no dentro del hook.
- Sigue el modo del sistema. Un selector manual (Sistema / Claro / Oscuro) es opcional y va en un PR aparte: guarda la preferencia en un store pequeño de Zustand y aplícala con `Appearance.setColorScheme`. No la mezcles con la sesión.

### 3. Estilos que dependen del tema

`StyleSheet.create` a nivel de módulo no puede leer el tema. Usa una fábrica que crea los estilos una vez por tema:

```ts
// createThemedStyles.ts
export function createThemedStyles<T extends StyleSheet.NamedStyles<T>>(factory: (theme: Theme) => T) {
  const cache = new Map<Theme, T>();
  return function useStyles(): T {
    const theme = useTheme();
    // Memoriza por tema para no recrear estilos en cada render.
    ...
  };
}
```

Uso en un componente:

```ts
const useStyles = createThemedStyles(({ colors, spacing }) => ({
  card: { backgroundColor: colors.surface, padding: spacing.md },
}));

export function Card({ children }: CardProps) {
  const styles = useStyles();
  return <View style={styles.card}>{children}</View>;
}
```

Esta es la única forma permitida de leer colores en componentes. Nada de `useColorScheme()` repartido por las pantallas.

### 4. Aplicar el tema a la navegación y al sistema

- `Stack` y `Tabs`: `contentStyle` / `sceneStyle` con `colors.background`, y en las pestañas `tabBarActiveTintColor`, `tabBarInactiveTintColor` y `tabBarStyle`.
- Barra de estado: `<StatusBar style="auto" />` de `expo-status-bar` en el layout raíz.
- Fondo nativo detrás de la app (visible al rotar o al abrir el teclado): `expo-system-ui` (`SystemUI.setBackgroundColorAsync`) cuando cambie el tema. Ya está instalado.
- Toasts: `react-native-toast-message` acepta una configuración propia; adáptala al tema si los colores por defecto no contrastan en oscuro.

### 5. Componentes base en `src/shared/components`

Crea solo los que ya se repiten en el repo (sección 8 del `AGENTS.md`). Candidatos:

| Componente | Reemplaza |
| --- | --- |
| `Screen` | contenedores con `padding` y `paddingTop: spacing.screenTop` repetidos en 13 pantallas; incluye safe area |
| `AppButton` (`variant: 'primary' \| 'secondary' \| 'danger'`, `isLoading`) | `Button` nativo y botones hechos a mano |
| `Card` | bordes y fondos repetidos en tarjetas |
| `Banner` (`tone: 'error' \| 'warning' \| 'info'`) | cajas rojas y amarillas sueltas; `SavedDataNotice` y `OverBudgetWarning` pueden usarlo por dentro |
| `EmptyState`, `LoadingState` | estados vacíos y el `ActivityIndicator` con `loader: { flex: 1 }` repetido en 11 pantallas |
| `LoadErrorState` | ya existe (muestra el error o pide conexión): pásalo a `AppButton` y al tema |
| `TextField` y `FormTextField` | ya existen (`FormTextField` lo conecta con react-hook-form): aplícale el tema a `TextField`, incluido `placeholderTextColor` |

Reglas para estos componentes:

- Son presentacionales: reciben props y callbacks y no llaman hooks de datos.
- Un componente por archivo, con el nombre del archivo.
- Las variantes se resuelven con un mapa (`const VARIANT_STYLES = { primary: ..., danger: ... }`), no con cadenas de `if`.
- Props tipadas y mínimas. No aceptes `style` arbitrario salvo que haga falta para el layout del padre.
- Accesibilidad: `accessibilityRole`, `accessibilityLabel` en botones con ícono, `accessibilityState={{ disabled, busy }}` y área táctil de 44×44 pt como mínimo (usa `hitSlop` si el elemento es más pequeño).
- Respeta el tamaño de letra del sistema: no fijes `allowFontScaling={false}`.



## Implementación actual (esta rama)

- `src/lib/theme/palettes.ts`: tokens semánticos (`ThemeColors`) y tres paletas: `light`, `dark`, `highContrast`. Los valores hex de paleta viven aquí.
- `src/lib/theme/theme.storage.ts`: persiste la preferencia (`theme_mode`) en SecureStore.
- `src/lib/theme/theme.store.ts`: store Zustand con `mode`, `isHydrated`, `hydrate()` y `setMode()` (actualiza estado primero y persiste después con `.catch`).
- `src/lib/theme/use-themed-styles.ts`: `useThemedStyles(factory)` memoriza estilos por paleta.
- `src/lib/theme/index.ts`: exporta la API pública (`useThemeColors`, `useThemeStore`, `useThemedStyles`, tokens de spacing/radius/fontSize/hitSlop).
- Layouts (`src/app/_layout.tsx`, `src/app/(app)/_layout.tsx`, `src/app/(app)/(tabs)/_layout.tsx`, `src/app/(auth)/_layout.tsx`): hidratan/aplican tema, fondo y `StatusBar`.
- `src/modules/profile/components/ThemeSelector.tsx`: selector manual Claro / Oscuro / Alto contraste en Perfil.

### Uso en componentes

```ts
const styles = useThemedStyles(createStyles);

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { backgroundColor: colors.surface, borderColor: colors.border },
    title: { color: colors.text },
  });
}
```

Si el componente además necesita un color directo (por ejemplo `Button color={...}`), usa `useThemeColors()` junto con `useThemedStyles()`.

### Notas

- La implementación usa store Zustand + SecureStore (preferencia visual), no `useColorScheme()`; el selector manual cumple el modo claro/oscuro/alto contraste pedido.
- Quedan pendientes de diseño original: componentes base (`Screen`, `AppButton`, etc.), migración completa de literales restantes y selector Sistema/Claro/Oscuro si se desea.

## PRs esperados (en este orden)

1. **`feat/ui-theme-tokens`**: `palette`, `colors` (claro y oscuro), `typography`, `useTheme` y `createThemedStyles`. Mantén exportados `colors`, `spacing` y `fontSize` mientras haya pantallas que los usen, para que nada se rompa. **Este PR desbloquea a UI 2: ábrelo primero y que sea pequeño.**
2. **`feat/ui-navigation-theme`**: tema en layouts, pestañas, barra de estado, fondo del sistema y toasts.
3. **`feat/ui-shared-components`**: componentes base y migración de `src/shared/components` al tema.
4. *(Opcional)* **`feat/ui-theme-preference`**: selector Sistema / Claro / Oscuro en Perfil.
5. **Cierre**: cuando UI 2 termine de migrar las pantallas, borra los exports antiguos que ya no use nadie. No dejes dos sistemas conviviendo.

## Cómo probar

- Cambia el modo oscuro del teléfono con la app abierta: la app debe cambiar sin reiniciar.
- Revisa login, lista de obras, detalle con presupuesto, formulario de avance, residentes y perfil en ambos modos.
- Revisa con letra grande (Ajustes → Pantalla → Tamaño de fuente) y en una pantalla pequeña.
- Busca literales que queden: `grep -rnE "#[0-9a-fA-F]{3,6}" src --include=*.tsx` solo debe encontrar `palette.ts`.

## Definición de terminado

- [ ] Ningún componente compartido tiene colores literales.
- [ ] Modo claro y oscuro con contraste AA verificado.
- [ ] Las pantallas existentes siguen funcionando igual.
- [ ] Capturas antes/después, en claro y oscuro, en cada PR.
- [ ] `npx tsc --noEmit` y `npm run lint` sin errores.
