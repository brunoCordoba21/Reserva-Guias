🎣 Pesca Termas
Documentación técnica y estado del proyecto
Proyecto académico: Sistema de Reservas para Guías de Pesca
Integrantes: Bruno Córdoba y Brenda Córdoba
Estado: En desarrollo
Zona de referencia: Dique Frontal, Termas de Río Hondo, Santiago
del Estero

📌 1. Descripción general
El proyecto consiste en desarrollar un sistema web para gestionar y
reservar excursiones de pesca con guías en la zona del Dique Frontal de
Termas de Río Hondo.

El sistema busca conectar a los clientes con los guías de pesca.
Permitirá consultar servicios, conocer qué guías ofrecen cada modalidad,
revisar excursiones disponibles y realizar reservas.

También cuenta con un panel administrativo para gestionar la información
general del sistema.

Los principales tipos de usuarios son:
- Administrador: gestiona los datos y recursos del sistema.
- Guía: representa al profesional que ofrece excursiones de pesca.
- Cliente: consulta servicios, guías y realiza reservas.
🧰 2. Tecnologías utilizadas
  Tecnología       Utilización
  Node.js          Entorno de ejecución del backend
Express.js       Desarrollo de la API REST
Prisma ORM       Acceso y gestión de la base de datos
MySQL            Sistema gestor de base de datos
HTML5            Estructura del frontend
CSS3             Diseño visual y estilos
JavaScript       Lógica del frontend y consumo de la API
Fetch API        Comunicación entre frontend y backend
Thunder Client   Prueba de endpoints

El frontend se desarrolla con JavaScript vanilla, sin utilizar
frameworks como React o Angular.
🏗️ 3. Arquitectura del sistema
El backend se organiza separando responsabilidades en diferentes
carpetas.
src/
├── controllers/
├── services/
├── repositories/
├── routes/
├── middlewares/
├── config/
└── index.js

prisma/
├── schema.prisma
└── migrations/

public/
├── css/
├── js/
├── img/
├── pages/
└── index.html
Responsabilidades
- Routes: definen los endpoints y conectan las solicitudes HTTP
  con los controladores.
- Controllers: reciben las solicitudes, obtienen los datos
  necesarios y devuelven respuestas HTTP.
- Services: contienen las reglas de negocio y las validaciones del
  sistema.
- Repositories: realizan las operaciones de acceso a la base de
  datos utilizando Prisma.
- Middlewares: permiten centralizar tareas que se ejecutan durante
  el procesamiento de las solicitudes.
- Config: contiene configuraciones de la aplicación.
- Public: contiene los archivos del frontend.
La separación en capas permite organizar el código y facilita el
mantenimiento y la ampliación del sistema.
🗄️ 4. Base de datos
La base de datos se desarrolla utilizando MySQL y Prisma ORM.

Actualmente, el esquema contempla 18 modelos:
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
4.1. Usuarios y roles
La tabla Usuario funciona como entidad base para las cuentas del
sistema.

Las tablas Rol y UsuarioRol permiten asociar roles a los usuarios.
Los roles principales son:
- ADMIN
- GUIA
- CLIENTE
Las tablas Administrador, Guia y Cliente contienen la información
específica de cada tipo de perfil.

La intención es que cada persona tenga un usuario asociado a su perfil
correspondiente.
4.2. Servicios
La tabla Servicio representa las modalidades de pesca ofrecidas por el
sistema.

Entre los servicios contemplados se encuentran:
- Bait Casting
- Fly Casting
- Trolling
- Pesca variada
- Deriva
Entre sus datos se encuentran el nombre, la descripción, la duración
mínima y máxima en horas, el precio y el estado.

Los servicios pueden estar ACTIVOS o INACTIVOS.
4.3. Relación entre guías y servicios
La tabla GuiaServicio permite relacionar guías con los servicios que
ofrecen.

Esta relación es importante porque un guía puede ofrecer varias
modalidades y un servicio puede ser ofrecido por diferentes guías.

