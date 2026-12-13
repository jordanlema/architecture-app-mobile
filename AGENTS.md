# AGENTS.md

Instructivo obligatorio para cualquier agente de IA que escriba código en este proyecto. Léelo completo antes de tocar nada. Si una regla choca con lo que te pido, dímelo antes de hacerlo.

## 1. Contexto

App móvil de gestión de obras. Roles: `architect` (contratista, dueño de la obra y autor de planillas de avance) y `resident` (supervisa planillas, registra observaciones, devuelve o aprueba; no puede editar los datos reportados por otra persona). Ambos son la entidad `User` (campo `roles`).

- **Front** (`architecture-app-mobile`): Expo SDK 58, Expo Router (`src/app`), TypeScript estricto, TanStack Query, Zustand + expo-secure-store, Axios, React Hook Form + Zod, expo-sqlite (offline-first en curso).
- **Back** (`architecture-app`): NestJS, TypeORM, Postgres (Docker), class-validator.
- Código, nombres y commits en **inglés**. Textos de UI y mensajes de error al usuario en **español**.

## 2. Cómo trabajar

- Haz solo lo que se pidió. Sin features, abstracciones, dependencias ni refactors fuera de alcance.
- Antes de escribir código, propón el plan en máximo 10 líneas (archivos que crearás/tocarás y por qué) y **espera mi OK**.
- Diffs pequeños: un slice por vez (ver sección 3). Nunca mezcles refactor con features nuevas.
- Si algo es ambiguo y cambia el diseño, haz UNA pregunta clara antes de asumir.
- Si cambias un comportamiento, dime qué cambió y por qué, en pocas líneas.
- Entrega código listo para producción: sin `console.log`, sin TODOs sueltos, sin código muerto.
- Comenta solo el "por qué" no obvio. Jamás comentarios que repitan el código.
- Paquetes de Expo: `npx expo install`, no `npm install`. Si el paquete es nativo, avísame: requiere nuevo build de EAS.
- Al terminar cada tarea, **autoevalúate** con la tabla de la sección 15 y dime qué reglas incumpliste y por qué.

## 3. MODO ACTUAL: REFACTOR PRIMERO

El código existente NO cumple este instructivo y tú tiendes a imitar lo que ya está en el repo. Por eso, **antes de cualquier feature nueva se refactoriza**, en este orden, un slice por vez. Cada slice se entrega completo, funcionando y con el mismo comportamiento externo que tenía.

### Reglas del refactor

- Preserva el comportamiento: mismas pantallas, mismos endpoints, mismos mensajes. Si encuentras un bug, repórtalo, no lo mezcles.
- Cada slice termina con un commit `refactor(<scope>): ...` y con lo viejo ya borrado. Nada de dejar dos implementaciones conviviendo.
- No toques slices que no te pedí. Si ves violaciones fuera del alcance, lístalas al final.
- El primer slice completo se convierte en **la implementación de referencia**: los siguientes la copian en estructura y estilo.

### Orden de slices (front)

0. **Infraestructura compartida**
   - `lib/db`: apertura única de SQLite, migraciones versionadas (`PRAGMA user_version`).
   - `lib/session`: tipo `Session`, store `useSessionStore` e `isSameSession(session, signal)`.
   - `lib/query/keys`: fábricas de query keys por feature.
   - Conexión de `onlineManager` con `expo-network` UNA vez en el root.
1. **Lista de proyectos (slice de referencia)**: `projectKeys`, servicio `loadProjects` con copia offline (`loadWithOfflineCopy`) y el hook `useProjects`.
2. **Detalle de proyecto** con el mismo patrón.
3. **Mutaciones** (crear proyecto, cargar/eliminar presupuesto): pasan por servicios; invalidación vía fábrica de keys.
4. **Sesión y logout**: el logout borra SQLite del usuario y el cache de Query.
5. **Pantallas grandes**: partir `ProjectDetailScreen`, `LoadBudgetScreen`, `NewProjectScreen` en componentes y extraer lo común (sección 8).

