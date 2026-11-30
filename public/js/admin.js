
const API_SERVICIOS = "/api/servicios";

// =====================================
// NAVEGACIÓN DEL PANEL
// =====================================

const botonesMenu = document.querySelectorAll(".menu-item");
const secciones = document.querySelectorAll(".seccion");

botonesMenu.forEach((boton) => {
    boton.addEventListener("click", () => {
        botonesMenu.forEach((item) => item.classList.remove("activo"));
        secciones.forEach((seccion) => seccion.classList.remove("activa"));

        boton.classList.add("activo");

        const nombreSeccion = boton.dataset.seccion;
        document.getElementById(nombreSeccion).classList.add("activa");
    });
});

// =====================================
// SERVICIOS
// =====================================

const tablaServicios = document.getElementById("tablaServicios");
const btnNuevoServicio = document.getElementById("btnNuevoServicio");

let servicios = [];

// Obtener servicios del backend
async function cargarServicios() {
    try {
        const respuesta = await fetch(API_SERVICIOS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los servicios");
        }

        servicios = await respuesta.json();

        mostrarServicios();
        actualizarTotalServicios();

    } catch (error) {
        console.error(error);
        alert("Error al cargar los servicios");
    }
}

// Mostrar servicios en la tabla
function mostrarServicios() {
    tablaServicios.innerHTML = "";

    servicios.forEach((servicio) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${servicio.id_servicio}</td>
            <td>${servicio.nombre_servicio}</td>
            <td>${servicio.descripcion || "-"}</td>
            <td>${servicio.duracion ?? "-"}</td>
            <td>$${Number(servicio.precio).toLocaleString("es-AR")}</td>
            <td>${servicio.estado}</td>
            <td>
                <button class="btn-editar"
                    onclick="editarServicio(${servicio.id_servicio})">
                    Editar
                </button>

                <button class="btn-eliminar"
                    onclick="eliminarServicio(${servicio.id_servicio})">
                    Eliminar
                </button>
            </td>
        `;

        tablaServicios.appendChild(fila);
    });
}

// Actualizar contador del inicio
function actualizarTotalServicios() {
    const contador = document.getElementById("totalServicios");

    if (contador) {
        contador.textContent = servicios.length;
    }
}

// Crear servicio
btnNuevoServicio.addEventListener("click", async () => {
    const nombre = prompt("Nombre del servicio:");

    if (nombre === null) return;

    const nombre_servicio = nombre.trim();

    if (!nombre_servicio) {
        alert("El nombre es obligatorio");
        return;
    }

    const descripcion = prompt("Descripción del servicio:") ?? "";
    const duracionTexto = prompt("Duración en horas (dejar vacío si no corresponde):");

    if (duracionTexto === null) return;

    const precioTexto = prompt("Precio del servicio:");

    if (precioTexto === null) return;

    const estado = prompt("Estado: ACTIVO o INACTIVO", "ACTIVO");

    if (estado === null) return;

    const duracion = duracionTexto.trim() === ""
        ? null
        : Number(duracionTexto);

    const precio = Number(precioTexto);

    const datos = {
        nombre_servicio,
        descripcion: descripcion.trim(),
        duracion,
        precio,
        estado: estado.trim().toUpperCase()
    };

    if (
        !Number.isFinite(precio) ||
        precio < 0 ||
        (duracion !== null &&
            (!Number.isInteger(duracion) || duracion <= 0)) ||
        !["ACTIVO", "INACTIVO"].includes(datos.estado)
    ) {
        alert("Revisá el precio, la duración y el estado ingresados.");
        return;
    }

    try {
        const respuesta = await fetch(API_SERVICIOS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo crear el servicio");
        }

        alert("Servicio creado correctamente");
        cargarServicios();

    } catch (error) {
        alert(error.message);
    }
});

// Editar servicio
window.editarServicio = async (id) => {
    const servicio = servicios.find(
        (item) => item.id_servicio === id
    );

    if (!servicio) return;

    const nombre = prompt("Nombre del servicio:", servicio.nombre_servicio);

    if (nombre === null) return;

    const nombre_servicio = nombre.trim();

    if (!nombre_servicio) {
        alert("El nombre es obligatorio");
        return;
    }

    const descripcion = prompt(
        "Descripción:",
        servicio.descripcion || ""
    );

    if (descripcion === null) return;

    const duracionTexto = prompt(
        "Duración en horas (vacío si no corresponde):",
        servicio.duracion ?? ""
    );

    if (duracionTexto === null) return;

    const precioTexto = prompt("Precio:", servicio.precio);

    if (precioTexto === null) return;

    const estado = prompt(
        "Estado: ACTIVO o INACTIVO",
        servicio.estado
    );

    if (estado === null) return;

    const duracion = duracionTexto.trim() === ""
        ? null
        : Number(duracionTexto);

    const precio = Number(precioTexto);

    const datos = {
        nombre_servicio,
        descripcion: descripcion.trim(),
        duracion,
        precio,
        estado: estado.trim().toUpperCase()
    };

    if (
        !Number.isFinite(precio) ||
        precio < 0 ||
        (duracion !== null &&
            (!Number.isInteger(duracion) || duracion <= 0)) ||
        !["ACTIVO", "INACTIVO"].includes(datos.estado)
    ) {
        alert("Revisá el precio, la duración y el estado ingresados.");
        return;
    }

    try {
        const respuesta = await fetch(`${API_SERVICIOS}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo actualizar");
        }

        alert("Servicio actualizado correctamente");
        cargarServicios();

    } catch (error) {
        alert(error.message);
    }
};

