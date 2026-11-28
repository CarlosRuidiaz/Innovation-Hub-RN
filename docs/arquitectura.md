# Arquitectura · Clean Architecture con MVVM

Cómo está organizado el código y dónde va cada cosa nueva. Sigue las diapositivas «Clean Architecture» del curso (Augusto Salazar, basadas en *Clean Architecture* de Robert C. Martin) y la misma estructura de la app Flutter del grupo, traducida a React Native.

## 1. Principios

El objetivo es **separar responsabilidades** en capas, para que el código sea fácil de mantener y de probar. Las capas buscan que la lógica sea:

1. independiente de los frameworks (React Native, Expo);
2. comprobable con pruebas;
3. independiente de la interfaz;
4. independiente de la base de datos (Roble);
5. independiente de cualquier servicio externo.

**Regla de dependencia:** las dependencias del código **solo apuntan hacia adentro**. Nada de una capa interna sabe algo de una capa externa.

```
 ┌───────────── presentation (pantallas, componentes, viewmodels) ─────────────┐
 │   ┌──────────── data (datasources, mappers, repositorios Impl) ────────────┐ │
 │   │   ┌──────────────── domain (entidades, contratos, fallas) ───────────┐ │ │
 │   │   │                      TypeScript puro                             │ │ │
 │   │   └──────────────────────────────────────────────────────────────────┘ │ │
 │   └────────────────────────────────────────────────────────────────────────┘ │
 └──────────────────────────────────────────────────────────────────────────────┘
   presentation → domain ← data        (core/di une las piezas)
```

| Capa de las diapositivas | En este repositorio |
| --- | --- |
| Entities | `domain/entities/` |
| Use cases | métodos de los repositorios y lógica de los viewmodels (ver 3.4) |
| Interface adapters | `data/` (mappers, repositorios Impl) y `presentation/viewmodels/` |
| Frameworks and drivers | Roble (`core/roble`), React Native, Expo, `navigation/` |

## 2. Estructura

Igual que en Flutter: **tres módulos por funcionalidad** (domain, data y presentación, que en Flutter se llamaba `ui`).

```
src/
  core/
    components/      componentes reutilizables de toda la app (el "Widgets" de las diapositivas)
    di/              contenedor, tokens y raíz de composición (appContainer, localContainer)
    roble/           cliente de Roble, guardas de errores, configuración
    data/            datos de prueba para el modo local
    catalogs.ts      catálogos compartidos (habilidades, tipos de innovación)
  theme/             tokens.ts y theme.ts (el "Theme" de las diapositivas)
  navigation/        RootNavigator, BottomBar, tipos de rutas
  features/<nombre>/
    domain/
      entities/          modelos de negocio (TypeScript puro)
      repositories/      contratos (interfaces) de los repositorios
      <Nombre>Failure.ts error propio de la funcionalidad
    data/
      datasources/       <Nombre>DataSource.ts (contrato), …RemoteDataSource.ts (Roble), …InMemoryDataSource.ts
      mappers/           filas de Roble ⇄ entidades
      repositories/      <Nombre>RepositoryImpl.ts
    presentation/
      screens/           pantallas (el "Pages" de las diapositivas)
      components/        piezas de esas pantallas (el "Widgets" dentro de Pages)
      viewmodels/        hooks use<Nombre>ViewModel: estado y lógica de la pantalla
      context/           estado compartido entre pantallas, si hace falta
    di.ts              register<Nombre>() y register<Nombre>Local()
```

## 3. Qué va en cada capa

### 3.1 Domain

La lógica de negocio. **No importa nada de React, React Native, Expo ni Roble.**

- **Entidades** (`domain/entities/`): tipos e interfaces del negocio (`Project`, `Application`, `Follow`…) y funciones puras sobre ellos, por ejemplo `newFollow(...)`.
- **Contratos de repositorio** (`domain/repositories/`): interfaces con lo que la app puede hacer con esos datos, en el idioma del negocio: `toggleFollow`, `countFollowers`. Corresponden al «Repositories: clases abstractas» de las diapositivas.
- **Fallas** (`<Nombre>Failure.ts`): el error que conoce la presentación, con un mensaje listo para mostrar.

### 3.2 Data

Implementa los contratos del dominio.

- **Datasource** (`data/datasources/`): habla con el exterior. El contrato (`FollowDataSource`) tiene dos implementaciones:
  - `…RemoteDataSource`: Roble, a través de `RobleClient`;
  - `…InMemoryDataSource`: datos de prueba, para `npm run start:local` y las pruebas.

  Los datasources **devuelven filas** (modelos de datos), **no entidades**, como dicen las diapositivas. Equivalen a los «Services».
- **Mappers** (`data/mappers/`): convierten filas de Roble en entidades y al revés (`FollowMapper.fromRow`, `toNewRow`).
- **Repositorio Impl** (`data/repositories/`): es la fuente de verdad de los datos. Decide qué leer o escribir, traduce con el mapper y envuelve todo con `guardRoble` para convertir los errores en la falla de la funcionalidad. Como dice el comentario del código: **«decide y traduce, no habla»**.

### 3.3 Presentation (MVVM)