### Orden de refactors (backend)

- `BudgetImportService.preview` (~100 líneas): partir en funciones puras ≤30 líneas (`parseRow`, `validateRow`, `addToGroups`, `buildPreview`).
- Mover los mensajes por fila del importador a `MESSAGES`.
- `AuthService.create`: no devolver la entidad con el hash; usar `bcrypt.hash` async en vez de `hashSync`; tipar el error como `unknown`.
- Quitar `console.log(columns)` y el método sin uso `findOwnedProject`.

## 4. Arquitectura por capas (front)

Dependencias solo hacia abajo. Esta tabla es ley:

| Capa | Puede importar | Nunca importa |
|---|---|---|
| **screens** | components, hooks, interfaces | actions, repositories, services, `lib/db` |
| **components** | otros components, theme, interfaces | hooks de datos, actions, repositories, services |
| **hooks** | services, actions (llamadas HTTP simples), repositories (lecturas simples), keys, `lib/session`, interfaces | `lib/db`, SQL, `fetch`/axios |
| **services** | repositories, actions, utils puros, interfaces, `useSessionStore.getState()` | React, hooks, componentes |
| **repositories** | `lib/db`, mappers, interfaces | actions, services, React |
| **actions** | `lib/api/client`, interfaces | repositories, services, React |

Estructura:

```
src/app/                       rutas: solo re-exportan pantallas
src/modules/<feature>/
  actions/        HTTP (xxx.action.ts)
  components/     presentacionales
  constants/
  hooks/          useXxx.ts (.tsx solo si hay JSX)
  interfaces/
  repositories/   SQLite (xxx.repository.ts)
  schemas/        Zod (formularios y validación de bordes)
  screens/        contenedores
  services/       reglas de negocio (xxx.service.ts)
  utils/          funciones puras
src/lib/          api client, db, session, query (keys, client), format, theme
src/shared/       componentes y hooks reutilizables entre features
```

Una llamada HTTP simple va del hook a la action, y una lectura simple de SQLite del hook al repositorio. Usa un servicio solo cuando la operación aplique reglas de negocio, coordine varias dependencias o haga cumplir una política.

## 5. Reglas por capa

### Hooks: solo orquestan

Un hook conecta TanStack Query con una action, un repositorio o un servicio y expone un objeto claro. **No** contiene:

- SQL, `useSQLiteContext` ni acceso a la conexión de la base de datos.
- `fetch`, axios ni llamadas a actions.
- Reglas de negocio ni políticas de error (qué hacer ante un 404, cuándo borrar la copia local, cómo validar la sesión).
- `try/catch` con lógica. Eso vive en el servicio.
- Más de ~30 líneas. Si crece, divídelo en hooks más pequeños y compón.

Un hook por archivo, `useXxx`. Devuelve objetos con nombres claros, no tuplas:
`{ data, isLoading, isRefreshing, error, refresh }`.

### Servicios: TS puro

- Sin React ni hooks. La sesión se lee con `useSessionStore.getState().session`.
- Son funciones exportadas que importan directamente lo que usan (repositorios, actions, utils). Sin factorías ni inyección de dependencias: el proyecto no tiene pruebas que las aprovechen.
- Sin alias: no reexportes una action con otro nombre ni envuelvas una función solo para repetir su llamada.
- Devuelven resultados explícitos, no efectos escondidos:
  ```ts
  type RefreshResult =
    | { status: 'updated'; snapshot: ProjectsSnapshot }
    | { status: 'revoked' }
    | { status: 'stale' };
  ```
  El servicio decide la política. El hook usa el resultado para invalidar las lecturas locales o actualizar sus datos en Query.
- Un servicio por responsabilidad.

### Repositorios: único lugar con SQLite

- Interfaz `read`, `replace`, `remove`. Nunca SQL fuera de aquí.
- El handle de la base lo provee `lib/db` (apertura única). El handle NO viaja por hooks ni por servicios.
- Todas las consultas filtran por `userId`.
- `replace` en UNA transacción atómica. Nunca dejar la tabla vacía o a medias.
- Las filas se validan y se convierten a tipos de dominio en un mapper (`row → domain`). Nunca devuelvas filas crudas.

