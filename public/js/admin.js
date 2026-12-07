const API_SERVICIOS = "/api/servicios";
const API_GUIAS = "/api/guias";
const API_CLIENTES = "/api/clientes";
const API_DISPONIBILIDADES = "/api/disponibilidades";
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
// VARIABLES GENERALES
// =====================================

let servicios = [];
let guias = [];
let clientes = [];
let disponibilidades = [];

const tablaServicios = document.getElementById("tablaServicios");
const tablaGuias = document.getElementById("tablaGuias");
const tablaClientes = document.getElementById("tablaClientes");

const btnNuevoServicio = document.getElementById("btnNuevoServicio");
const btnNuevoGuia = document.getElementById("btnNuevoGuia");
const btnNuevoCliente = document.getElementById("btnNuevoCliente");

// =====================================
// FUNCIONES GENERALES
// =====================================

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

async function enviarDatos(url, metodo, datos) {

    const respuesta = await fetch(url, {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || "No se pudo completar la operación"
        );
    }

    return resultado;
}

// =====================================
// MODAL GENERAL PARA FORMULARIOS
// =====================================

function abrirModal(titulo, campos, registro, guardar) {

    document.getElementById("modalFormulario")?.remove();

    const camposHTML = campos.map((campo) => {

        const valor = registro
            ? registro[campo.nombre]
            : (campo.defecto ?? "");

        if (campo.tipo === "select") {
            return `
                <div class="campo-modal">
                    <label for="${campo.nombre}">${campo.etiqueta}</label>

                    <select
                        id="${campo.nombre}"
                        name="${campo.nombre}"
                        ${campo.obligatorio ? "required" : ""}
                    >
                        ${campo.opciones.map((opcion) => `
                            <option
                                value="${opcion}"
                                ${valor === opcion ? "selected" : ""}
                            >
                                ${opcion}
                            </option>
                        `).join("")}
                    </select>
                </div>
            `;
        }

        return `
            <div class="campo-modal ${campo.anchoCompleto ? "campo-completo" : ""}">
                <label for="${campo.nombre}">${campo.etiqueta}</label>

                <input
                    type="${campo.tipo || "text"}"
                    id="${campo.nombre}"
                    name="${campo.nombre}"
                    value="${escaparHTML(valor)}"
                    placeholder="${campo.placeholder || ""}"
                    ${campo.obligatorio ? "required" : ""}
                    ${campo.min !== undefined ? `min="${campo.min}"` : ""}
                    ${campo.step ? `step="${campo.step}"` : ""}
                >
            </div>
        `;
    }).join("");

    const modal = document.createElement("div");

    modal.id = "modalFormulario";
    modal.className = "modal-overlay";

    modal.innerHTML = `
        <div class="modal-contenido">

            <div class="modal-encabezado">
                <div>
                    <span>GESTIÓN DEL SISTEMA</span>
                    <h2>${titulo}</h2>
                </div>

                <button
                    type="button"
                    class="modal-cerrar"
                    id="cerrarModal"
                >
                    &times;
                </button>
            </div>

            <form id="formularioModal">

                <div class="modal-campos">
                    ${camposHTML}
                </div>

                <p id="errorModal" class="error-modal"></p>

                <div class="modal-acciones">

                    <button
                        type="button"
                        class="btn-cancelar"
                        id="cancelarModal"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        class="btn-guardar"
                        id="guardarModal"
                    >
                        Guardar
                    </button>

                </div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    const cerrar = () => modal.remove();

    document.getElementById("cerrarModal")
        .addEventListener("click", cerrar);

    document.getElementById("cancelarModal")
        .addEventListener("click", cerrar);

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            cerrar();
        }
    });

    document.getElementById("formularioModal")
        .addEventListener("submit", async (evento) => {

            evento.preventDefault();

            const formulario = evento.target;
            const datos = {};

            campos.forEach((campo) => {

                const valor = formulario.elements[campo.nombre].value.trim();

                if (campo.tipo === "number") {
                    datos[campo.nombre] = valor === ""
                        ? null
                        : Number(valor);
                } else {
                    datos[campo.nombre] = valor === ""
                        ? null
                        : valor;
                }
            });

            const error = document.getElementById("errorModal");
            const botonGuardar = document.getElementById("guardarModal");

            error.textContent = "";
            botonGuardar.disabled = true;
            botonGuardar.textContent = "Guardando...";

            try {

                await guardar(datos);
                cerrar();

            } catch (error) {

                document.getElementById("errorModal").textContent =
                    error.message || "Ocurrió un error";

                botonGuardar.disabled = false;
                botonGuardar.textContent = "Guardar";
            }
        });
}

// =====================================
// SERVICIOS
// =====================================

// Obtener servicios
async function cargarServicios() {

    try {

        const respuesta = await fetch(API_SERVICIOS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los servicios");
        }

        servicios = await respuesta.json();

        mostrarServicios();
        actualizarTotalServicios();

        // Actualizar los nombres de los servicios en la tabla de guías
        if (guias.length > 0) {
            mostrarGuias();
        }

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Mostrar servicios
function mostrarServicios() {

    tablaServicios.innerHTML = "";

    servicios.forEach((servicio) => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${servicio.id_servicio}</td>
            <td>${escaparHTML(servicio.nombre_servicio)}</td>
            <td>${escaparHTML(servicio.descripcion || "-")}</td>

            <td>
                ${
                    servicio.duracion_min_horas !== null &&
                    servicio.duracion_min_horas !== undefined &&
                    servicio.duracion_max_horas !== null &&
                    servicio.duracion_max_horas !== undefined
                        ? `${servicio.duracion_min_horas} a ${servicio.duracion_max_horas} horas`
                        : "-"
                }
            </td>

            <td>$${Number(servicio.precio).toLocaleString("es-AR")}</td>
            <td>${escaparHTML(servicio.estado)}</td>

            <td>
                <button
                    class="btn-editar"
                    onclick="editarServicio(${servicio.id_servicio})"
                >
                    Editar
                </button>

                ${
                    servicio.estado === "ACTIVO"
                        ? `<button
                            class="btn-eliminar"
                            onclick="cambiarEstadoServicio(${servicio.id_servicio})"
                        >
                            Desactivar
                        </button>`
                        : `<button
                            class="btn-editar"
                            onclick="cambiarEstadoServicio(${servicio.id_servicio})"
                        >
                            Activar
                        </button>`
                }
            </td>
        `;

        tablaServicios.appendChild(fila);
    });
}

