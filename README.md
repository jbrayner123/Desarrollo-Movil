# Parcial 3 - Alerta Campus: Reportes Georreferenciados con Sensores, Clima y Supabase

Aplicación móvil desarrollada con **Ionic React**, **TypeScript** y **Capacitor** para reportar puntos del campus universitario que requieren atención (senderos bloqueados, zonas inundadas, luminarias dañadas, entre otros). Cada reporte registra la ubicación GPS del dispositivo, una lectura del acelerómetro de 3 segundos y el clima y la elevación del punto consultados en **Open-Meteo**. Toda la información se guarda en **Supabase** (Auth + PostgreSQL con RLS) y se visualiza en un mapa interactivo con **Leaflet**.

La interfaz tiene una identidad visual propia, basada en un diseño de referencia de alto contraste: fondo blanco, encabezados orgánicos en azul noche que "gotean" sobre el contenido, acentos en durazno, botones e inputs tipo píldora y una barra de navegación flotante.

---

## 1. Galería Visual

Evidencias de ejecución de la aplicación conectada al backend real (Supabase y Open-Meteo):

### Acceso y registro

| 01. Inicio de Sesión | 02. Crear Cuenta | 03. Error de Credenciales |
| :---: | :---: | :---: |
| ![01. Inicio de sesión](./docs/screenshots/01-inicio-sesion.jpg) | ![02. Registro](./docs/screenshots/02-registro.jpg) | ![03. Error](./docs/screenshots/03-error-credenciales.jpg) |

### Mapa del campus

| 04. Reportes en el Mapa | 05. Filtro por Categoría | 06. Ubicarme y Clima del Punto |
| :---: | :---: | :---: |
| ![04. Mapa](./docs/screenshots/04-mapa-reportes.jpg) | ![05. Filtro](./docs/screenshots/05-mapa-filtro.jpg) | ![06. Ubicarme](./docs/screenshots/06-mapa-ubicarme-clima.jpg) |

| 07. Detalle del Reporte (Hoja Inferior) | 15. Mapa con el Nuevo Reporte | 16. Lista de Reportes |
| :---: | :---: | :---: |
| ![07. Detalle](./docs/screenshots/07-detalle-reporte.jpg) | ![15. Nuevo reporte](./docs/screenshots/15-mapa-nuevo-reporte.jpg) | ![16. Lista](./docs/screenshots/16-lista-reportes.jpg) |

### Crear reporte en 3 pasos

| 08. Paso 1: Ubicación y Clima | 09. Paso 2: Movimiento | 10. Paso 2: Midiendo (Cuenta Regresiva) |
| :---: | :---: | :---: |
| ![08. Paso 1](./docs/screenshots/08-paso1-ubicacion-clima.jpg) | ![09. Paso 2](./docs/screenshots/09-paso2-movimiento.jpg) | ![10. Midiendo](./docs/screenshots/10-paso2-midiendo.jpg) |

| 11. Paso 2: Lectura Guardada | 12. Paso 3: Datos Incompletos | 13. Paso 3: Hallazgo Completo |
| :---: | :---: | :---: |
| ![11. Lectura lista](./docs/screenshots/11-paso2-lectura-lista.jpg) | ![12. Sin completar](./docs/screenshots/12-paso3-sin-completar.jpg) | ![13. Hallazgo](./docs/screenshots/13-paso3-hallazgo.jpg) |

### Confirmación, perfil y manejo de errores

| 14. Reporte Guardado | 17. Perfil y Cierre de Sesión | 18. Permiso de Ubicación Denegado |
| :---: | :---: | :---: |
| ![14. Guardado](./docs/screenshots/14-reporte-guardado.jpg) | ![17. Perfil](./docs/screenshots/17-perfil.jpg) | ![18. Error ubicación](./docs/screenshots/18-error-permiso-ubicacion.jpg) |

---

## 2. Funcionalidades Implementadas

### Autenticación con Supabase
- Registro e inicio de sesión con correo y contraseña (`supabase.auth.signUp` y `signInWithPassword`).
- La sesión se guarda en el almacenamiento local y se mantiene al cerrar y volver a abrir la app.
- Cierre de sesión desde el perfil (`supabase.auth.signOut`).
- Mensajes de error claros en español (credenciales incorrectas, correo inválido, contraseña corta, sin conexión).
- Rutas protegidas: sin sesión solo se puede ver la pantalla de acceso.

### Mapa con Leaflet y geolocalización
- Carga todos los reportes guardados en Supabase y dibuja un marcador en forma de gota por cada uno, con el ícono de su categoría.
- Al tocar un marcador se abre una hoja inferior con: categoría, descripción, fecha formateada, coordenadas, temperatura, elevación y humedad. La hoja se cierra con la X, tocando fuera o deslizándola hacia abajo.
- Botón **"Ubicarme"**: solicita el permiso si no se tiene, obtiene la latitud y longitud reales del dispositivo, centra el mapa y coloca un marcador temporal.
- Filtro por categoría (Obstáculo, Infraestructura, Otro) y contador de reportes.
- Mapa base de **Esri World Street Map** en escala de grises: no requiere clave y permite el uso desde aplicaciones móviles.

