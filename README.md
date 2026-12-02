# MeowTech

Tienda en línea de tecnología (monitores, celulares, componentes de PC, TV, tablets, periféricos y bocinas) con catálogo público, **cotizador "Mi setup"** y panel de administración. No hay carrito de compra: el cliente contacta por **WhatsApp** con un mensaje ya armado con los productos que eligió.

Proyecto full stack: **API REST con Spring Boot** + **frontend en React**.

![Inicio](docs/screenshots/inicio.png)

## Características

**Tienda pública**
- Catálogo con filtros por categoría, marca y búsqueda, ordenado y paginado. Los filtros viven en la URL, así que se pueden compartir enlaces.
- Modal de producto con galería de fotos, ficha técnica y opciones (color, almacenamiento, etc.).
- **Mi setup:** el cliente arma una lista de componentes con cantidades, ve el total en vivo y la envía como cotización por WhatsApp. Se guarda en su navegador y los precios se actualizan al abrirla.
- Diseño responsive con efecto *glass*, sin librerías de animación.

**Panel de administración**
- Inicio de sesión con JWT y rutas protegidas.
- Panel con métricas y últimos productos.
- CRUD de productos con ficha técnica y opciones dinámicas (cualquier categoría de producto, sin cambiar la base de datos).
- Fotos: subida múltiple (también arrastrando), foto principal y orden de la galería.
- Interruptores de *visible en la tienda* y *destacado* directamente en la tabla.
- CRUD de categorías (con subcategorías) y marcas.

**Backend**
- Validaciones, manejo global de errores y documentación con Swagger.

| Inicio | Catálogo | Producto |
|---|---|---|
| ![](docs/screenshots/inicio.png) | ![](docs/screenshots/catalogo.png) | ![](docs/screenshots/producto.png) |

| Mi setup | Panel admin | Swagger |
|---|---|---|
| ![](docs/screenshots/setup.png) | ![](docs/screenshots/admin-panel.png) |

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Web, Spring Data JPA (Hibernate), Spring Security 7 (JWT), Bean Validation, Lombok |
| Base de datos | PostgreSQL |
| Frontend | React, Vite, React Router, Axios, Tailwind CSS 4 |
| Documentación | springdoc-openapi (Swagger UI) |

## Arquitectura

```mermaid
flowchart LR
  N["Navegador (cliente o admin)"] -->|"HTTP + JSON"| F["Frontend React + Vite"]
  F -->|"REST + JWT"| B["Backend Spring Boot Controller → Service → Repository"]
  B --> D[("PostgreSQL")]
  B --> U["Carpeta uploads (fotos)"]
  N -.->|"enlace wa.me"| W["WhatsApp"]
```

El frontend y el backend son proyectos independientes que solo se comunican por la API REST. El backend sigue una arquitectura en capas: los *controllers* reciben la petición, los *services* tienen la lógica de negocio y los *repositories* acceden a los datos. Las entidades nunca se exponen directamente: se devuelven **DTOs**.

### Modelo de datos

Para que la tienda sea escalable con productos tan distintos, lo común vive en `products` y lo variable en tablas hijas de tipo clave/valor:

```mermaid
erDiagram
  CATEGORY ||--o{ CATEGORY : "subcategorías"
  CATEGORY ||--o{ PRODUCT : contiene
  BRAND ||--o{ PRODUCT : tiene
  PRODUCT ||--o{ PRODUCT_IMAGE : "galería"
  PRODUCT ||--o{ PRODUCT_SPEC : "ficha técnica"
  PRODUCT ||--o{ PRODUCT_OPTION : "variantes"
  ADMIN_USER {
    string username
    string password_hash
    string role
  }
```

Agregar una categoría nueva (por ejemplo "Impresoras") no requiere tocar el código ni la base: se crea desde el panel y se cargan productos con sus especificaciones.

## Cómo ejecutarlo

### Requisitos
- JDK 21, Node.js 20.19 o superior y PostgreSQL

### 1. Backend

```bash
# 1. Crear la base de datos
CREATE DATABASE tienda_db;

# 2. Crear la configuración local (no se sube a Git)
cd backend
cp application-local.properties.example src/main/resources/application-local.properties
# Edita el archivo: contraseña de PostgreSQL, usuario y contraseña del admin, clave JWT

# 3. Correr (en Windows: mvnw.cmd spring-boot:run)
./mvnw spring-boot:run
```

La API queda en `http://localhost:8080`. Al primer arranque se crean las categorías, las marcas y el usuario administrador. Para cargar además dos productos de ejemplo, define la variable `SEED_SAMPLE_PRODUCTS=true`.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

La tienda queda en `http://localhost:5173` y el panel de administración en `http://localhost:5173/admin/login`.

### Variables de entorno