Por ejemplo:
- Lucas puede ofrecer Bait Casting y Trolling.
- Matías puede ofrecer Fly Casting y Pesca variada.
Cuando un cliente selecciona un servicio, el sistema puede consultar qué
guías lo ofrecen.
4.4. Disponibilidad
La tabla Disponibilidad representa los días y horarios habituales en
los que un guía puede trabajar.

Sus campos principales son:
- id_disponibilidad
- id_guia
- dia_semana
- hora_inicio
- hora_fin
- estado
Cada registro representa un día semanal de disponibilidad de un guía.

Ejemplo:

  Guía     Día         Horario
  Lucas    LUNES       08:30--18:30
Lucas    MARTES      08:30--18:30
Lucas    MIÉRCOLES   08:30--18:30
Matías   LUNES       08:30--18:30

La disponibilidad es recurrente: representa la planificación semanal y
no una salida con fecha concreta.

Se decidió que un guía no debe tener dos registros para el mismo día de
la semana. La validación de duplicados está contemplada en el backend.
Queda pendiente verificar o incorporar una restricción única en la base
de datos para reforzar esta regla.
4.5. Excursión programada
La tabla ExcursionProgramada representa una salida concreta.

A diferencia de Disponibilidad, contiene una fecha determinada y se
relaciona con un servicio y una disponibilidad.

Sus datos contemplan:
- Servicio.
- Disponibilidad del guía.
- Fecha de la excursión.
- Hora de inicio.
- Hora de finalización.
- Estado.
Ejemplo: Lucas tiene disponibilidad los lunes. Se puede programar una
excursión de Bait Casting para un lunes específico.

La disponibilidad indica cuándo puede trabajar el guía; la excursión
programada indica cuándo se realizará una salida concreta.

Estado: modelo contemplado en Prisma. La lógica del backend y su
interfaz administrativa están pendientes de desarrollo.
4.6. Reservas
La tabla Reserva representa la solicitud de un cliente para participar
de una excursión programada.

Contempla la relación con el cliente, el usuario y la excursión
programada, además de la cantidad de personas y el estado de la reserva.

El estado inicial previsto es PENDIENTE.

Estado: modelo contemplado en Prisma. El flujo completo de creación
y gestión de reservas todavía debe implementarse y probarse.
4.7. Pagos e historial
El esquema contempla las siguientes entidades:
- HistorialReservas: registra los cambios relacionados con las
  reservas.
- MedioPago: representa los medios de pago.
- Pago: almacena los pagos.
- DetallePago: permite representar información asociada a los pagos.
Estas entidades forman parte del diseño de la base de datos, pero no
deben considerarse funcionalidades terminadas hasta implementar y probar
sus operaciones.
⚙️ 5. Funcionalidades implementadas
5.1. Gestión de servicios
Se desarrollaron operaciones CRUD para los servicios:
- Obtener todos.
- Obtener por ID.
- Crear.
- Actualizar.
- Desactivar.
También se contempla el cambio entre estados ACTIVO e INACTIVO.
5.2. Gestión de guías
Se desarrollaron operaciones para:
- Obtener todos los guías.
- Obtener un guía por ID.
- Crear un guía.
- Actualizar un guía.
- Desactivar un guía.
Al crear un guía, también se contempla la creación de su usuario
asociado.

Se trabaja con información como nombre, apellido, DNI, teléfono,
experiencia, especialidad, matrícula, tarifa base y descripción.
5.3. Gestión de clientes
Se desarrollaron operaciones para:
- Obtener clientes.
- Consultar un cliente por ID.
- Crear clientes.
- Actualizar clientes.
La creación del cliente contempla también la creación de su usuario
asociado.
5.4. Gestión de administradores
Se desarrollaron operaciones para la gestión de administradores,
incluyendo la creación de su usuario asociado y su perfil
administrativo.
5.5. Inicio de sesión
Se implementó el endpoint:

POST /api/auth/login

El inicio de sesión recibe correo electrónico y contraseña.

El backend compara los datos recibidos con los almacenados y devuelve
información del usuario, sus roles, sus paneles disponibles y su perfil.

