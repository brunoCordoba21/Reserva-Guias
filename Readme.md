
# 🎣 Sistema de Reservas para Guías de Pesca

Sistema web desarrollado como Proyecto Final de la carrera, orientado a la gestión de servicios de pesca y reservas de excursiones en Termas de Río Hondo y el Dique Frontal, Santiago del Estero, Argentina.

El objetivo es centralizar la información de clientes, guías, servicios y reservas, facilitando la administración y organización de las excursiones de pesca.

## 👥 Integrantes

- **Bruno Córdoba** — Desarrollo
- **Brenda Córdoba** — Desarrollo

## 🛠️ Tecnologías utilizadas

### Backend
- Node.js
- Express.js
- Prisma ORM
- MySQL
- JavaScript (ES Modules)

### Frontend
- HTML5
- CSS3
- JavaScript Vanilla
- Fetch API
- Font Awesome

### Herramientas
- Visual Studio Code
- Thunder Client
- Prisma CLI
- Git

## 🏗️ Arquitectura del proyecto

El backend utiliza una arquitectura por capas, separando responsabilidades para facilitar el mantenimiento y la escalabilidad.

- **Routes:** definen los endpoints de la API.
- **Controllers:** reciben las solicitudes HTTP y devuelven respuestas.
- **Services:** contienen las validaciones y reglas de negocio.
- **Repositories:** administran el acceso a la base de datos.
- **Prisma:** permite interactuar con MySQL mediante un ORM.

### Estructura de carpetas

```text
03-Reserva-Guia/
│
├── generated/
│   └── prisma/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── public/
│   ├── index.html
│   ├── pages/
│   │   └── admin.html
│   ├── css/
│   │   ├── termas.css
│   │   └── admin.css
│   ├── js/
│   │   └── admin.js
│   └── img/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── db.js
│   └── index.js
│
├── scripts/
├── .env
├── .gitignore
├── package.json
└── prisma7.config.ts
```

## 🗄️ Base de datos

Se utiliza MySQL como sistema de gestión de base de datos y Prisma ORM para administrar las entidades y sus relaciones.

**Nombre de la base de datos:** `reservas_pesca`

El modelo de datos está compuesto por 18 entidades:

1. Permiso
2. Rol
3. RolPermiso
4. Usuario
5. UsuarioRol
6. Domicilio
7. Administrador
8. Guia
9. Cliente
10. Disponibilidad
11. ExcursionProgramada
12. Servicio
13. Reserva
14. HistorialReservas
15. MedioPago
16. Pago
17. DetallePago
18. GuiaServicio

### Relaciones principales

- Los usuarios pueden tener distintos roles mediante UsuarioRol.
- Los roles se relacionan con los permisos mediante RolPermiso.
- Los usuarios pueden contar con perfiles de administrador, guía o cliente.
- Los guías pueden ofrecer distintos servicios.
- GuiaServicio relaciona los guías con los servicios.
- Las reservas relacionan clientes, guías y excursiones.
- Los pagos y sus detalles permiten representar la información económica de las reservas.

## 👤 Roles del sistema

El sistema contempla tres tipos de usuarios:

### Administrador (ADMIN)
- Gestionar guías.
- Gestionar servicios.
- Gestionar clientes.
- Gestionar administradores.
- Administrar la información general del sistema.

### Guía (GUIA)
- Contar con un usuario y perfil propio.
- Tener información personal y profesional registrada.
- Asociarse a los servicios que ofrece.

### Cliente (CLIENTE)
- Contar con una cuenta propia.
- Consultar los servicios disponibles.
- Consultar los guías asociados a cada servicio.
- Gestionar sus reservas.

## 🔌 API REST

El backend dispone de endpoints organizados por recurso.

### Servicios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/servicios` | Obtener todos los servicios |
| GET | `/api/servicios/:id` | Obtener un servicio |
| POST | `/api/servicios` | Crear un servicio |
| PUT | `/api/servicios/:id` | Actualizar un servicio |
| DELETE | `/api/servicios/:id` | Eliminar un servicio |

Campos principales:
- `nombre_servicio`
- `descripcion`
- `duracion`
- `precio`
- `estado`

Los estados permitidos son `ACTIVO` e `INACTIVO`.