// Actualizar contador de servicios
function actualizarTotalServicios() {

    const contador = document.getElementById("totalServicios");

    if (contador) {
        contador.textContent = servicios.length;
    }
}

// Crear servicio
btnNuevoServicio.addEventListener("click", () => {

    abrirModal("Nuevo servicio", [

        {
            nombre: "nombre_servicio",
            etiqueta: "Nombre del servicio",
            obligatorio: true
        },
        {
            nombre: "descripcion",
            etiqueta: "Descripción",
            anchoCompleto: true
        },
        {
            nombre: "duracion_min_horas",
            etiqueta: "Horas mínimas",
            tipo: "number",
            min: 1,
            obligatorio: true
        },
        {
            nombre: "duracion_max_horas",
            etiqueta: "Horas máximas",
            tipo: "number",
            min: 1,
            obligatorio: true
        },
        {
            nombre: "precio",
            etiqueta: "Precio",
            tipo: "number",
            min: 0,
            step: "0.01",
            obligatorio: true
        },
        {
            nombre: "estado",
            etiqueta: "Estado",
            tipo: "select",
            opciones: ["ACTIVO", "INACTIVO"],
            defecto: "ACTIVO"
        }

    ], null, async (datos) => {

        if (!datos.nombre_servicio) {
            throw new Error("El nombre es obligatorio");
        }

        if (!Number.isFinite(datos.precio) || datos.precio < 0) {
            throw new Error("Ingresá un precio válido");
        }

        if (
            !Number.isInteger(datos.duracion_min_horas) ||
            datos.duracion_min_horas <= 0
        ) {
            throw new Error("Las horas mínimas deben ser un entero positivo");
        }

        if (
            !Number.isInteger(datos.duracion_max_horas) ||
            datos.duracion_max_horas <= 0
        ) {
            throw new Error("Las horas máximas deben ser un entero positivo");
        }

        if (datos.duracion_min_horas > datos.duracion_max_horas) {
            throw new Error("Las horas mínimas no pueden superar las máximas");
        }

        await enviarDatos(API_SERVICIOS, "POST", datos);

        await cargarServicios();

        alert("Servicio creado correctamente");
    });
});

// Editar servicio
window.editarServicio = (id) => {

    const servicio = servicios.find(
        (item) => Number(item.id_servicio) === Number(id)
    );

    if (!servicio) return;

    abrirModal("Editar servicio", [

        {
            nombre: "nombre_servicio",
            etiqueta: "Nombre del servicio",
            obligatorio: true
        },
        {
            nombre: "descripcion",
            etiqueta: "Descripción",
            anchoCompleto: true
        },
        {
            nombre: "duracion_min_horas",
            etiqueta: "Horas mínimas",
            tipo: "number",
            min: 1,
            obligatorio: true
        },
        {
            nombre: "duracion_max_horas",
            etiqueta: "Horas máximas",
            tipo: "number",
            min: 1,
            obligatorio: true
        },
        {
            nombre: "precio",
            etiqueta: "Precio",
            tipo: "number",
            min: 0,
            step: "0.01",
            obligatorio: true
        },
        {
            nombre: "estado",
            etiqueta: "Estado",
            tipo: "select",
            opciones: ["ACTIVO", "INACTIVO"]
        }

    ], servicio, async (datos) => {

        if (!datos.nombre_servicio) {
            throw new Error("El nombre es obligatorio");
        }

        if (!Number.isFinite(datos.precio) || datos.precio < 0) {
            throw new Error("Ingresá un precio válido");
        }

        if (
            !Number.isInteger(datos.duracion_min_horas) ||
            datos.duracion_min_horas <= 0
        ) {
            throw new Error("Las horas mínimas deben ser un entero positivo");
        }

        if (
            !Number.isInteger(datos.duracion_max_horas) ||
            datos.duracion_max_horas <= 0
        ) {
            throw new Error("Las horas máximas deben ser un entero positivo");
        }

        if (datos.duracion_min_horas > datos.duracion_max_horas) {
            throw new Error("Las horas mínimas no pueden superar las máximas");
        }

        await enviarDatos(`${API_SERVICIOS}/${id}`, "PUT", datos);

        await cargarServicios();

        alert("Servicio actualizado correctamente");
    });
};