Por el momento, el sistema utiliza comparación directa de contraseñas
como decisión temporal para la demostración académica.

No se implementaron todavía contraseñas hasheadas ni autenticación
mediante JWT.
5.6. Asignación de servicios a guías
Se implementó la relación entre guías y servicios.

Endpoint utilizado para asignar servicios:

POST /api/guias/:id/servicios

Ejemplo de cuerpo JSON:
{
  "servicios": [1, 2, 4]
}
También se implementó la consulta de guías por servicio:

GET /api/guias/servicio/:idServicio

Esto permite obtener los guías que ofrecen una modalidad determinada.
5.7. Gestión de disponibilidades
Se desarrolló el CRUD de disponibilidades.

  Método   Endpoint                      Función
  GET      /api/disponibilidades       Obtener todas
GET      /api/disponibilidades/:id   Obtener por ID
POST     /api/disponibilidades       Crear
PUT      /api/disponibilidades/:id   Actualizar
DELETE   /api/disponibilidades/:id   Desactivar

Las validaciones contemplan:
- Días de la semana permitidos.
- Formato de las horas.
- Hora de inicio anterior a la hora de finalización.
- Existencia de un guía activo.
- Estados permitidos.
- Evitar disponibilidades duplicadas para el mismo guía y día.
La operación DELETE realiza una desactivación lógica, cambiando el
estado a INACTIVO.
🖥️ 6. Frontend implementado
El sistema cuenta con una página principal y paneles de gestión.
6.1. Página principal
La página principal utiliza la identidad visual Pesca Termas.

Incluye:
- Barra de navegación.
- Presentación del servicio.
- Información sobre las excursiones.
- Imágenes relacionadas con la pesca.
- Acceso al inicio de sesión y a las reservas.
6.2. Panel de administrador
Se desarrolló un panel administrativo con navegación lateral y secciones
de gestión.

Secciones contempladas:
- Inicio.
- Guías.
- Servicios.
- Clientes.
- Administradores.
- Disponibilidades.
Se utilizan tablas para mostrar los registros y formularios modales para
realizar operaciones.

Para las disponibilidades se incorporó:
- Tabla de disponibilidades.
- Selección de guía.
- Selección de día.
- Horario de inicio y finalización.
- Estado.
- Edición.
- Activación y desactivación.
El frontend consume los endpoints del backend utilizando Fetch API.
6.3. Panel del cliente
Se trabajó el flujo inicial de consulta:
1. El cliente inicia sesión.
2. Consulta los servicios activos.
3. Selecciona un servicio.
4. El sistema consulta los guías que ofrecen ese servicio.
El siguiente paso será mostrar las excursiones disponibles por fecha,
una vez implementada la programación de excursiones.
📏 7. Reglas de negocio definidas
Las reglas que deben respetarse durante el desarrollo son:
1. Un guía puede ofrecer varios servicios.
2. Un servicio puede ser ofrecido por varios guías.
3. Un guía tiene una disponibilidad semanal por cada día.
4. Una disponibilidad puede activarse o desactivarse.
5. Una excursión programada debe corresponder a un servicio ofrecido
   por el guía.
6. El guía debe tener disponibilidad para el día de la excursión.
7. El horario de la excursión debe estar dentro del horario disponible
   del guía.
8. Un guía no puede tener dos excursiones el mismo día, aunque
   correspondan a servicios diferentes.
9. No se deben programar excursiones en fechas pasadas.
10. Una reserva debe estar asociada a una excursión programada.
11. La capacidad máxima de la embarcación es de cuatro personas,
    incluyendo al guía; por lo tanto, una reserva admite hasta tres
    clientes.
El horario general previsto para las excursiones es de 08:30 a 18:30.

Las reglas deben validarse principalmente en el backend. El frontend
puede ayudar a evitar errores, pero no reemplaza las validaciones del
servidor.
🚀 8. Configuración y ejecución
El proyecto utiliza Node.js, Express, Prisma y MySQL.

El servidor se ejecuta desde el punto de entrada:

src/index.js

La aplicación utiliza el puerto 3000 y sirve los archivos estáticos
desde la carpeta public.