### Guías

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/guias` | Obtener todos los guías |
| GET | `/api/guias/:id` | Obtener un guía |
| POST | `/api/guias` | Crear un guía |
| PUT | `/api/guias/:id` | Actualizar un guía |
| DELETE | `/api/guias/:id` | Eliminar un guía |

Al crear un guía, el backend genera automáticamente:
- Su usuario.
- La asignación del rol GUIA.
- Su perfil de guía.

Campos principales:
- `nombre`
- `apellido`
- `dni`
- `correo_electronico`
- `contrasena`
- `telefono`
- `experiencia`
- `especialidad`
- `matricula`
- `tarifa_base`
- `descripcion`

### Clientes

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/clientes` | Obtener todos los clientes |
| GET | `/api/clientes/:id` | Obtener un cliente |
| POST | `/api/clientes` | Crear un cliente |
| PUT | `/api/clientes/:id` | Actualizar un cliente |
| DELETE | `/api/clientes/:id` | Eliminar un cliente |

### Administradores

Se dispone de operaciones CRUD para la gestión de administradores.

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión |

El inicio de sesión contempla la identificación del rol del usuario para determinar el tipo de panel correspondiente.

## 🖥️ Interfaz de usuario

El frontend se desarrolla utilizando HTML, CSS y JavaScript Vanilla, consumiendo los endpoints del backend mediante Fetch API.

### Página principal

Se desarrolló una página de presentación que incluye:

- Barra de navegación.
- Sección principal de bienvenida.
- Información sobre la pesca en Termas de Río Hondo.
- Galería de imágenes.
- Información sobre especies y modalidades de pesca.
- Sección de contacto y acceso a reservas.

Se utiliza una paleta de colores basada en negro, blanco y amarillo/dorado.

### Panel de administración

Se desarrolló una interfaz administrativa con:

- Menú lateral de navegación.
- Inicio con contadores generales.
- Sección de guías.
- Sección de servicios.
- Sección de clientes.
- Sección de administradores.

El panel permite navegar entre las diferentes secciones sin recargar la página.

Actualmente se conectaron las operaciones de consulta, creación, edición y eliminación de servicios y guías mediante Fetch API.

## 🧪 Pruebas realizadas

Se utilizó Thunder Client para verificar el funcionamiento de los endpoints.

Se realizaron pruebas de:

- Consulta de registros mediante GET.
- Consulta individual por identificador.
- Creación de registros mediante POST.
- Actualización mediante PUT.
- Eliminación mediante DELETE.
- Validaciones de datos obligatorios.
- Validaciones de precios, duración y estados.
- Creación relacionada de usuarios y perfiles de guías.

También se verificó la conexión entre el frontend y el backend para las secciones de servicios y guías del panel administrador.

## ⚙️ Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

### 2. Ingresar al proyecto

```bash
cd 03-Reserva-Guia
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="mysql://USUARIO:CONTRASENA@localhost:3306/reservas_pesca"
```

Reemplazar los datos de conexión por las credenciales correspondientes al entorno local.

### 5. Configurar Prisma

Generar el cliente:

```bash
npx prisma generate
```

Aplicar las migraciones existentes en una base de datos nueva:

```bash
npx prisma migrate deploy
```

### 6. Ejecutar el servidor

```bash
npm run dev
```

El servidor estará disponible en:

`http://localhost:3000`

Página principal:

`http://localhost:3000/`

Panel administrador:

`http://localhost:3000/pages/admin.html`

## 🚧 Estado actual del proyecto

El proyecto se encuentra en desarrollo.

### Implementado

- Diseño y creación de la base de datos con 18 entidades.
- Configuración de Prisma ORM y MySQL.
- Arquitectura por capas en el backend.
- CRUD de servicios.
- CRUD de guías.
- CRUD de clientes.
- CRUD de administradores.
- Endpoint de inicio de sesión.
- Manejo de roles ADMIN, GUIA y CLIENTE.
- Página principal del sistema.
- Diseño del panel administrador.
- Conexión del panel con los CRUD de servicios y guías.
- Pruebas de endpoints mediante Thunder Client.

### Pendiente de completar

- Finalizar la conexión visual de los CRUD de clientes y administradores.
- Completar el formulario de inicio de sesión.
- Implementar la redirección según el rol del usuario.
- Desarrollar los paneles de cliente y guía.
- Completar la consulta de guías según los servicios ofrecidos.
- Implementar el flujo de reservas.
- Completar la gestión de disponibilidad y horarios.
- Mejorar la seguridad de autenticación y protección de rutas.
- Completar las pruebas integrales del sistema.

## 🎯 Objetivo final

Desarrollar una aplicación web que permita organizar y gestionar excursiones de pesca, conectando clientes con guías mediante servicios disponibles y un sistema centralizado de reservas.

El proyecto busca facilitar la administración de la actividad, mejorar la organización de los guías y ofrecer a los clientes una forma sencilla de consultar y contratar excursiones de pesca.

---

**Proyecto Final — Sistema de Reservas para Guías de Pesca**

Desarrollado por Bruno Córdoba y Brenda Córdoba.