// Eliminar servicio
window.eliminarServicio = async (id) => {
    const confirmar = confirm(
        "¿Estás seguro de eliminar este servicio?"
    );

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_SERVICIOS}/${id}`, {
            method: "DELETE"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo eliminar");
        }

        alert("Servicio eliminado correctamente");
        cargarServicios();

    } catch (error) {
        alert(error.message);
    }
};

// =====================================
// INICIO
// =====================================

cargarServicios();


// =====================================
// CRUD DE GUIAS
// =====================================

const API_GUIAS = "/api/guias";

const tablaGuias = document.getElementById("tablaGuias");
const btnNuevoGuia = document.getElementById("btnNuevoGuia");

let guias = [];

// Obtener guias
async function cargarGuias() {
    try {
        const respuesta = await fetch(API_GUIAS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los guias");
        }

        guias = await respuesta.json();

        mostrarGuias();
        actualizarTotalGuias();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Mostrar guias en la tabla
function mostrarGuias() {
    tablaGuias.innerHTML = "";

    guias.forEach((guia) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${guia.id_guia}</td>
            <td>${guia.nombre}</td>
            <td>${guia.apellido}</td>
            <td>${guia.dni}</td>
            <td>${guia.telefono || "-"}</td>
            <td>
                <button class="btn-editar"
                    onclick="editarGuia(${guia.id_guia})">
                    Editar
                </button>

                <button class="btn-eliminar"
                    onclick="eliminarGuia(${guia.id_guia})">
                    Eliminar
                </button>
            </td>
        `;

        tablaGuias.appendChild(fila);
    });
}

// Actualizar contador
function actualizarTotalGuias() {
    const contador = document.getElementById("totalGuias");

    if (contador) {
        contador.textContent = guias.length;
    }
}