### Consumo de la API de Open-Meteo
Cada vez que se obtiene la ubicación (y cada vez que se vuelve a tocar "Ubicarme") se consultan, en paralelo, con las coordenadas reales del dispositivo:
- **Clima:** `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&current=temperature_2m,relative_humidity_2m`
- **Elevación:** `GET https://api.open-meteo.com/v1/elevation?latitude={lat}&longitude={lng}`

### Acelerómetro con `@capacitor/motion`
- En el Paso 2, el botón **"Capturar movimiento"** inicia la escucha del acelerómetro durante **3 segundos exactos**, con cuenta regresiva y anillo de progreso.
- Los valores `X`, `Y` y `Z` se actualizan en pantalla en tiempo real.
- Al cumplirse los 3 segundos se guarda la última muestra válida y se detiene el listener con `remove()`.

### Guardado en Supabase
- **Validación:** el botón "Guardar reporte" solo se habilita con todos los datos completos (ubicación, clima, lectura del acelerómetro, categoría y descripción). Los datos que faltan se resaltan en el resumen del Paso 3.
- Al guardar: confirmación animada, el marcador nuevo aparece de inmediato en el mapa y el formulario se limpia.
- Al cerrar y volver a abrir la app, los reportes se recargan desde Supabase.

### Manejo de errores
Mensajes claros con botón **"Reintentar"** cuando:
- Se niega el permiso de ubicación o no hay señal GPS.
- Falla la consulta a Open-Meteo.
- Falla el guardado en Supabase.
- No se pueden cargar los reportes o el mapa base.
- No llegan datos del acelerómetro.

---

## 3. Flujo de un Reporte

```
   +------------------------------------------------------------+
   |                    CREAR REPORTE (3 PASOS)                 |
   +------------------------------------------------------------+
                                 |
                                 v
   [Paso 1: Ubicación]
   @capacitor/geolocation  ->  latitud / longitud
   Open-Meteo forecast     ->  temperatura (°C) y humedad (%)
   Open-Meteo elevation    ->  elevación (m)
                                 |
                                 v
   [Paso 2: Movimiento]
   @capacitor/motion  ->  escucha durante 3 segundos
   Valores X / Y / Z en vivo  ->  última muestra válida
   Listener detenido con remove()
                                 |
                                 v
   [Paso 3: Hallazgo]
   Categoría (Obstáculo / Infraestructura / Otro) + descripción
   Validación: todos los datos completos
                                 |
                                 v
   [Supabase: tabla reportes]
   INSERT protegido con RLS (user_id = auth.uid())
                                 |
                                 v
   [Mapa] marcador nuevo inmediato + formulario limpio
```

---

## 4. Arquitectura del Proyecto

```text
src/
├── components/
│   ├── WaveHeader.tsx        Encabezado orgánico en azul noche con ondas y gotas
│   ├── BottomNav.tsx         Barra de navegación flotante
│   ├── CampusMap.tsx         Mapa Leaflet, marcadores, ubicación del usuario y capa de carga
│   ├── ReportSheet.tsx       Hoja inferior con el detalle de un reporte
│   ├── MetricCard.tsx        Tarjetas tipo dashboard (temperatura, humedad, elevación)
│   ├── ErrorBanner.tsx       Mensaje de error con botón "Reintentar"
│   └── categoria.ts          Íconos por categoría y formato de fechas
├── context/
│   └── AppContext.tsx        Sesión de Supabase Auth y lista de reportes
├── hooks/
│   ├── useUbicacion.ts       GPS (@capacitor/geolocation) + clima de Open-Meteo
│   └── useAcelerometro.ts    Lectura de 3 segundos con @capacitor/motion
├── lib/
│   └── supabase.ts           Cliente de Supabase con sesión persistente
├── pages/
│   ├── Auth.tsx              Inicio de sesión y registro
│   ├── MapPage.tsx           Mapa principal, "Ubicarme" y botón "+"
│   ├── NewReport.tsx         Flujo de crear reporte en 3 pasos
│   ├── ReportsPage.tsx       Lista de reportes con filtro
│   └── ProfilePage.tsx       Perfil, aportes y cierre de sesión
├── services/
│   ├── openMeteo.ts          Consulta de clima y elevación
│   └── reportes.ts           Lectura e inserción en la tabla "reportes"
├── theme/                    Tokens de diseño, curvas de animación y estilos globales
└── types/                    Tipos de Reporte, Lectura y Clima
supabase/
└── reportes.sql              Script de la tabla y sus políticas RLS
```

### useUbicacion (`src/hooks/useUbicacion.ts`)
- Revisa y solicita el permiso de ubicación con `Geolocation.checkPermissions` y `requestPermissions`.
- Obtiene la posición con `Geolocation.getCurrentPosition({ enableHighAccuracy: true })`.
- Con cada nueva posición consulta el clima y la elevación en Open-Meteo, cancelando con `AbortController` la consulta anterior o la pendiente al salir de la pantalla.
- Expone los estados de carga y los errores de ubicación y de clima por separado, cada uno con su reintento.

