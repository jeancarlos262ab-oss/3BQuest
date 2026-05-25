# 3B Quest

Aplicación web progresiva (PWA) de gamificación para clientes de **Tiendas 3B**. Permite ganar puntos, completar misiones diarias y explorar tiendas cercanas, todo desde el navegador del celular sin necesidad de instalar nada.

---

## Índice

- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Flujo de pantallas](#flujo-de-pantallas)
- [Componentes](#componentes)
- [Lógica de negocio](#lógica-de-negocio)
- [Persistencia de datos](#persistencia-de-datos)
- [Sistema de niveles y XP](#sistema-de-niveles-y-xp)
- [Datos estáticos](#datos-estáticos)
- [Instalación y desarrollo](#instalación-y-desarrollo)
- [Build y despliegue](#build-y-despliegue)
- [Assets requeridos](#assets-requeridos)

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework web | [Astro 5](https://astro.build/) |
| UI | [React 18](https://react.dev/) via `client:only="react"` |
| Estilos | [Tailwind CSS 4](https://tailwindcss.com/) |
| Mapa | [Leaflet 1.9](https://leafletjs.com/) |
| Base de datos local | IndexedDB (API nativa del navegador) |
| Tipografía | Poppins (Google Fonts) |
| Lenguaje | JavaScript (JSX) |

---

## Estructura del proyecto

```
src/
├── components/
│   ├── App.jsx              # Raíz React — enrutador de pantallas
│   ├── MainShell.jsx        # Shell principal con navegación inferior
│   ├── SplashScreen.jsx     # Pantalla de bienvenida animada
│   ├── LoginScreen.jsx      # Inicio de sesión
│   ├── RegisterScreen.jsx   # Registro en 2 pasos
│   ├── HomeTab.jsx          # Tab Inicio — mapa, promos, misiones
│   ├── CatalogTab.jsx       # Tab Catálogo — productos
│   ├── MissionsTab.jsx      # Tab Misiones — misiones diarias + escaneo QR
│   ├── ProfileTab.jsx       # Tab Perfil — nivel, XP, historial
│   ├── RadarTab.jsx         # Mapa de tiendas (Leaflet)
│   ├── StoreDetail.jsx      # Detalle de una tienda + iniciar recorrido
│   ├── MissionCard.jsx      # Tarjeta de misión reutilizable
│   ├── ProductDetail.jsx    # Detalle de producto
│   ├── QRScanner.jsx        # Escáner de cámara para validar QRs de tienda
│   └── AdminPanel.jsx       # Panel de administración — genera QRs por tienda
├── data/
│   ├── missions.js          # Catálogo de misiones + lógica de niveles
│   ├── stores.js            # Tiendas de demo + cálculo de distancias
│   └── products.js          # Catálogo de productos
├── hooks/
│   ├── useGameState.js      # Estado global del juego (puntos, XP, streak)
│   └── useLocation.js       # Geolocalización + tiendas cercanas
├── layouts/
│   └── Base.astro           # Layout HTML base (meta, fuentes, estilos globales)
├── pages/
│   ├── index.astro          # Página principal — monta <App client:only="react" />
│   └── admin.astro          # Página de administración — monta <AdminPanel />
├── styles/
│   └── global.css           # Tailwind + utilidades custom (safe-area, colores 3B)
└── utils/
    ├── db.js                # API de IndexedDB: register / login / getUser
    └── qr.js                # Generación y validación de tokens QR
```

---

## Flujo de pantallas

```
SplashScreen
    └─► LoginScreen ──────────────────────► MainShell
            └─► RegisterScreen (2 pasos) ──►     ├── HomeTab
                                                  ├── CatalogTab
                                                  ├── MissionsTab ──► QRScanner (overlay)
                                                  ├── ProfileTab
                                                  ├── RadarTab  (fullscreen)
                                                  └── StoreDetail (fullscreen)

/admin ──► AdminPanel (página independiente, sin auth)
```

`App.jsx` gestiona qué pantalla se muestra en base a `localStorage`:
- Si existe `3bq_tel` → arranca directamente en `MainShell`.
- Si no → muestra `SplashScreen` → `LoginScreen`.

---

## Componentes

### `App.jsx`
Raíz de la aplicación React. Verifica si el usuario ya tiene sesión en `localStorage` y decide la pantalla inicial. Instancia los hooks `useGameState` y `useLocation` que se pasan hacia abajo a todos los hijos.

### `SplashScreen`
Pantalla de onboarding con animación de entrada escalonada (3 fases con `setTimeout`). Muestra la mascota de 3B, el tagline y el botón "Comenzar".

### `LoginScreen` / `RegisterScreen`
- Login: formulario de teléfono + contraseña. Llama a `login()` de `db.js`.
- Register: flujo de 2 pasos. Paso 1 captura datos, paso 2 muestra confirmación antes de crear la cuenta. Llama a `register()` de `db.js`.

### `MainShell`
Contenedor principal después del login. Renderiza el tab activo y la barra de navegación inferior (4 tabs). Las páginas `RadarTab` y `StoreDetail` ocultan la barra inferior (`isFullscreen = true`).

### `HomeTab`
Tab de inicio. Contiene:
- Saludo personalizado con nombre del usuario y nivel actual.
- Carrusel de promociones (swipe táctil + botones).
- Mini-mapa Leaflet con marcadores de tiendas cercanas.
- Las 3 misiones del día con botón para completarlas.

### `CatalogTab`
Listado de productos con filtro por categoría y búsqueda. Tap en un producto abre `ProductDetail` en slide-up.

### `MissionsTab`
Lista las misiones diarias con su categoría, puntos, XP y estado de completado. Incluye un hint expandible por misión.

### `ProfileTab`
Muestra el nivel del usuario, barra de progreso de XP, racha de días, misiones completadas hoy e historial de las últimas 50 acciones. Botón de cerrar sesión.

### `RadarTab`
Mapa Leaflet en pantalla completa con la posición del usuario y marcadores de tiendas. Tap en un marcador abre `StoreDetail`.

### `StoreDetail`
Vista de detalle de una tienda: nombre, dirección, colonia, horario y distancia desde la posición del usuario.

### `QRScanner`
Componente de escaneo de cámara. Carga la librería `jsqr` de forma dinámica, solicita permisos de cámara y procesa frames con `requestAnimationFrame` para detectar QRs en tiempo real. Funciona en HTTPS, localhost y apps nativas Capacitor. Al detectar un código válido llama a `onScan(rawText)`; el botón de cierre llama a `onClose`.

### `AdminPanel`
Panel en `/admin` para el equipo de tiendas. Lista las 15 tiendas y genera un QR imprimible por cada una usando `qrcode.js` (CDN). Cada tarjeta incluye un botón **Imprimir** que abre una ventana de impresión con el código QR, el nombre de la tienda y las instrucciones para el cliente.

### `MissionCard`
Tarjeta reutilizable que muestra una misión. Acepta props `mission`, `completed` y `onComplete`.

### `ProductDetail`
Panel de detalle de producto con imagen, descripción, precio, tags y tabla de información nutricional/técnica.

---

## Lógica de negocio

### `useGameState` (`hooks/useGameState.js`)
Hook central del juego. Persiste todo en `localStorage`.

| Key localStorage | Contenido |
|---|---|
| `3bq_points` | Puntos totales acumulados |
| `3bq_xp` | XP total acumulado |
| `3bq_streak` | Racha de días consecutivos |
| `3bq_done_today` | Array de IDs de misiones completadas hoy |
| `3bq_last_completed_date` | Fecha `YYYY-MM-DD` del último día con misiones |
| `3bq_last_mission_date` | Fecha para cálculo de racha |
| `3bq_history` | Array de hasta 50 entradas de historial |

**`completeMission(mission)`** — marca una misión como completada, suma puntos y XP, actualiza historial y recalcula la racha diaria.

**`getDailyMissions()`** — selecciona 3 misiones del catálogo de 8 usando un shuffle seeded por la fecha actual, garantizando que las misiones cambien cada día de forma determinista.

### `qr.js` (`utils/qr.js`)
Utilidad de generación y validación de tokens QR.

| Función | Descripción |
|---|---|
| `generateToken(storeId)` | Genera el string `3BQ-{storeId}-{hash}` que va dentro del QR. |
| `validateToken(token)` | Valida un token escaneado. Devuelve `{ valid, storeId }`. |

El hash se calcula con FNV-1a sobre `storeId + SECRET`. En producción reemplazar `SECRET` por una variable de entorno del servidor.

### `useLocation` (`hooks/useLocation.js`)
Solicita `navigator.geolocation`. Si el usuario deniega o el navegador no lo soporta, usa CDMX centro como fallback (`19.4326, -99.1332`). Calcula la distancia a cada tienda con la fórmula de Haversine y ordena la lista de menor a mayor distancia.

---

## Persistencia de datos

### Usuarios — IndexedDB (`utils/db.js`)

La base de datos `3bquest` tiene un object store `usuarios` con `telefono` como `keyPath` y un índice único por `email`.

| Función | Descripción |
|---|---|
| `register(form)` | Crea un usuario nuevo. Lanza error si el teléfono ya existe. |
| `login(telefono, pass)` | Valida credenciales. Lanza error si no existe o la contraseña no coincide. |
| `getUser(telefono)` | Devuelve un usuario sin validar contraseña (uso interno). |

> **Nota:** IndexedDB es persistente en el dispositivo pero local — los datos no se sincronizan entre dispositivos. Para producción se requiere un backend real.

### Sesión — localStorage

Al hacer login o registro exitoso se guardan `3bq_tel` y `3bq_name`. Al cerrar sesión se eliminan ambas claves y se regresa al splash.

---

## Sistema de niveles y XP

Definido en `data/missions.js`:

| Nivel | Nombre | XP mínimo | XP máximo |
|---|---|---|---|
| 1 | Explorador | 0 | 200 |
| 2 | Cazador | 200 | 500 |
| 3 | Maestro | 500 | 1,000 |
| 4 | Campeón 3B | 1,000 | 2,000 |
| 5 | Leyenda 3B | 2,000 | 5,000 |

Cada misión otorga entre **25 y 100 XP** y entre **80 y 300 puntos**. Los puntos se convierten en "recompensas" a razón de 1 recompensa por cada 100 puntos.

---

## Datos estáticos

### Misiones (`data/missions.js`)
8 misiones en 4 categorías: **Descubrimiento**, **Ahorro**, **Social** y **Colección**. Cada día se eligen 3 de forma aleatoria-determinista.

### Tiendas (`data/stores.js`)
15 tiendas de demostración distribuidas en CDMX y área metropolitana (Narvarte, Doctores, Coyoacán, Ecatepec, Nezahualcóyotl, etc.). Todas con horario `7:00 - 22:00`.

### Productos (`data/products.js`)
Catálogo de productos de muestra con nombre, marca, precio, imagen, descripción, tags e información tabular.

---

## Instalación y desarrollo

### Requisitos
- Node.js 18 o superior
- npm 9 o superior

### Pasos

```bash
# Clonar o descomprimir el proyecto
cd "E:\Proyecto 3B\3b web"

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev --host
```

El servidor queda disponible en:
- Local: `http://localhost:4321/`
- Red local: `http://<tu-ip>:4321/` (útil para probar en celular)

---

## Build y despliegue

```bash
# Generar build de producción
npm run build

# Preview del build
npm run preview
```

Los archivos estáticos quedan en `dist/`. Se puede desplegar en cualquier hosting estático:

- **Netlify** — arrastrar la carpeta `dist/` o conectar el repositorio.
- **Vercel** — `vercel --prod` desde la raíz del proyecto.
- **GitHub Pages** — configurar en `astro.config.mjs` con `base` y `site`.
- **Servidor propio** — servir `dist/` con nginx o Apache.

---

## Assets requeridos

Los siguientes archivos de imagen deben existir en la carpeta `public/`:

| Archivo | Uso |
|---|---|
| `mascota.png` | Mascota de 3B (SplashScreen, banner de bienvenida) |
| `tienda-3b.png` | Logo/imagen de tienda — marcadores en RadarTab, StoreDetail y lista de tiendas |
| `prod_burst.png` | Producto Burst Zero |
| `prod_atun.png` | Producto Atún Nautilus |
| `prod_topwind.png` | Producto limpieza |
| `prod_rubor.png` | Producto belleza |
| `prod_esponja.png` | Producto esponja |
| `prod_manchego.png` | Producto queso manchego |

Sin estos archivos las imágenes se muestran rotas pero la app funciona con normalidad.

---

## Compilar como APK con Capacitor

Capacitor permite empaquetar la PWA como una app nativa de Android sin cambiar el código.

### Requisitos adicionales
- Android Studio instalado
- Java JDK 17 o superior
- Variables de entorno `ANDROID_HOME` y `JAVA_HOME` configuradas

### Pasos

```bash
# 1. Instalar Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Inicializar Capacitor (solo la primera vez)
npx cap init "3B Quest" "com.tiendas3b.quest" --web-dir=dist

# 3. Generar el build de producción
npm run build

# 4. Agregar la plataforma Android (solo la primera vez)
npx cap add android

# 5. Copiar el build a Capacitor
npx cap sync android

# 6. Abrir en Android Studio
npx cap open android
```

En Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**

El APK de debug queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

---

### APK Release sin firmar (unsigned)

El APK de debug sirve para pruebas, pero para distribuirlo fuera de Android Studio se necesita un APK release.

Cambia el variant en Android Studio: **Build → Select Build Variant → release**, luego **Build → Build APK(s)**.

O desde la terminal:

```bash
cd android
./gradlew assembleRelease
```

El APK sin firmar queda en:
`android/app/build/outputs/apk/release/app-release-unsigned.apk`

> Este APK **no se puede instalar** en dispositivos ni subir a Play Store porque le falta la firma digital.

---

### Firmar el APK (signed release)

#### 1. Crear el keystore (solo una vez)

```bash
keytool -genkey -v -keystore 3bquest.keystore -alias 3bquest -keyalg RSA -keysize 2048 -validity 10000
```

Guarda el archivo `3bquest.keystore` en un lugar seguro — si lo pierdes no podrás actualizar la app en Play Store.

#### 2. Configurar la firma en Gradle

Edita `android/app/build.gradle` y agrega dentro de `android { }`:

```groovy
signingConfigs {
    release {
        storeFile file("../../3bquest.keystore")
        storePassword "TU_PASSWORD_KEYSTORE"
        keyAlias "3bquest"
        keyPassword "TU_PASSWORD_KEY"
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
}
```

#### 3. Generar el APK firmado

```bash
cd android
./gradlew assembleRelease
```

El APK firmado y listo para distribuir queda en:
`android/app/build/outputs/apk/release/app-release.apk`

#### 4. Verificar la firma (opcional)

```bash
apksigner verify --verbose android/app/build/outputs/apk/release/app-release.apk
```

---

### Flujo completo de actualización

```bash
# 1. Compilar la web
npm run build

# 2. Sincronizar con Capacitor
npx cap sync android

# 3. Generar APK firmado
cd android && ./gradlew assembleRelease
```

---

## Paleta de colores

| Token | Hex | Uso |
|---|---|---|
| Rojo 3B | `#ED1C24` | Color principal, botones, acentos |
| Rojo oscuro | `#C3171E` | Estado hover/active de botones |
| Negro texto | `#1A1A1A` | Texto principal |
| Gris medio | `#9A9A9A` | Labels, texto secundario |
| Gris claro | `#E0E0E0` | Bordes, divisores |
| Fondo | `#F9F9F9` | Background general |
| Blanco | `#FFFFFF` | Cards, inputs |