El endpoint de comprobación de la API es:

GET /api

Respuesta esperada:

API de Reservas de Pesca funcionando correctamente

Las rutas principales montadas actualmente incluyen:
app.use("/api/servicios", servicioRoutes);
app.use("/api/guias", guiaRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/administradores", administradorRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/disponibilidades", disponibilidadRoutes);
El archivo .env contiene la configuración de conexión a la base de
datos mediante DATABASE_URL. No se deben compartir sus credenciales.
📊 9. Estado actual del proyecto
✅ Implementado y trabajado
- [x] Configuración inicial de Node.js y Express.
- [x] Conexión de Prisma con MySQL.
- [x] Modelado de la base de datos.
- [x] Gestión de servicios.
- [x] Gestión de guías.
- [x] Gestión de clientes.
- [x] Gestión de administradores.
- [x] Inicio de sesión.
- [x] Roles de usuario.
- [x] Asignación de servicios a guías.
- [x] Consulta de guías por servicio.
- [x] CRUD de disponibilidades.
- [x] Validaciones de disponibilidades.
- [x] Interfaz administrativa para disponibilidades.
- [x] Pruebas de operaciones del backend con Thunder Client.
⏳ Pendiente de desarrollo o verificación
- [ ] Verificar e incorporar la restricción única de guía y día en
  Disponibilidad.
- [ ] Backend de ExcursionProgramada.
- [ ] Validaciones para programar excursiones.
- [ ] Pruebas de ExcursionProgramada con Thunder Client.
- [ ] Interfaz administrativa para excursiones programadas.
- [ ] Consulta de excursiones disponibles desde el panel del cliente.
- [ ] Creación de reservas.
- [ ] Validación de capacidad y disponibilidad al reservar.
- [ ] Cancelación de reservas.
- [ ] Historial de reservas.
- [ ] Gestión de pagos, si forma parte del alcance final.
- [ ] Completar y probar el panel del guía.
- [ ] Pruebas integrales del flujo completo.
🧭 10. Próximos pasos
El orden previsto de desarrollo es:
Etapa 1: Excursiones programadas
Desarrollar controlador, servicio, repositorio y rutas. Implementar las
validaciones de fechas, horarios, servicios y disponibilidad de guías.
Etapa 2: Interfaz administrativa de excursiones
Permitir que el administrador programe y gestione las salidas.
Etapa 3: Consulta de excursiones por parte del cliente
Después de elegir un servicio y un guía, mostrar las fechas y horarios
disponibles.
Etapa 4: Reservas
Permitir que el cliente reserve una excursión, respetando la capacidad
de la embarcación y las reglas del sistema.
Etapa 5: Historial y pagos
Completar la gestión posterior a la reserva, según el alcance definitivo
del proyecto.
📝 11. Decisiones técnicas importantes
- Se mantiene Usuario como entidad base de las cuentas.
- Los perfiles de administrador, guía y cliente se vinculan con
  Usuario.
- Se utiliza una arquitectura separada en rutas, controladores,
  servicios y repositorios.
- Se utiliza JavaScript vanilla en el frontend.
- Se mantiene la gestión de estados ACTIVO e INACTIVO para evitar
  eliminar registros que puedan estar relacionados con otras
  entidades.
- Disponibilidad representa una planificación semanal recurrente.
- ExcursionProgramada representa una salida con fecha concreta.
- Reserva representa la participación de un cliente en una excursión
  programada.
- Las validaciones importantes se implementan en el backend.
- Las funcionalidades se desarrollan y prueban por etapas, antes de
  integrarlas.
🎯 12. Situación general
El proyecto ya cuenta con una base importante: estructura del backend,
base de datos, gestión de usuarios y perfiles, servicios, asignación de
servicios a guías y disponibilidad semanal.

Actualmente, el desarrollo se encuentra en la transición entre la
gestión de disponibilidades y la programación de excursiones concretas.

El próximo objetivo es implementar ExcursionProgramada, porque
constituye el vínculo necesario entre la disponibilidad de los guías y
las futuras reservas de los clientes.