### Actions: único lugar con HTTP

- Reciben un `AbortSignal` opcional y lo pasan al cliente.
- Devuelven datos tipados o lanzan `ApiError`. Cero reglas de negocio.
- Las de lectura devuelven `res.data`. Las mutaciones pueden devolver el `ApiResponse` completo si la UI necesita `message`.

### Pantallas y componentes

- **Screen (contenedor)**: llama hooks, decide qué mostrar y pasa props. No define estilos largos ni lógica.
- **Component (presentacional)**: recibe datos y callbacks por props, no sabe de dónde vienen. No usa hooks de datos.
- Datos hacia abajo por props, eventos hacia arriba por callbacks. Si pasas la misma prop por más de 3 niveles, usa composición (`children`) antes que Context.
- Context/Zustand solo para estado realmente global (sesión).
- Si un componente tiene más de ~80 líneas de JSX o mezcla dos responsabilidades, pártelo.
- Un componente por archivo. Nombre = nombre del archivo.

## 6. TanStack Query

- Query keys SIEMPRE desde una fábrica. Prohibidos los strings sueltos. La fábrica conserva un prefijo común por feature (`['projects', ...]`) para que `invalidateQueries(projectKeys.all)` alcance todas sus consultas:
  ```ts
  export const projectKeys = {
    all: ['projects'] as const,
    list: (userId: string | null) => [...projectKeys.all, userId, 'list'] as const,
    detail: (id: string) => [...projectKeys.all, 'detail', id] as const,
  };
  ```
- Una sola fuente de verdad por dato. Tras una mutación, invalida el prefijo de la feature para que la vista activa vuelva a pedir sus datos.
- Cuando la UI pide una consulta por criterio y el repositorio puede resolverla de forma directa, pasa ese criterio al repositorio desde `queryFn` e inclúyelo en la clave. Usa `select` para una proyección de datos que ya se comparten si aclara el flujo. Usa `useCallback` si la identidad estable de esa función cumple un propósito.
- Red: `onlineManager` conectado con `expo-network` UNA vez en el root. Prohibido `useNetworkState` dentro de hooks de datos y `!isOffline` en `enabled`. Usa `isInternetReachable`, no solo `isConnected`.
- Lecturas de SQLite: `networkMode: 'always'`. Consultas con copia offline: `...OFFLINE_QUERY_OPTIONS` (`lib/offline/offline-query-options.ts`). Queries solo remotas: modo por defecto, para que se pausen offline.
- `queryFn` delgado: una llamada a una action, un repositorio o un servicio y poco más.
- Los errores de mutación ya muestran un toast global en `queryClient`. No dupliques toasts de error.
- En código nuevo usa `useQueryClient()`, no importes `queryClient` directo.

## 7. Offline-first

- Lectura offline: `loadWithOfflineCopy` (`lib/offline`) pide al servidor y guarda la respuesta en `offline_snapshots`; sin conexión devuelve la última copia validada con Zod.
- Solo un 2xx reemplaza la copia local. Un `[]` con 200 es un dato válido.
- Error de red o 5xx: conserva los datos locales y no rompas la pantalla.
- Toda copia local se aísla por `userId`. Limpia SQLite y cache de Query al hacer logout o cambiar de usuario.
- Antes de escribir una respuesta tardía, verifica `isSameSession(session, signal)` (sesión igual y `AbortSignal` no abortado). Esa función vive en `lib/session`, una sola vez.
- Una pantalla con datos anteriores muestra `SavedDataNotice` (sin conexión o actualización fallida); si no hay datos, `LoadErrorState` pide conexión en vez de ofrecer reintentar.
- Escritura offline: outbox transaccional, UUID generado en el cliente, `Idempotency-Key` por mutación, backoff exponencial con jitter. **El backend aún no soporta ids de cliente ni idempotencia**: no inventes ese contrato, propónmelo primero.
- El token vive en `expo-secure-store`, nunca en SQLite.
- Un `resident` no recibe precios desde el backend: no los reconstruyas ni los guardes localmente.

