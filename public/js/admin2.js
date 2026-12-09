
const API_EXCURSIONES = "/api/excursiones-programadas";
const API_SERVICIOS_EXCURSION = "/api/servicios";
const API_DISPONIBILIDADES_EXCURSION = "/api/disponibilidades";
const API_GUIAS_EXCURSION = "/api/guias";

let excursionesProgramadas = [];
let serviciosExcursion = [];
let disponibilidadesExcursion = [];
let guiasExcursion = [];

const tablaExcursiones = document.getElementById("tablaExcursiones");
const btnNuevaExcursion = document.getElementById("btnNuevaExcursion");

// =====================================
// FUNCIONES GENERALES
// =====================================

function escaparHTMLExcursion(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, function (caracter) {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}

async function enviarDatosExcursion(url, metodo, datos = null) {
    const configuracion = {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (datos !== null) {
        configuracion.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(url, configuracion);

    let resultado = {};

    try {
        resultado = await respuesta.json();
    } catch (error) {
        resultado = {};
    }

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || "No se pudo completar la operación."
        );
    }

    return resultado;
}

function formatearFechaExcursion(fecha) {
    if (!fecha) return "-";

    return String(fecha).substring(0, 10);
}

function formatearHoraExcursion(valor) {
    if (!valor) return "-";

    const texto = String(valor);

    if (/^\d{2}:\d{2}/.test(texto)) {
        return texto.substring(0, 5);
    }

    if (texto.includes("T")) {
        return texto.substring(11, 16);
    }

    return "-";
}

function obtenerIdsServiciosExcursion(excursion) {
    if (!excursion || !Array.isArray(excursion.servicios)) {
        return [];
    }

    return excursion.servicios.map(function (item) {
        return Number(
            item.id_servicio || item.servicio?.id_servicio
        );
    }).filter(function (id) {
        return Number.isInteger(id) && id > 0;
    });
}

function obtenerNombreServiciosExcursion(excursion) {
    if (!Array.isArray(excursion.servicios) || excursion.servicios.length === 0) {
        return "Sin servicios";
    }

    return excursion.servicios.map(function (item) {
        return item.servicio?.nombre_servicio || `Servicio #${item.id_servicio}`;
    }).join(", ");
}

function obtenerGuiaDisponibilidad(disponibilidad) {
    if (!disponibilidad) return null;

    if (disponibilidad.guia) {
        return disponibilidad.guia;
    }

    return guiasExcursion.find(function (guia) {
        return Number(guia.id_guia) === Number(disponibilidad.id_guia);
    }) || null;
}

// =====================================
// CARGAR DATOS NECESARIOS
// =====================================

async function cargarDatosExcursion() {
    const respuestas = await Promise.all([
        fetch(API_SERVICIOS_EXCURSION),
        fetch(API_DISPONIBILIDADES_EXCURSION),
        fetch(API_GUIAS_EXCURSION)
    ]);

    if (!respuestas[0].ok || !respuestas[1].ok || !respuestas[2].ok) {
        throw new Error("No se pudieron cargar los servicios, disponibilidades o guías.");
    }

    serviciosExcursion = await respuestas[0].json();
    disponibilidadesExcursion = await respuestas[1].json();
    guiasExcursion = await respuestas[2].json();
}

// =====================================
// OBTENER EXCURSIONES
// =====================================

async function cargarExcursionesProgramadas() {
    if (!tablaExcursiones) return;

    try {
        const respuesta = await fetch(API_EXCURSIONES);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener las excursiones.");
        }

        excursionesProgramadas = await respuesta.json();

        mostrarExcursionesProgramadas();

    } catch (error) {
        console.error(error);
        tablaExcursiones.innerHTML = `
            <tr>
                <td colspan="8" class="sin-registros">
                    No se pudieron cargar las excursiones.
                </td>
            </tr>
        `;
    }
}

// =====================================
// MOSTRAR EXCURSIONES
// =====================================