// Activar o desactivar servicio
window.cambiarEstadoServicio = async (id) => {

    const servicio = servicios.find(
        (item) => Number(item.id_servicio) === Number(id)
    );

    if (!servicio) return;

    const nuevoEstado = servicio.estado === "ACTIVO"
        ? "INACTIVO"
        : "ACTIVO";

    const confirmar = confirm(
        nuevoEstado === "INACTIVO"
            ? "¿Estás seguro de desactivar este servicio?"
            : "¿Deseás volver a activar este servicio?"
    );

    if (!confirmar) return;

    try {

        await enviarDatos(`${API_SERVICIOS}/${id}`, "PUT", {
            nombre_servicio: servicio.nombre_servicio,
            descripcion: servicio.descripcion ?? null,
            duracion_min_horas: servicio.duracion_min_horas ?? null,
            duracion_max_horas: servicio.duracion_max_horas ?? null,
            precio: Number(servicio.precio),
            estado: nuevoEstado
        });

        alert(
            nuevoEstado === "ACTIVO"
                ? "Servicio activado correctamente"
                : "Servicio desactivado correctamente"
        );

        await cargarServicios();

    } catch (error) {
        alert(error.message);
    }
};

// =====================================
// GUÍAS
// =====================================

// Obtener guías
async function cargarGuias() {

    try {

        const respuesta = await fetch(API_GUIAS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los guías");
        }

        guias = await respuesta.json();

        mostrarGuias();
        actualizarTotalGuias();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Mostrar guías
function mostrarGuias() {

    tablaGuias.innerHTML = "";

    guias.forEach((guia) => {

        const fila = document.createElement("tr");

        // Obtener los nombres de los servicios del guía
        const nombresServicios = (guia.servicios || [])
            .map((relacion) => {

                const idServicio = Number(
                    relacion.id_servicio ?? relacion.servicio?.id_servicio
                );

                const servicio = servicios.find(
                    (item) => Number(item.id_servicio) === idServicio
                );

                return relacion.servicio?.nombre_servicio
                    || relacion.nombre_servicio
                    || servicio?.nombre_servicio
                    || `Servicio #${idServicio}`;
            });

        const textoServicios = nombresServicios.length > 0
            ? nombresServicios.map(escaparHTML).join(", ")
            : "Sin servicios";

        fila.innerHTML = `
            <td>${guia.id_guia}</td>
            <td>${escaparHTML(guia.nombre)}</td>
            <td>${escaparHTML(guia.apellido)}</td>
            <td>${escaparHTML(guia.dni)}</td>
            <td>${escaparHTML(guia.telefono || "-")}</td>
            <td>${escaparHTML(guia.estado || "-")}</td>
            <td>${textoServicios}</td>

            <td>
                <button
                    class="btn-editar"
                    onclick="editarGuia(${guia.id_guia})"
                >
                    Editar
                </button>

                <button
                    class="btn-editar"
                    onclick="asignarServiciosGuia(${guia.id_guia})"
                    ${guia.estado !== "ACTIVO" ? "disabled" : ""}
                >
                    Asignar servicios
                </button>

                ${
                    guia.estado === "ACTIVO"
                        ? `<button
                            class="btn-eliminar"
                            onclick="eliminarGuia(${guia.id_guia})"
                        >
                            Desactivar
                        </button>`
                        : `<span>Desactivado</span>`
                }
            </td>
        `;

        tablaGuias.appendChild(fila);
    });
}

// Actualizar contador de guías
function actualizarTotalGuias() {

    const contador = document.getElementById("totalGuias");

    if (contador) {
        contador.textContent = guias.length;
    }
}

// =====================================
// ASIGNAR SERVICIOS A UN GUÍA
// =====================================

window.asignarServiciosGuia = async (idGuia) => {

    const guia = guias.find(
        (item) => Number(item.id_guia) === Number(idGuia)
    );

    if (!guia) return;

    try {

        // Consultar servicios activos
        const respuesta = await fetch(API_SERVICIOS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los servicios");
        }

        const listaServicios = await respuesta.json();

        const serviciosActivos = listaServicios.filter(
            (servicio) => servicio.estado === "ACTIVO"
        );

        // Obtener identificadores de servicios ya asignados
        const serviciosAsignados = (guia.servicios || []).map((relacion) => {
            return Number(
                relacion.id_servicio ?? relacion.servicio?.id_servicio
            );
        });

        // Generar casillas de selección
        let casillasHTML = "";

        serviciosActivos.forEach((servicio) => {

            const yaAsignado = serviciosAsignados.includes(
                Number(servicio.id_servicio)
            );

            casillasHTML += `
                <label class="campo-servicio">

                    <input
                        type="checkbox"
                        name="servicios"
                        value="${servicio.id_servicio}"
                        ${yaAsignado ? "checked disabled" : ""}
                    >

                    <span>
                        ${escaparHTML(servicio.nombre_servicio)}
                        ${yaAsignado ? "(Ya asignado)" : ""}
                    </span>

                </label>
            `;
        });

        if (serviciosActivos.length === 0) {
            casillasHTML = `
                <p>No hay servicios activos disponibles.</p>
            `;
        }

        // Crear modal
        document.getElementById("modalServicios")?.remove();

        const modal = document.createElement("div");

        modal.id = "modalServicios";
        modal.className = "modal-overlay";

        modal.innerHTML = `
            <div class="modal-contenido">

                <div class="modal-encabezado">
                    <div>
                        <span>GESTIÓN DEL SISTEMA</span>
                        <h2>Asignar servicios</h2>

                        <p>
                            Guía: ${escaparHTML(guia.nombre)}
                            ${escaparHTML(guia.apellido)}
                        </p>
                    </div>

                    <button
                        type="button"
                        class="modal-cerrar"
                        id="cerrarModalServicios"
                    >
                        &times;
                    </button>
                </div>

                <form id="formServicios">

                    <p>Seleccioná los servicios que ofrece este guía:</p>

                    <div class="lista-servicios">
                        ${casillasHTML}
                    </div>

                    <p id="errorServicios" class="error-modal"></p>

                    <div class="modal-acciones">

                        <button
                            type="button"
                            class="btn-cancelar"
                            id="cancelarServicios"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            class="btn-guardar"
                            ${serviciosActivos.length === 0 ? "disabled" : ""}
                        >
                            Guardar asignación
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(modal);

        // Cerrar modal
        const cerrarModal = () => modal.remove();

        document.getElementById("cerrarModalServicios")
            .addEventListener("click", cerrarModal);

        document.getElementById("cancelarServicios")
            .addEventListener("click", cerrarModal);

        modal.addEventListener("click", (evento) => {
            if (evento.target === modal) {
                cerrarModal();
            }
        });

        // Enviar asignación al backend
        document.getElementById("formServicios")
            .addEventListener("submit", async (evento) => {

                evento.preventDefault();

                const formulario = evento.target;

                // Solo enviar las casillas nuevas que fueron seleccionadas
                const seleccionados = Array.from(
                    formulario.querySelectorAll(
                        'input[name="servicios"]:checked:not(:disabled)'
                    )
                ).map((input) => Number(input.value));

                if (seleccionados.length === 0) {

                    document.getElementById("errorServicios").textContent =
                        "Seleccioná al menos un servicio nuevo.";

                    return;
                }

                const botonGuardar = formulario.querySelector(
                    'button[type="submit"]'
                );

                botonGuardar.disabled = true;
                botonGuardar.textContent = "Guardando...";

                try {

                    await enviarDatos(
                        `${API_GUIAS}/${idGuia}/servicios`,
                        "POST",
                        {
                            servicios: seleccionados
                        }
                    );

                    alert("Servicios asignados correctamente.");

                    cerrarModal();

                    // Volver a consultar los guías para actualizar la tabla
                    await cargarGuias();

                } catch (error) {

                    document.getElementById("errorServicios").textContent =
                        error.message;

                    botonGuardar.disabled = false;
                    botonGuardar.textContent = "Guardar asignación";
                }
            });

    } catch (error) {

        console.error(error);
        alert(error.message);
    }
};

// Crear guía
btnNuevoGuia.addEventListener("click", () => {

    abrirModal("Nuevo guía", [

        {
            nombre: "nombre",
            etiqueta: "Nombre",
            obligatorio: true
        },
        {
            nombre: "apellido",
            etiqueta: "Apellido",
            obligatorio: true
        },
        {
            nombre: "dni",
            etiqueta: "DNI",
            obligatorio: true
        },
        {
            nombre: "correo_electronico",
            etiqueta: "Correo electrónico",
            tipo: "email",
            obligatorio: true
        },
        {
            nombre: "contrasena",
            etiqueta: "Contraseña",
            tipo: "password",
            obligatorio: true
        },
        {
            nombre: "telefono",
            etiqueta: "Teléfono"
        },
        {
            nombre: "experiencia",
            etiqueta: "Años de experiencia",
            tipo: "number",
            min: 0
        },
        {
            nombre: "especialidad",
            etiqueta: "Especialidad"
        },
        {
            nombre: "matricula",
            etiqueta: "Matrícula"
        },
        {
            nombre: "tarifa_base",
            etiqueta: "Tarifa base",
            tipo: "number",
            min: 0,
            step: "0.01"
        },
        {
            nombre: "descripcion",
            etiqueta: "Descripción",
            anchoCompleto: true
        }

    ], null, async (datos) => {

        if (
            !datos.nombre ||
            !datos.apellido ||
            !datos.dni ||
            !datos.correo_electronico ||
            !datos.contrasena
        ) {
            throw new Error(
                "Nombre, apellido, DNI, correo y contraseña son obligatorios"
            );
        }

        if (
            datos.experiencia !== null &&
            (!Number.isInteger(datos.experiencia) || datos.experiencia < 0)
        ) {
            throw new Error(
                "La experiencia debe ser un número entero no negativo"
            );
        }

        if (
            datos.tarifa_base !== null &&
            (!Number.isFinite(datos.tarifa_base) || datos.tarifa_base < 0)
        ) {
            throw new Error("La tarifa debe ser un número no negativo");
        }

        await enviarDatos(API_GUIAS, "POST", datos);

        await cargarGuias();

        alert("Guía creado correctamente");
    });
});

// Editar guía
window.editarGuia = (id) => {

    const guia = guias.find(
        (item) => Number(item.id_guia) === Number(id)
    );

    if (!guia) return;

    abrirModal("Editar guía", [

        {
            nombre: "nombre",
            etiqueta: "Nombre",
            obligatorio: true
        },
        {
            nombre: "apellido",
            etiqueta: "Apellido",
            obligatorio: true
        },
        {
            nombre: "dni",
            etiqueta: "DNI",
            obligatorio: true
        },
        {
            nombre: "telefono",
            etiqueta: "Teléfono"
        },
        {
            nombre: "experiencia",
            etiqueta: "Años de experiencia",
            tipo: "number",
            min: 0
        },
        {
            nombre: "especialidad",
            etiqueta: "Especialidad"
        },
        {
            nombre: "matricula",
            etiqueta: "Matrícula"
        },
        {
            nombre: "tarifa_base",
            etiqueta: "Tarifa base",
            tipo: "number",
            min: 0,
            step: "0.01"
        },
        {
            nombre: "descripcion",
            etiqueta: "Descripción",
            anchoCompleto: true
        },
        {
            nombre: "estado",
            etiqueta: "Estado",
            tipo: "select",
            opciones: ["ACTIVO", "INACTIVO"]
        }

    ], guia, async (datos) => {

        if (!datos.nombre || !datos.apellido || !datos.dni) {
            throw new Error("Nombre, apellido y DNI son obligatorios");
        }

        if (
            datos.experiencia !== null &&
            (!Number.isInteger(datos.experiencia) || datos.experiencia < 0)
        ) {
            throw new Error(
                "La experiencia debe ser un número entero no negativo"
            );
        }

        if (
            datos.tarifa_base !== null &&
            (!Number.isFinite(datos.tarifa_base) || datos.tarifa_base < 0)
        ) {
            throw new Error("La tarifa debe ser un número no negativo");
        }

        await enviarDatos(`${API_GUIAS}/${id}`, "PUT", datos);

        await cargarGuias();

        alert("Guía actualizado correctamente");
    });
};

// Desactivar guía
window.eliminarGuia = async (id) => {

    const confirmar = confirm(
        "¿Estás seguro de desactivar este guía? Su usuario también quedará INACTIVO y sus datos se conservarán."
    );

    if (!confirmar) return;

    try {

        const respuesta = await fetch(`${API_GUIAS}/${id}`, {
            method: "DELETE"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo desactivar el guía"
            );
        }

        alert("Guía desactivado correctamente");

        await cargarGuias();

    } catch (error) {
        alert(error.message);
    }
};

// =====================================
// CLIENTES
// =====================================

// Obtener clientes
async function cargarClientes() {

    if (!tablaClientes) return;

    try {

        const respuesta = await fetch(API_CLIENTES);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los clientes");
        }

        clientes = await respuesta.json();

        mostrarClientes();
        actualizarTotalClientes();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Mostrar clientes
function mostrarClientes() {

    if (!tablaClientes) return;

    tablaClientes.innerHTML = "";

    clientes.forEach((cliente) => {

        const estado = cliente.usuario?.estado || "SIN ESTADO";
        const correo = cliente.usuario?.correo_electronico || "-";

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${cliente.id_cliente}</td>
            <td>${escaparHTML(cliente.nombre)}</td>
            <td>${escaparHTML(cliente.apellido)}</td>
            <td>${escaparHTML(cliente.dni)}</td>
            <td>${escaparHTML(cliente.telefono || "-")}</td>
            <td>${escaparHTML(correo)}</td>
            <td>${escaparHTML(estado)}</td>

            <td>
                <button
                    class="btn-editar"
                    onclick="editarCliente(${cliente.id_cliente})"
                >
                    Editar
                </button>

                ${
                    estado === "ACTIVO"
                        ? `<button
                            class="btn-eliminar"
                            onclick="cambiarEstadoCliente(${cliente.id_cliente})"
                        >
                            Desactivar
                        </button>`
                        : `<button
                            class="btn-editar"
                            onclick="cambiarEstadoCliente(${cliente.id_cliente})"
                        >
                            Activar
                        </button>`
                }
            </td>
        `;

        tablaClientes.appendChild(fila);
    });
}

// Actualizar contador de clientes
function actualizarTotalClientes() {

    const contador = document.getElementById("totalClientes");

    if (contador) {
        contador.textContent = clientes.length;
    }
}

// Crear cliente
if (btnNuevoCliente) {

    btnNuevoCliente.addEventListener("click", () => {

        abrirModal("Nuevo cliente", [

            {
                nombre: "nombre",
                etiqueta: "Nombre",
                obligatorio: true
            },
            {
                nombre: "apellido",
                etiqueta: "Apellido",
                obligatorio: true
            },
            {
                nombre: "dni",
                etiqueta: "DNI",
                obligatorio: true
            },
            {
                nombre: "correo_electronico",
                etiqueta: "Correo electrónico",
                tipo: "email",
                obligatorio: true
            },
            {
                nombre: "contrasena",
                etiqueta: "Contraseña",
                tipo: "password",
                obligatorio: true
            },
            {
                nombre: "telefono",
                etiqueta: "Teléfono"
            },
            {
                nombre: "fecha_nacimiento",
                etiqueta: "Fecha de nacimiento",
                tipo: "date"
            }

        ], null, async (datos) => {

            if (
                !datos.nombre ||
                !datos.apellido ||
                !datos.dni ||
                !datos.correo_electronico ||
                !datos.contrasena
            ) {
                throw new Error(
                    "Nombre, apellido, DNI, correo y contraseña son obligatorios"
                );
            }

            await enviarDatos(API_CLIENTES, "POST", datos);

            await cargarClientes();

            alert("Cliente creado correctamente");
        });
    });
}

// Editar cliente
window.editarCliente = (id) => {

    const cliente = clientes.find(
        (item) => Number(item.id_cliente) === Number(id)
    );

    if (!cliente) return;

    const clienteFormulario = {
        ...cliente,
        fecha_nacimiento: cliente.fecha_nacimiento
            ? cliente.fecha_nacimiento.substring(0, 10)
            : ""
    };

    abrirModal("Editar cliente", [

        {
            nombre: "nombre",
            etiqueta: "Nombre",
            obligatorio: true
        },
        {
            nombre: "apellido",
            etiqueta: "Apellido",
            obligatorio: true
        },
        {
            nombre: "dni",
            etiqueta: "DNI",
            obligatorio: true
        },
        {
            nombre: "telefono",
            etiqueta: "Teléfono"
        },
        {
            nombre: "fecha_nacimiento",
            etiqueta: "Fecha de nacimiento",
            tipo: "date"
        }

    ], clienteFormulario, async (datos) => {

        if (!datos.nombre || !datos.apellido || !datos.dni) {
            throw new Error("Nombre, apellido y DNI son obligatorios");
        }

        await enviarDatos(`${API_CLIENTES}/${id}`, "PUT", datos);

        await cargarClientes();

        alert("Cliente actualizado correctamente");
    });
};

// Activar o desactivar cliente
window.cambiarEstadoCliente = async (id) => {

    const cliente = clientes.find(
        (item) => Number(item.id_cliente) === Number(id)
    );

    if (!cliente) return;

    const estadoActual = cliente.usuario?.estado;

    const nuevoEstado = estadoActual === "ACTIVO"
        ? "INACTIVO"
        : "ACTIVO";

    const confirmar = confirm(
        nuevoEstado === "INACTIVO"
            ? "¿Estás seguro de desactivar este cliente? Sus datos se conservarán."
            : "¿Deseás volver a activar este cliente?"
    );

    if (!confirmar) return;

    try {

        if (nuevoEstado === "INACTIVO") {

            await enviarDatos(
                `${API_CLIENTES}/${id}`,
                "DELETE",
                {}
            );

        } else {

            await enviarDatos(
                `${API_CLIENTES}/${id}/activar`,
                "PATCH",
                {}
            );
        }

        alert(
            nuevoEstado === "ACTIVO"
                ? "Cliente activado correctamente"
                : "Cliente desactivado correctamente"
        );

        await cargarClientes();

    } catch (error) {
        alert(error.message);
    }
};

 // =====================================
 // DISPONIBILIDADES
 // =====================================

const tablaDisponibilidades = document.getElementById("tablaDisponibilidades");
const btnNuevaDisponibilidad = document.getElementById("btnNuevaDisponibilidad");

// Obtener disponibilidades
async function cargarDisponibilidades() {

    if (!tablaDisponibilidades) return;

    try {

        const respuesta = await fetch(API_DISPONIBILIDADES);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener las disponibilidades");
        }

        disponibilidades = await respuesta.json();

        mostrarDisponibilidades();

    } catch (error) {

        console.error(error);
        alert(error.message);
    }
}