| Variable | Descripción | Obligatoria |
|---|---|---|
| `DB_PASSWORD` | Contraseña de PostgreSQL | Sí |
| `DB_URL` | URL JDBC (por defecto `localhost:5432/tienda_db`) | No |
| `DB_USERNAME` | Usuario de PostgreSQL (por defecto `postgres`) | No |
| `ADMIN_PASSWORD` | Contraseña del admin inicial | Sí |
| `ADMIN_USERNAME` | Usuario del admin inicial (por defecto `admin`) | No |
| `JWT_SECRET` | Clave de firma de los tokens, mínimo 32 caracteres | Sí |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos del frontend, separados por coma | No |
| `UPLOAD_DIR` | Carpeta de fotos (por defecto `uploads`) | No |
| `SEED_SAMPLE_PRODUCTS` | `true` carga productos de ejemplo | No |
| `SWAGGER_ENABLED` | `true` activa Swagger (apagado por defecto) | No |
| `VITE_API_URL` (frontend) | Dirección del backend | Sí |

En desarrollo estos valores se leen de `application-local.properties`, y en producción vendrían de variables de entorno. La aplicación **no arranca** si faltan los secretos.

## API

Documentación interactiva en `http://localhost:8080/swagger-ui.html` (activa solo en desarrollo).

**Pública**

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/products` | Listado paginado. Filtros: `category`, `brandId`, `q`, `minPrice`, `maxPrice`, `featured`, `page`, `size`, `sort` |
| GET | `/api/products/{slug}` | Detalle de un producto |
| GET | `/api/categories` | Categorías y subcategorías |
| GET | `/api/brands` | Marcas |
| POST | `/api/auth/login` | Devuelve un token JWT |

**Administración** (requiere `Authorization: Bearer <token>` y rol `ADMIN`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/admin/products` | Listado con inactivos. Filtros: `q`, `category`, `brandId`, `active` |
| GET / POST | `/api/admin/products`, `/api/admin/products/{id}` | Ver y crear |
| PUT / DELETE | `/api/admin/products/{id}` | Editar y eliminar |
| POST | `/api/admin/products/{id}/images` | Subir fotos (multipart) |
| PUT | `/api/admin/products/{id}/images/{imageId}/main` | Marcar foto principal |
| PUT | `/api/admin/products/{id}/images/order` | Reordenar la galería |
| DELETE | `/api/admin/products/{id}/images/{imageId}` | Eliminar una foto |
| POST / PUT / DELETE | `/api/admin/categories`, `/api/admin/brands` | CRUD de categorías y marcas |

## Seguridad

- Autenticación **stateless con JWT** firmado (HS256) con expiración. Contraseñas con **BCrypt**.
- Rutas `/api/admin/**` restringidas al rol `ADMIN`. Todo lo no declarado queda denegado por defecto.
- El token solo se envía a las rutas de administración.
- **CORS** limitado al origen del frontend.
- Subida de imágenes validada por tipo, tamaño (5 MB), cantidad (8 por producto) y por los **bytes reales** del archivo, no solo la extensión. El servidor genera el nombre del archivo.
- Secretos fuera del código, y Swagger apagado salvo que se active.
- Reglas de negocio en el servidor: nombres únicos, no se borra una categoría o marca en uso, solo dos niveles de categorías.

## Estructura

```
meowtech/
├── backend/
│   └── src/main/java/.../
│       ├── config/       Seguridad, JWT, CORS, OpenAPI, datos iniciales
│       ├── controller/   Endpoints REST
│       ├── service/      Lógica de negocio
│       ├── repository/   Acceso a datos y filtros dinámicos
│       ├── model/        Entidades JPA
│       ├── dto/          Objetos de entrada y salida
│       ├── mapper/       Entidad → DTO
│       └── exception/    Errores y manejo global
├── frontend/
│   └── src/
│       ├── api/          Llamadas al backend
│       ├── auth/         Sesión del administrador
│       ├── setup/        Cotizador "Mi setup"
│       ├── admin/        Piezas del panel (avisos, interruptores)
│       ├── components/   Componentes reutilizables
│       └── pages/        Páginas de la tienda y del panel
└── docs/
    └── screenshots/
```

## Decisiones de diseño

- **DTOs en lugar de entidades:** evita exponer campos internos y los bucles al serializar relaciones bidireccionales.
- **Filtros con `Specification`:** cada filtro es opcional y se combina con los demás en una sola consulta.
- **Slug generado por el servidor** a partir del nombre, siempre único.
- **Estado en la URL** (filtros, página y producto abierto): enlaces compartibles y botón "atrás" que funciona.
- **El cotizador vive en el navegador:** no requiere cuenta ni cambios en el backend.
- **Dinero con `BigDecimal` y centavos enteros** para evitar errores de redondeo.

## Próximos pasos

- Despliegue en línea con HTTPS.
- Almacenamiento de fotos en la nube (hoy se guardan en disco).
- Migraciones con Flyway (hoy Hibernate actualiza el esquema).
- Pruebas automatizadas.

## Autor

[Manuel Alejandro Mejia Lopez] · [github.com/AlejandroLopez555](https://github.com/AlejandroLopez555)