- **Vista** (`screens/`, `components/`): solo dibuja. **No tiene lógica de negocio** y recibe del viewmodel todo lo que necesita. Usa los componentes de `core/components` y los valores de `theme/tokens.ts`.
- **ViewModel** (`viewmodels/use…ViewModel.ts`): un hook que expone el estado de la pantalla (datos, cargando, error) y las acciones (`toggle`, `submit`). Pide los repositorios al contenedor con `useInject<FollowRepository>(TOKENS.FollowRepo)`. Aquí vive la mayor parte de la lógica de la pantalla, como indica la diapositiva de MVVM.
- **Context** (`context/`): solo para estado que comparten varias pantallas, como la sesión, los seguidos o los proyectos cargados.

### 3.4 Casos de uso

Las diapositivas ponen los casos de uso en el dominio, uno por acción de negocio. **En este proyecto, como en la versión Flutter, no hay una carpeta `usecases`.** Cada acción de negocio es un método del contrato de repositorio, y la orquestación propia de una pantalla va en su viewmodel.

**Regla para lo nuevo:** si una acción combina **varios repositorios** o tiene una regla de negocio que no pertenece a una sola pantalla, crea `domain/usecases/<Accion>.ts`, una clase o función pura que recibe los repositorios por parámetro. Por ejemplo, «Aceptar postulante y agregarlo al equipo» toca la postulación y el workspace. Así esa regla queda en el dominio y se puede probar sin la interfaz. Registra en la sección 7 de `CONTEXTO.md` cada caso de uso que agregues.

### 3.5 Inyección de dependencias

- `core/di/tokens.ts` tiene un `TOKENS.<Nombre>Repo` por repositorio.
- Cada funcionalidad tiene `di.ts` con `register<Nombre>(c, client)` (Roble) y `register<Nombre>Local(c, data)` (en memoria).
- `appContainer.ts` y `localContainer.ts` son la **raíz de composición**: el único lugar que sabe qué implementación hay detrás de cada interfaz. Solo llaman a los `register…()`.

## 4. Reglas que no se rompen

1. `domain/` no importa nada de `data/`, `presentation/`, `core/roble`, React ni Expo.
2. Una pantalla nunca importa un `RepositoryImpl` ni un datasource: pide el contrato con `useInject`.
3. Un datasource nunca devuelve entidades: eso lo hace el repositorio, con el mapper.
4. Las pantallas no tienen lógica de negocio: la mueven al viewmodel o al dominio.
5. Una funcionalidad no importa los archivos internos de otra (su `data/` ni sus `presentation/components`). Si algo se comparte, va en `core/`. Las entidades sí pueden usarse entre funcionalidades.
6. Ningún color, tamaño ni fuente suelto: `theme/tokens.ts`.
7. Cada repositorio tiene versión en memoria, para que la app y las pruebas funcionen sin Roble.

## 5. Receta: agregar una funcionalidad con datos

Ejemplo: **Apoyar un proyecto** (tarea T07).

1. **Dominio:**
   - `features/support/domain/entities/Support.ts`: `{ id, projectId, userId, active }` y `newSupport(...)`.
   - `features/support/domain/repositories/SupportRepository.ts`: `getSupport`, `toggleSupport` y `countSupporters`.
   - `features/support/domain/SupportFailure.ts`.
2. **Datos:**
   - `data/datasources/SupportDataSource.ts`, con su contrato y sus dos implementaciones, `…Remote` (tabla de Roble `supports`) y `…InMemory`.
   - `data/mappers/SupportMapper.ts`.
   - `data/repositories/SupportRepositoryImpl.ts`, que usa `guardRoble`.
3. **Inyección:**
   - agrega `TOKENS.SupportRepo` en `core/di/tokens.ts`;
   - crea `features/support/di.ts` con `registerSupport` y `registerSupportLocal`;
   - llámalos desde `appContainer.ts` y `localContainer.ts`;
   - agrega los datos de prueba en `core/data/dummyData.ts`.
4. **Presentación:**
   - `presentation/viewmodels/useSupportViewModel.ts`, con estado `supported`, contador y acción `toggle`;
   - el botón `SupportButton.tsx`, que usa el componente base de `core/components` creado en T03.
5. **Pruebas:**
   - unitarias del mapper y del repositorio con la fuente en memoria (`__tests__/unit`);
   - de componente para el botón (`__tests__/component`);
   - de integración para el flujo del detalle (`__tests__/integration`).
6. **Registro:** anota en la sección 7 de `CONTEXTO.md` la tabla nueva de Roble y cualquier cambio de contrato.

Para una funcionalidad **solo de interfaz** (por ejemplo, Ajustes y dispositivos o Kora con datos simulados): basta con `presentation/`. Si después necesita datos, se agregan `domain/` y `data/` siguiendo la receta.

## 6. Pruebas por capa

| Capa | Qué se prueba | Carpeta |
| --- | --- | --- |
| Domain | Funciones de entidades y casos de uso | `__tests__/unit` |
| Data | Mappers y repositorios contra la fuente en memoria | `__tests__/unit` |
| Presentation | Componentes y pantallas con datos falsos | `__tests__/component` |
| Flujos | Recorridos completos con el contenedor local | `__tests__/integration` |

Las pruebas **no usan Roble**. Corre `npm run typecheck`, `npm run lint` y `npm run test:ci` antes de abrir un pull request.