// Crear guia
btnNuevoGuia.addEventListener("click", async () => {

    const nombre = prompt("Nombre del guia:");
    if (nombre === null) return;

    const apellido = prompt("Apellido:");
    if (apellido === null) return;

    const dni = prompt("DNI:");
    if (dni === null) return;

    const correo_electronico = prompt("Correo electronico:");
    if (correo_electronico === null) return;

    const contrasena = prompt("Contraseña:");
    if (contrasena === null) return;

    const telefono = prompt("Telefono (opcional):");
    if (telefono === null) return;

    const experienciaTexto = prompt("Años de experiencia (opcional):");
    if (experienciaTexto === null) return;

    const especialidad = prompt("Especialidad (opcional):");
    if (especialidad === null) return;

    const matricula = prompt("Matricula (opcional):");
    if (matricula === null) return;

    const tarifaTexto = prompt("Tarifa base (opcional):");
    if (tarifaTexto === null) return;

    const descripcion = prompt("Descripcion (opcional):");
    if (descripcion === null) return;

    const experiencia = experienciaTexto.trim() === ""
        ? null
        : Number(experienciaTexto);

    const tarifa_base = tarifaTexto.trim() === ""
        ? null
        : Number(tarifaTexto);

    if (
        experiencia !== null &&
        (!Number.isInteger(experiencia) || experiencia < 0)
    ) {
        alert("La experiencia debe ser un número entero no negativo");
        return;
    }

    if (
        tarifa_base !== null &&
        (!Number.isFinite(tarifa_base) || tarifa_base < 0)
    ) {
        alert("La tarifa debe ser un número válido no negativo");
        return;
    }

    const datos = {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
        correo_electronico: correo_electronico.trim(),
        contrasena: contrasena.trim(),
        telefono: telefono.trim() || null,
        experiencia,
        especialidad: especialidad.trim() || null,
        matricula: matricula.trim() || null,
        tarifa_base,
        descripcion: descripcion.trim() || null
    };

    if (
        !datos.nombre ||
        !datos.apellido ||
        !datos.dni ||
        !datos.correo_electronico ||
        !datos.contrasena
    ) {
        alert("Nombre, apellido, DNI, correo y contraseña son obligatorios");
        return;
    }

    try {
        const respuesta = await fetch(API_GUIAS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo crear el guia");
        }

        alert("Guia creado correctamente");
        cargarGuias();

    } catch (error) {
        alert(error.message);
    }
});

// Editar guia
window.editarGuia = async (id) => {

    const guia = guias.find(
        (item) => item.id_guia === id
    );

    if (!guia) return;

    const nombre = prompt("Nombre:", guia.nombre);
    if (nombre === null) return;

    const apellido = prompt("Apellido:", guia.apellido);
    if (apellido === null) return;

    const dni = prompt("DNI:", guia.dni);
    if (dni === null) return;

    const telefono = prompt("Telefono:", guia.telefono || "");
    if (telefono === null) return;

    const experienciaTexto = prompt(
        "Años de experiencia:",
        guia.experiencia ?? ""
    );
    if (experienciaTexto === null) return;

    const especialidad = prompt(
        "Especialidad:",
        guia.especialidad || ""
    );
    if (especialidad === null) return;

    const matricula = prompt(
        "Matricula:",
        guia.matricula || ""
    );
    if (matricula === null) return;

    const tarifaTexto = prompt(
        "Tarifa base:",
        guia.tarifa_base ?? ""
    );
    if (tarifaTexto === null) return;

    const descripcion = prompt(
        "Descripcion:",
        guia.descripcion || ""
    );
    if (descripcion === null) return;

    const estado = prompt(
        "Estado: ACTIVO o INACTIVO",
        guia.estado
    );
    if (estado === null) return;

    const experiencia = experienciaTexto.trim() === ""
        ? null
        : Number(experienciaTexto);

    const tarifa_base = tarifaTexto.trim() === ""
        ? null
        : Number(tarifaTexto);

    const datos = {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
        telefono: telefono.trim() || null,
        experiencia,
        especialidad: especialidad.trim() || null,
        matricula: matricula.trim() || null,
        tarifa_base,
        descripcion: descripcion.trim() || null,
        estado: estado.trim().toUpperCase()
    };

    if (
        !datos.nombre ||
        !datos.apellido ||
        !datos.dni ||
        (experiencia !== null &&
            (!Number.isInteger(experiencia) || experiencia < 0)) ||
        (tarifa_base !== null &&
            (!Number.isFinite(tarifa_base) || tarifa_base < 0)) ||
        !["ACTIVO", "INACTIVO"].includes(datos.estado)
    ) {
        alert("Revisá los datos ingresados");
        return;
    }

    try {
        const respuesta = await fetch(`${API_GUIAS}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo actualizar el guia");
        }

        alert("Guia actualizado correctamente");
        cargarGuias();

    } catch (error) {
        alert(error.message);
    }
};

// Eliminar guia
window.eliminarGuia = async (id) => {

    const confirmar = confirm(
        "¿Estas seguro de eliminar este guia?"
    );

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_GUIAS}/${id}`, {
            method: "DELETE"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo eliminar el guia");
        }

        alert("Guia eliminado correctamente");
        cargarGuias();

    } catch (error) {
        alert(error.message);
    }
};

// Cargar guias al iniciar
cargarGuias();