// Mostrar disponibilidades
function mostrarDisponibilidades() {

    tablaDisponibilidades.innerHTML = "";

    if (disponibilidades.length === 0) {

        tablaDisponibilidades.innerHTML = `
            <tr>
                <td colspan="7" class="sin-registros">
                    No hay disponibilidades registradas.
                </td>
            </tr>
        `;

        return;
    }

    disponibilidades.forEach((disponibilidad) => {

        const guia = disponibilidad.guia;

        const nombreGuia = guia
            ? `${guia.nombre} ${guia.apellido}`
            : `Guía #${disponibilidad.id_guia}`;

        const estado = disponibilidad.estado || "INACTIVO";

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${disponibilidad.id_disponibilidad}</td>

            <td>${escaparHTML(nombreGuia)}</td>

            <td>${escaparHTML(disponibilidad.dia_semana)}</td>

            <td>${formatearHora(disponibilidad.hora_inicio)}</td>

            <td>${formatearHora(disponibilidad.hora_fin)}</td>

            <td>
                <span class="estado-disponibilidad ${estado === "ACTIVO" ? "activo" : "inactivo"}">
                    ${escaparHTML(estado)}
                </span>
            </td>

            <td>
                <button
                    class="btn-editar-disponibilidad"
                    onclick="editarDisponibilidad(${disponibilidad.id_disponibilidad})"
                >
                    <i class="fa-solid fa-pen"></i>
                    Editar
                </button>

                ${
                    estado === "ACTIVO"
                        ? `
                            <button
                                class="btn-eliminar"
                                onclick="cambiarEstadoDisponibilidad(${disponibilidad.id_disponibilidad})"
                            >
                                Desactivar
                            </button>
                        `
                        : `
                            <button
                                class="btn-activar-disponibilidad"
                                onclick="cambiarEstadoDisponibilidad(${disponibilidad.id_disponibilidad})"
                            >
                                Activar
                            </button>
                        `
                }
            </td>
        `;

        tablaDisponibilidades.appendChild(fila);
    });
}

// Convertir hora recibida del backend a HH:mm
function formatearHora(valor) {

    if (!valor) return "-";

    if (/^\d{2}:\d{2}/.test(valor)) {
        return valor.substring(0, 5);
    }

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {
        return "-";
    }

    return fecha.toISOString().substring(11, 16);
}

// Abrir modal para crear o editar
function abrirModalDisponibilidad(disponibilidad = null) {

    document.getElementById("modalDisponibilidad")?.remove();

    const esEdicion = disponibilidad !== null;

    // Para crear solo mostramos guías activos.
    // Al editar también permitimos conservar el guía actual.
    const guiasDisponibles = guias.filter((guia) => {
        return guia.estado === "ACTIVO" ||
            (esEdicion &&
             Number(guia.id_guia) === Number(disponibilidad.id_guia));
    });

    if (guiasDisponibles.length === 0) {
        alert("No hay guías activos disponibles para asignar.");
        return;
    }

    const opcionesGuias = guiasDisponibles.map((guia) => {

        const seleccionado = esEdicion &&
            Number(guia.id_guia) === Number(disponibilidad.id_guia);

        return `
            <option
                value="${guia.id_guia}"
                ${seleccionado ? "selected" : ""}
            >
                ${escaparHTML(guia.nombre)} ${escaparHTML(guia.apellido)}
            </option>
        `;
    }).join("");

    const dias = [
        "LUNES",
        "MARTES",
        "MIERCOLES",
        "JUEVES",
        "VIERNES",
        "SABADO",
        "DOMINGO"
    ];

    const opcionesDias = dias.map((dia) => `
        <option
            value="${dia}"
            ${esEdicion && disponibilidad.dia_semana === dia ? "selected" : ""}
        >
            ${dia}
        </option>
    `).join("");

    const horaInicio = esEdicion
        ? formatearHora(disponibilidad.hora_inicio)
        : "08:30";

    const horaFin = esEdicion
        ? formatearHora(disponibilidad.hora_fin)
        : "18:30";

    const estado = esEdicion
        ? disponibilidad.estado
        : "ACTIVO";

    const modal = document.createElement("div");

    modal.id = "modalDisponibilidad";
    modal.className = "modal-overlay";

    modal.innerHTML = `
        <div class="modal-contenido">

            <div class="modal-encabezado">

                <div>
                    <span>GESTIÓN DEL SISTEMA</span>
                    <h2>
                        ${esEdicion ? "Editar disponibilidad" : "Nueva disponibilidad"}
                    </h2>
                </div>

                <button
                    type="button"
                    class="modal-cerrar"
                    id="cerrarModalDisponibilidad"
                >
                    &times;
                </button>

            </div>

            <div class="info-disponibilidad">
                <i class="fa-solid fa-circle-info"></i>
                Cada guía puede tener una sola disponibilidad por día de la semana.
                Si ya existe, debés editarla en lugar de crear otra.
            </div>

            <form id="formDisponibilidad">

                <div class="modal-campos">

                    <div class="campo-modal campo-completo">
                        <label for="id_guia">Guía</label>

                        <select id="id_guia" required>
                            ${opcionesGuias}
                        </select>
                    </div>

                    <div class="campo-modal campo-completo">
                        <label for="dia_semana">Día de la semana</label>

                        <select id="dia_semana" required>
                            ${opcionesDias}
                        </select>
                    </div>

                    <div class="campo-modal">
                        <label for="hora_inicio">Hora de inicio</label>

                        <input
                            type="time"
                            id="hora_inicio"
                            value="${horaInicio}"
                            required
                        >
                    </div>

                    <div class="campo-modal">
                        <label for="hora_fin">Hora de fin</label>

                        <input
                            type="time"
                            id="hora_fin"
                            value="${horaFin}"
                            required
                        >
                    </div>

                    <div class="campo-modal campo-completo">
                        <label for="estado_disponibilidad">Estado</label>

                        <select id="estado_disponibilidad" required>
                            <option value="ACTIVO" ${estado === "ACTIVO" ? "selected" : ""}>
                                ACTIVO
                            </option>

                            <option value="INACTIVO" ${estado === "INACTIVO" ? "selected" : ""}>
                                INACTIVO
                            </option>
                        </select>
                    </div>

                </div>

                <p id="errorDisponibilidad" class="error-modal"></p>

                <div class="modal-acciones">

                    <button
                        type="button"
                        class="btn-cancelar"
                        id="cancelarDisponibilidad"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        class="btn-guardar"
                        id="guardarDisponibilidad"
                    >
                        Guardar
                    </button>

                </div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    const cerrar = () => modal.remove();

    document.getElementById("cerrarModalDisponibilidad")
        .addEventListener("click", cerrar);

    document.getElementById("cancelarDisponibilidad")
        .addEventListener("click", cerrar);

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            cerrar();
        }
    });

    // Enviar formulario
    document.getElementById("formDisponibilidad")
        .addEventListener("submit", async (evento) => {

            evento.preventDefault();

            const idGuia = Number(
                document.getElementById("id_guia").value
            );

            const diaSemana =
                document.getElementById("dia_semana").value;

            const horaInicio =
                document.getElementById("hora_inicio").value;

            const horaFin =
                document.getElementById("hora_fin").value;

            const estado =
                document.getElementById("estado_disponibilidad").value;

            const error = document.getElementById("errorDisponibilidad");
            const botonGuardar = document.getElementById("guardarDisponibilidad");

            error.textContent = "";

            if (!idGuia || !diaSemana || !horaInicio || !horaFin) {
                error.textContent = "Completá todos los campos.";
                return;
            }

            if (horaInicio >= horaFin) {
                error.textContent = "La hora de inicio debe ser anterior a la hora de fin.";
                return;
            }

            const datos = {
                id_guia: idGuia,
                dia_semana: diaSemana,
                hora_inicio: horaInicio,
                hora_fin: horaFin,
                estado: estado
            };

            botonGuardar.disabled = true;
            botonGuardar.textContent = "Guardando...";

            try {

                if (esEdicion) {

                    await enviarDatos(
                        `${API_DISPONIBILIDADES}/${disponibilidad.id_disponibilidad}`,
                        "PUT",
                        datos
                    );

                } else {

                    await enviarDatos(
                        API_DISPONIBILIDADES,
                        "POST",
                        datos
                    );
                }

                cerrar();

                await cargarDisponibilidades();

                alert(
                    esEdicion
                        ? "Disponibilidad actualizada correctamente."
                        : "Disponibilidad creada correctamente."
                );

            } catch (error) {

                document.getElementById("errorDisponibilidad").textContent =
                    error.message;

                botonGuardar.disabled = false;
                botonGuardar.textContent = "Guardar";
            }
        });
}