## 8. Reutilización: sacar lo común

- Si algo aparece 2 veces, se extrae. Si es de una feature, a su módulo; si lo usan varias, a `src/shared` o `src/lib`.
- Candidatos ya presentes en el repo: caja de error roja, caja de advertencia amarilla, contenedor de pantalla (`padding`, `paddingTop: 60`), botón primario/secundario, estado de carga/error con "Reintentar", colores repetidos (`#dc2626`, `#64748b`, `#fef3c7`, `#ddd`…), `formatMoney`.
- Colores, espaciados y tamaños salen de `lib/theme`, no de literales repetidos.
- No crees abstracciones genéricas "por si acaso". Extrae cuando hay repetición real, con el nombre de lo que hace.
- No agregues librerías de UI.

## 9. Código limpio (obligatorio)

- **SRP**: cada archivo, función y hook tiene UNA razón para cambiar.
- **Legibilidad primero**: si dos opciones cumplen los mismos requisitos, elige la más fácil de leer, explicar, probar y mantener. Acepta una optimización que añada código o coordinación cuando tenga un beneficio importante, medido o justificado por una necesidad concreta. Conserva la corrección, el aislamiento de datos y los requisitos de rendimiento.
- Funciones ≤ ~30 líneas, un solo nivel de abstracción por función, early returns en vez de anidar `if`.
- Nombres que expliquen la intención. Booleanos como `isX`, `hasX`, `canX`. Funciones con verbo.
- Sin parámetros booleanos que cambian el comportamiento: dos funciones o un objeto de opciones.
- Sin números ni strings mágicos: constantes con nombre.
- Inmutabilidad: no mutes parámetros ni estado; devuelve valores nuevos.
- OCP: para variar comportamiento por tipo usa mapas/estrategias (como `CONSTRAINT_MESSAGES`), no cadenas de `if/else`.
- Sin código muerto, sin imports sin usar, sin `console.log`.
- Patrones permitidos: Repository, Service, Factory (query keys), Mapper, Result con unión discriminada, Strategy map, Outbox. Fuera de eso, no inventes patrones ni uses clases en el front.

## 10. TypeScript

- `strict` siempre. Prohibido `any`: usa `unknown` y estrecha.
- Evita `!` (non-null assertion): valida o estrecha el tipo.
- Tipos explícitos en los límites (API, DB, props); inferencia dentro de las funciones.
- Valida datos externos (respuestas de API, filas de SQLite) en el borde con Zod o type guards.
- No tipes un parámetro con un tipo mayor al que realmente usa (ej. recibir un `BudgetPreview` completo para enviar solo las categorías): define el tipo del payload real y un mapper.
- Formularios: schema Zod en `schemas/`, tipo derivado con `z.infer`.
- Imports con alias `@/`, ordenados: externos, internos, tipos.

## 11. Manejo de errores

- Separa `error` (no hay datos que mostrar) de `refreshError` (hay datos, falló el refresh; aviso sutil).
- Nunca muestres pantalla de error si hay datos locales válidos.
- 401: lo maneja el interceptor de auth, no los hooks de datos.
- Acceso a una obra: el backend responde **404** (no 403) si la obra no existe o no es del usuario. La política (por ejemplo, quitar la copia local de esa obra solo tras un 404/403 confirmado, nunca por errores transitorios) vive en un servicio, centralizada.
- Usa `ApiError` tipado y compara por `status`, nunca por texto del mensaje.

## 12. Backend (NestJS)