### useAcelerometro (`src/hooks/useAcelerometro.ts`)
- Se suscribe a `Motion.addListener('accel', ...)` y lee `accelerationIncludingGravity`.
- Controla la ventana de 3 segundos con un reloj, actualiza la cuenta regresiva y los valores en vivo.
- Al terminar guarda la última muestra válida y llama a `remove()` para liberar el sensor; también lo libera si se sale de la pantalla a mitad de la medición.

---

## 5. Base de Datos en Supabase

El archivo [`supabase/reportes.sql`](./supabase/reportes.sql) crea la tabla y sus políticas. Se ejecuta completo en **Supabase, SQL Editor, New query, Run**.

### Tabla `reportes`

| Grupo | Columnas |
| :--- | :--- |
| Identificación | `id` (uuid), `created_at` (timestamptz), `user_id` (uuid, referencia a `auth.users`) |
| Reporte | `categoria` (Obstáculo, Infraestructura u Otro), `descripcion` (5 a 160 caracteres) |
| Ubicación | `latitud`, `longitud` |
| Acelerómetro | `accel_x`, `accel_y`, `accel_z` (m/s²) |
| Clima | `temperatura_c`, `humedad_pct`, `elevacion_m` |

### Políticas RLS

| Política | Operación | Regla |
| :--- | :--- | :--- |
| `ver reportes` | SELECT | Cualquier usuario con sesión ve todos los reportes del campus |
| `crear mis reportes` | INSERT | Solo se pueden crear reportes con `user_id = auth.uid()` |
| `borrar mis reportes` | DELETE | Cada usuario solo borra sus propios reportes |

### Ejemplo de un reporte guardado

```json
{
  "id": "b1e6f2a4-7c2d-4c8e-9a31-2f0d5e7a9c10",
  "created_at": "2026-11-28T17:20:00.000Z",
  "user_id": "428a85dd-0000-0000-0000-000000000000",
  "categoria": "Obstáculo",
  "descripcion": "Rama caída bloquea el sendero peatonal junto al lago.",
  "latitud": 3.35312,
  "longitud": -76.52205,
  "accel_x": 0.134,
  "accel_y": 9.792,
  "accel_z": -0.211,
  "temperatura_c": 27.3,
  "humedad_pct": 63,
  "elevacion_m": 987
}
```

---

## 6. Diseño de la Interfaz

| Elemento | Valor |
| :--- | :--- |
| Fondo principal | Blanco `#FFFFFF` |
| Superficies y encabezados | Azul noche `#191927` |
| Acento primario | Durazno `#F7B186` |
| Texto secundario | Gris `#6E7180` |
| Bordes | `1.5px solid #191927` |
| Botones e inputs | Formato píldora (`border-radius: 9999px`) |
| Íconos | Lucide React |
| Tipografía | Montserrat |

- No se usan los componentes con estilo por defecto de Ionic (`ion-header`, `ion-button`, `ion-card`): toda la interfaz es propia.
- Sin emojis ni degradados.
- **Animaciones:**
  - Las pantallas entran escalonadas y los botones responden con un resorte leve al soltarlos.
  - El encabezado baja y sus ondas se asientan como un líquido, y los marcadores caen escalonados sobre el mapa.
  - En el Paso 1, el ícono de coordenadas late como un radar mientras busca señal.
  - Al guardar, el check de confirmación se dibuja trazo a trazo.
  - Se respeta la preferencia del sistema de reducir movimiento.

---

## 7. Instalación y Ejecución

### Requisitos
- Node.js 20 o superior.
- Un proyecto de Supabase con la tabla creada desde `supabase/reportes.sql`.
- Para compilar en Android: Android Studio (SDK de Android) y JDK 21.

### Variables de entorno
Copiar `.env.example` como `.env` y completar los valores de **Supabase, Project Settings, API**:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### Ejecutar en el navegador

```bash
git clone https://github.com/jbrayner123/Desarrollo-Movil.git
cd Desarrollo-Movil
git checkout parcial-03-jose-brayner-minotta
npm install
npm run dev
```

### Compilar el APK de Android

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 8. Tecnologías

| Área | Tecnología |
| :--- | :--- |
| Interfaz | Ionic React 8, React 19, TypeScript, SCSS Modules |
| Empaquetado | Vite |
| App nativa | Capacitor 8 (Android) |
| Sensores | `@capacitor/geolocation`, `@capacitor/motion` |
| Mapa | Leaflet y React Leaflet con mapa base de Esri |
| API externa | Open-Meteo (clima y elevación) |
| Backend | Supabase Auth y PostgreSQL con RLS |

---

## Información del Estudiante

- **Estudiante:** José Brayner Minotta Ruiz
- **Asignatura:** Desarrollo de Aplicaciones Web y Móviles
- **Repositorio:** [https://github.com/jbrayner123/Desarrollo-Movil](https://github.com/jbrayner123/Desarrollo-Movil)