// Crear disponibilidad
if (btnNuevaDisponibilidad) {

    btnNuevaDisponibilidad.addEventListener("click", async () => {

        try {

            // Aseguramos tener los guías cargados
            if (guias.length === 0) {
                await cargarGuias();
            }

            abrirModalDisponibilidad();

        } catch (error) {

            alert(error.message);
        }
    });
}

// Editar disponibilidad
window.editarDisponibilidad = (id) => {

    const disponibilidad = disponibilidades.find(
        (item) => Number(item.id_disponibilidad) === Number(id)
    );

    if (!disponibilidad) return;

    abrirModalDisponibilidad(disponibilidad);
};

// Activar o desactivar disponibilidad
window.cambiarEstadoDisponibilidad = async (id) => {

    const disponibilidad = disponibilidades.find(
        (item) => Number(item.id_disponibilidad) === Number(id)
    );

    if (!disponibilidad) return;

    const nuevoEstado = disponibilidad.estado === "ACTIVO"
        ? "INACTIVO"
        : "ACTIVO";

    const confirmar = confirm(
        nuevoEstado === "INACTIVO"
            ? "¿Querés desactivar esta disponibilidad?"
            : "¿Querés volver a activar esta disponibilidad?"
    );

    if (!confirmar) return;

    try {

        if (nuevoEstado === "INACTIVO") {

            // DELETE: el backend cambia el estado a INACTIVO
            const respuesta = await fetch(
                `${API_DISPONIBILIDADES}/${id}`,
                {
                    method: "DELETE"
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.mensaje || "No se pudo desactivar la disponibilidad."
                );
            }

        } else {

            // PUT: reactivamos el registro existente
            await enviarDatos(
                `${API_DISPONIBILIDADES}/${id}`,
                "PUT",
                {
                    id_guia: disponibilidad.id_guia,
                    dia_semana: disponibilidad.dia_semana,
                    hora_inicio: formatearHora(disponibilidad.hora_inicio),
                    hora_fin: formatearHora(disponibilidad.hora_fin),
                    estado: "ACTIVO"
                }
            );
        }

        await cargarDisponibilidades();

        alert(
            nuevoEstado === "ACTIVO"
                ? "Disponibilidad activada correctamente."
                : "Disponibilidad desactivada correctamente."
        );

    } catch (error) {

        alert(error.message);
    }
};

// Actualizar la tabla al entrar en la sección
document.querySelector('[data-seccion="disponibilidades"]')
    ?.addEventListener("click", cargarDisponibilidades);

// =====================================
// INICIO
// =====================================

cargarServicios();
cargarGuias();
cargarClientes();
cargarDisponibilidades();