function mostrarExcursionesProgramadas() {
    if (!tablaExcursiones) return;

    tablaExcursiones.innerHTML = "";

    if (excursionesProgramadas.length === 0) {
        tablaExcursiones.innerHTML = `
            <tr>
                <td colspan="8" class="sin-registros">
                    No hay excursiones programadas.
                </td>
            </tr>
        `;

        return;
    }

    excursionesProgramadas.forEach(function (excursion) {
        const servicios = obtenerNombreServiciosExcursion(excursion);

        const guia = excursion.disponibilidad?.guia;

        const nombreGuia = guia
            ? `${guia.nombre} ${guia.apellido}`
            : "Sin guía";

        const estado = excursion.estado || "INACTIVO";

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${excursion.id_excursion_programada}</td>

            <td>${escaparHTMLExcursion(servicios)}</td>

            <td>${escaparHTMLExcursion(nombreGuia)}</td>

            <td>${formatearFechaExcursion(excursion.fecha)}</td>

            <td>${formatearHoraExcursion(excursion.hora_inicio)}</td>

            <td>${formatearHoraExcursion(excursion.hora_fin)}</td>

            <td>
                <span class="estado-disponibilidad ${estado.toLowerCase()}">
                    ${escaparHTMLExcursion(estado)}
                </span>
            </td>

            <td>
                <button
                    class="btn-editar"
                    onclick="editarExcursionProgramada(${excursion.id_excursion_programada})"
                >
                    Editar
                </button>

                <button
                    class="${estado === "ACTIVO" ? "btn-eliminar" : "btn-activar-disponibilidad"}"
                    onclick="cambiarEstadoExcursion(${excursion.id_excursion_programada})"
                >
                    ${estado === "ACTIVO" ? "Desactivar" : "Activar"}
                </button>
            </td>
        `;

        tablaExcursiones.appendChild(fila);
    });
}

// =====================================
// MODAL DE EXCURSIONES
// =====================================

function abrirModalExcursionProgramada(excursion = null) {
    document.getElementById("modalExcursionProgramada")?.remove();

    const esEdicion = excursion !== null;

    const serviciosSeleccionados = esEdicion
        ? obtenerIdsServiciosExcursion(excursion)
        : [];

    const disponibilidadesActivas = disponibilidadesExcursion.filter(function (disponibilidad) {
        return disponibilidad.estado === "ACTIVO" ||
            (esEdicion &&
                Number(disponibilidad.id_disponibilidad) === Number(excursion.id_disponibilidad));
    });

    const serviciosActivos = serviciosExcursion.filter(function (servicio) {
        return servicio.estado === "ACTIVO" ||
            serviciosSeleccionados.includes(Number(servicio.id_servicio));
    });

    if (serviciosActivos.length === 0) {
        alert("No hay servicios activos disponibles.");
        return;
    }

    if (disponibilidadesActivas.length === 0) {
        alert("No hay disponibilidades activas disponibles.");
        return;
    }

    let opcionesDisponibilidades = "";

    disponibilidadesActivas.forEach(function (disponibilidad) {
        const guia = obtenerGuiaDisponibilidad(disponibilidad);

        const nombreGuia = guia
            ? `${guia.nombre} ${guia.apellido}`
            : `Guía #${disponibilidad.id_guia}`;

        const seleccionado = esEdicion &&
            Number(excursion.id_disponibilidad) === Number(disponibilidad.id_disponibilidad)
            ? "selected"
            : "";

        opcionesDisponibilidades += `
            <option value="${disponibilidad.id_disponibilidad}" ${seleccionado}>
                ${escaparHTMLExcursion(nombreGuia)}
                - ${escaparHTMLExcursion(disponibilidad.dia_semana)}
                (${formatearHoraExcursion(disponibilidad.hora_inicio)}
                a ${formatearHoraExcursion(disponibilidad.hora_fin)})
            </option>
        `;
    });

    let opcionesServicios = "";

    serviciosActivos.forEach(function (servicio) {
        const idServicio = Number(servicio.id_servicio);

        const seleccionado = serviciosSeleccionados.includes(idServicio)
            ? "checked"
            : "";

        opcionesServicios += `
            <label class="opcion-servicio-excursion">
                <input
                    type="checkbox"
                    name="serviciosExcursion"
                    value="${idServicio}"
                    ${seleccionado}
                >
                <span>${escaparHTMLExcursion(servicio.nombre_servicio)}</span>
            </label>
        `;
    });

    const fecha = esEdicion
        ? formatearFechaExcursion(excursion.fecha)
        : "";

    const horaInicio = esEdicion
        ? formatearHoraExcursion(excursion.hora_inicio)
        : "08:30";

    const horaFin = esEdicion
        ? formatearHoraExcursion(excursion.hora_fin)
        : "18:30";

    const estado = esEdicion
        ? excursion.estado
        : "ACTIVO";

    const modal = document.createElement("div");

    modal.id = "modalExcursionProgramada";
    modal.className = "modal-overlay";

    modal.innerHTML = `
        <div class="modal-contenido">

            <div class="modal-encabezado">
                <div>
                    <span>GESTIÓN DEL SISTEMA</span>
                    <h2>
                        ${esEdicion ? "Editar excursión" : "Programar excursión"}
                    </h2>
                </div>

                <button
                    type="button"
                    class="modal-cerrar"
                    id="cerrarModalExcursion"
                >
                    &times;
                </button>
            </div>

            <form id="formExcursionProgramada">

                <div class="modal-campos">

                    <div class="campo-modal campo-completo">
                        <label for="disponibilidadExcursion">
                            Guía y disponibilidad
                        </label>

                        <select id="disponibilidadExcursion" required>
                            ${opcionesDisponibilidades}
                        </select>

                        <small id="guiaSeleccionadaExcursion" class="ayuda-excursion"></small>
                    </div>

                    <div class="campo-modal campo-completo">
                        <label>Servicios de esta excursión</label>

                        <div class="lista-servicios-excursion">
                            ${opcionesServicios}
                        </div>

                        <small class="ayuda-excursion">
                            Podés seleccionar uno o varios servicios.
                        </small>
                    </div>

                    <div class="campo-modal campo-completo">
                        <label for="fechaExcursion">Fecha</label>

                        <input
                            type="date"
                            id="fechaExcursion"
                            value="${fecha}"
                            required
                        >
                    </div>

                    <div class="campo-modal">
                        <label for="horaInicioExcursion">Hora de inicio</label>

                        <input
                            type="time"
                            id="horaInicioExcursion"
                            value="${horaInicio}"
                            required
                        >
                    </div>

                    <div class="campo-modal">
                        <label for="horaFinExcursion">Hora de fin</label>

                        <input
                            type="time"
                            id="horaFinExcursion"
                            value="${horaFin}"
                            required
                        >
                    </div>

                    <div class="campo-modal campo-completo">
                        <label for="estadoExcursion">Estado</label>

                        <select id="estadoExcursion">
                            <option value="ACTIVO" ${estado === "ACTIVO" ? "selected" : ""}>
                                ACTIVO
                            </option>

                            <option value="INACTIVO" ${estado === "INACTIVO" ? "selected" : ""}>
                                INACTIVO
                            </option>
                        </select>
                    </div>

                </div>

                <p id="errorExcursion" class="error-modal"></p>

                <div class="modal-acciones">
                    <button
                        type="button"
                        class="btn-cancelar"
                        id="cancelarExcursion"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        class="btn-guardar"
                        id="guardarExcursion"
                    >
                        Guardar
                    </button>
                </div>

            </form>
        </div>
    `;

    document.body.appendChild(modal);

    function cerrar() {
        modal.remove();
    }

    document.getElementById("cerrarModalExcursion")
        .addEventListener("click", cerrar);

    document.getElementById("cancelarExcursion")
        .addEventListener("click", cerrar);

    modal.addEventListener("click", function (evento) {
        if (evento.target === modal) {
            cerrar();
        }
    });

    // Mostrar el guía de la disponibilidad seleccionada.
    const selectorDisponibilidad = document.getElementById("disponibilidadExcursion");
    const textoGuia = document.getElementById("guiaSeleccionadaExcursion");

    function mostrarGuiaSeleccionada() {
        const idDisponibilidad = Number(selectorDisponibilidad.value);

        const disponibilidad = disponibilidadesExcursion.find(function (item) {
            return Number(item.id_disponibilidad) === idDisponibilidad;
        });

        const guia = obtenerGuiaDisponibilidad(disponibilidad);

        if (!guia) {
            textoGuia.textContent = "No se encontró el guía asociado.";
            return;
        }

        textoGuia.textContent = `Guía asignado: ${guia.nombre} ${guia.apellido}`;
    }

    selectorDisponibilidad.addEventListener("change", mostrarGuiaSeleccionada);
    mostrarGuiaSeleccionada();

    // Enviar formulario.
    document.getElementById("formExcursionProgramada")
        .addEventListener("submit", async function (evento) {
            evento.preventDefault();

            const serviciosMarcados = document.querySelectorAll(
                'input[name="serviciosExcursion"]:checked'
            );

            const idsServicios = Array.from(serviciosMarcados).map(function (checkbox) {
                return Number(checkbox.value);
            });

            const datos = {
                id_disponibilidad: Number(selectorDisponibilidad.value),
                fecha: document.getElementById("fechaExcursion").value,
                hora_inicio: document.getElementById("horaInicioExcursion").value,
                hora_fin: document.getElementById("horaFinExcursion").value,
                estado: document.getElementById("estadoExcursion").value,
                servicios: idsServicios
            };

            const error = document.getElementById("errorExcursion");
            const botonGuardar = document.getElementById("guardarExcursion");

            error.textContent = "";

            if (idsServicios.length === 0) {
                error.textContent = "Seleccioná al menos un servicio.";
                return;
            }

            if (!datos.fecha || !datos.hora_inicio || !datos.hora_fin) {
                error.textContent = "Completá todos los campos.";
                return;
            }

            if (datos.hora_inicio >= datos.hora_fin) {
                error.textContent = "La hora de inicio debe ser anterior a la hora de fin.";
                return;
            }

            if (datos.hora_inicio < "08:30" || datos.hora_fin > "18:30") {
                error.textContent = "Las excursiones deben realizarse entre las 08:30 y las 18:30.";
                return;
            }

            botonGuardar.disabled = true;
            botonGuardar.textContent = "Guardando...";

            try {
                if (esEdicion) {
                    await enviarDatosExcursion(
                        `${API_EXCURSIONES}/${excursion.id_excursion_programada}`,
                        "PUT",
                        datos
                    );
                } else {
                    await enviarDatosExcursion(
                        API_EXCURSIONES,
                        "POST",
                        datos
                    );
                }

                cerrar();

                await cargarExcursionesProgramadas();

                alert(
                    esEdicion
                        ? "Excursión actualizada correctamente."
                        : "Excursión programada correctamente."
                );

            } catch (error) {
                document.getElementById("errorExcursion").textContent = error.message;

                botonGuardar.disabled = false;
                botonGuardar.textContent = "Guardar";
            }
        });
}