- Capas: **controller** (solo decoradores, DTO y delegar) → **service** (reglas de negocio) → TypeORM. Nada de lógica en controllers.
- Validación con DTOs de class-validator. Mensajes de error en español desde `MESSAGES`; no escribas strings sueltos en servicios.
- Errores: lanza excepciones de Nest. El `AllExceptionsFilter` ya los estandariza a `{ data, message, status }`. No armes respuestas de error a mano.
- Éxito: `@ResponseMessage(MESSAGES.X.Y)` en cada endpoint. El interceptor global arma el envelope.
- Rutas de obra: `@ProjectAuth(...roles)` + `@CurrentProject()`. El parámetro de ruta DEBE llamarse `projectId`.
- Multi-escritura o riesgo de carrera: `dataSource.transaction` (y bloqueo pesimista si hay unicidad lógica).
- Columnas `decimal`: siempre con `decimalTransformer` de `common/transformers`.
- Nunca devuelvas el hash del password. `password` tiene `select: false`: selecciónalo solo en login y quítalo antes de responder.
- En desarrollo el esquema sale de las entidades con `synchronize: true`: no se escriben migraciones. Antes de producción se define cómo migrar.
- Sin `console.log`: usa `Logger` de Nest. Los mismos principios de la sección 9 aplican (funciones ≤30 líneas, SRP, sin código muerto).

## 13. Reglas de dominio

- **Los totales no se guardan, se calculan** (`itemTotal`, `sumItems`, `round2`, `round4`). No agregues columnas de total ni dupliques la fórmula.
- El backend es la fuente de verdad de los montos. El cliente calcula solo para mostrar, nunca para decidir.
- Unidades válidas: las de `UNITS` en `budget/constants/units.ts`.
- El `architect` es dueño de la obra; el `resident` solo accede a obras donde es miembro y no ve precios.
- El `architect` crea las planillas y corrige las que el `resident` devuelve. El `resident` revisa, comenta, devuelve, verifica y aprueba, pero no modifica cantidades ni evidencia del autor.
- Cada corrección crea una nueva versión y conserva las anteriores. Una planilla aprobada no se sobrescribe; cualquier rectificación autorizada queda como un registro nuevo con responsable, motivo e historial.
- Una incidencia puede proponer trabajo imprevisto; solo un cambio aprobado incorpora su categoría/rubro al presupuesto vigente. El presupuesto inicial se conserva para comparación y auditoría.
- Un solo presupuesto por obra; para reemplazarlo se elimina el anterior.

## 14. Señales de alerta: si escribes esto, está mal

- Un hook que importa `useSQLiteContext` o escribe SQL.
- Un `queryFn` de más de ~10 líneas o con `try/catch` anidado.
- `useNetworkState` o `!isOffline` dentro de un hook de datos.
- Query keys como `['algo', ...]` escritas a mano.
- `isCurrentSession` o validación de sesión copiada dentro de un hook.
- `error: local.error ?? remote.error` (mezcla `error` y `refreshError`).
- Filtrar o transformar datos en el `return` del hook cuando el repositorio puede responder con el criterio o `select` expresa mejor la proyección.
- Un componente que hace fetch o llama un hook de datos.
- Estilos o colores literales repetidos en varios archivos.
- `any`, `!`, `console.log`, funciones largas, comentarios que narran el código.

## 15. Checklist final (responde en una tabla: regla / cumplida / por qué no)

- ¿Cada archivo y función tiene una sola responsabilidad?
- ¿Se respeta la tabla de imports por capa (sección 4)?
- ¿La lógica de negocio está en servicios y no en hooks/UI?
- ¿Hay query keys sueltos, `any`, `!` o `console.log`?
- ¿Se conservan los datos locales ante fallos y se aísla por usuario?
- ¿Se valida la sesión en respuestas tardías con `isSameSession`?
- ¿Extraje lo repetido y evité duplicar lógica?
- ¿Textos de UI y errores en español, código en inglés?
- ¿Toqué solo lo que se pidió y borré lo viejo?
- Front: `npx tsc --noEmit`. Back: `npm run lint` y `npx tsc --noEmit`.
- En desarrollo no se escriben tests (front ni back).

## 16. Commits

Conventional Commits en inglés, imperativo y con scope: `refactor(projects): split useProjects into service, repository and hooks`, `feat(auth): ...`, `fix(budget): ...`. Un cambio lógico por commit.