// =====================================
// CREAR EXCURSIÓN
// =====================================

if (btnNuevaExcursion) {
    btnNuevaExcursion.addEventListener("click", async function () {
        try {
            await cargarDatosExcursion();
            abrirModalExcursionProgramada();

        } catch (error) {
            alert(error.message);
        }
    });
}

// =====================================
// EDITAR EXCURSIÓN
// =====================================

window.editarExcursionProgramada = async function (id) {
    const excursion = excursionesProgramadas.find(function (item) {
        return Number(item.id_excursion_programada) === Number(id);
    });

    if (!excursion) return;

    try {
        await cargarDatosExcursion();
        abrirModalExcursionProgramada(excursion);

    } catch (error) {
        alert(error.message);
    }
};

// =====================================
// ACTIVAR / DESACTIVAR
// =====================================

window.cambiarEstadoExcursion = async function (id) {
    const excursion = excursionesProgramadas.find(function (item) {
        return Number(item.id_excursion_programada) === Number(id);
    });

    if (!excursion) return;

    const nuevoEstado = excursion.estado === "ACTIVO"
        ? "INACTIVO"
        : "ACTIVO";

    const confirmar = confirm(
        nuevoEstado === "ACTIVO"
            ? "¿Deseás activar esta excursión?"
            : "¿Deseás desactivar esta excursión?"
    );

    if (!confirmar) return;

    const datos = {
        id_disponibilidad: Number(excursion.id_disponibilidad),
        fecha: formatearFechaExcursion(excursion.fecha),
        hora_inicio: formatearHoraExcursion(excursion.hora_inicio),
        hora_fin: formatearHoraExcursion(excursion.hora_fin),
        estado: nuevoEstado,
        servicios: obtenerIdsServiciosExcursion(excursion)
    };

    try {
        await enviarDatosExcursion(
            `${API_EXCURSIONES}/${id}`,
            "PUT",
            datos
        );

        await cargarExcursionesProgramadas();

        alert("Estado actualizado correctamente.");

    } catch (error) {
        alert(error.message);
    }
};

// =====================================
// ACTUALIZAR AL ENTRAR EN LA SECCIÓN
// =====================================

document.querySelector('[data-seccion="excursiones"]')
    ?.addEventListener("click", cargarExcursionesProgramadas);

// =====================================
// INICIO
// =====================================

cargarExcursionesProgramadas();
