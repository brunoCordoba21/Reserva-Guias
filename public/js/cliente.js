
const API_SERVICIOS = "/api/servicios";
const API_GUIAS = "/api/guias";
const API_EXCURSIONES = "/api/excursiones-programadas";
const API_RESERVAS = "/api/reservas";

// Elementos
const contenedorServicios = document.getElementById("contenedorServicios");
const contenedorGuias = document.getElementById("contenedorGuias");
const textoGuias = document.getElementById("textoGuias");

const seccionCalendario = document.getElementById("seccionCalendario");
const textoCalendario = document.getElementById("textoCalendario");
const mesActual = document.getElementById("mesActual");
const calendarioDias = document.getElementById("calendarioDias");

const seccionReserva = document.getElementById("seccionReserva");
const datosExcursionSeleccionada = document.getElementById("datosExcursionSeleccionada");
const formularioReserva = document.getElementById("formularioReserva");
const mensajeReserva = document.getElementById("mensajeReserva");

let servicioSeleccionado = null;
let guiaSeleccionado = null;
let excursionSeleccionada = null;

let excursionesDelGuia = [];

let fechaCalendario = new Date();
fechaCalendario.setDate(1);

// =====================================
// CARGAR SERVICIOS
// =====================================

const cargarServicios = async () => {

    try {

        const respuesta = await fetch(API_SERVICIOS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener los servicios");
        }

        const servicios = await respuesta.json();

        const serviciosActivos = servicios.filter(
            servicio => servicio.estado === "ACTIVO"
        );

        contenedorServicios.innerHTML = "";

        if (serviciosActivos.length === 0) {

            contenedorServicios.innerHTML = `
                <p class="mensaje-vacio">
                    Actualmente no hay servicios disponibles.
                </p>
            `;

            return;
        }

        serviciosActivos.forEach(servicio => {

            const duracion =
                servicio.duracion_min_horas !== null &&
                servicio.duracion_max_horas !== null
                    ? `${servicio.duracion_min_horas} a ${servicio.duracion_max_horas} horas`
                    : "Duración a confirmar";

            const tarjeta = document.createElement("article");

            tarjeta.classList.add("tarjeta-servicio");

            tarjeta.innerHTML = `
                <h3>${escaparHTML(servicio.nombre_servicio)}</h3>

                <p class="descripcion">
                    ${escaparHTML(servicio.descripcion || "Sin descripción")}
                </p>

                <p class="duracion">
                    Duración: ${duracion}
                </p>

                <button
                    class="btn-seleccionar"
                    data-id="${servicio.id_servicio}">
                    Ver guías disponibles
                </button>
            `;

            contenedorServicios.appendChild(tarjeta);

            tarjeta.querySelector("button").addEventListener("click", () => {
                seleccionarServicio(servicio.id_servicio);
            });

        });

    } catch (error) {

        console.error("Error al cargar servicios:", error);

        contenedorServicios.innerHTML = `
            <p class="mensaje-error">
                No se pudieron cargar los servicios.
            </p>
        `;
    }
};

// =====================================
// SELECCIONAR SERVICIO
// =====================================

const seleccionarServicio = async (idServicio) => {

    servicioSeleccionado = Number(idServicio);

    guiaSeleccionado = null;
    excursionSeleccionada = null;
    excursionesDelGuia = [];

    seccionCalendario.classList.add("oculto");
    seccionReserva.classList.add("oculto");

    document.querySelectorAll(".tarjeta-servicio").forEach(tarjeta => {
        tarjeta.classList.remove("seleccionado");
    });

    const boton = document.querySelector(
        `.btn-seleccionar[data-id="${idServicio}"]`
    );

    if (boton) {
        boton.closest(".tarjeta-servicio").classList.add("seleccionado");
    }

    const nombreServicio = boton
        ? boton.closest(".tarjeta-servicio").querySelector("h3").textContent
        : "";

    textoGuias.textContent = `Guías que ofrecen ${nombreServicio}`;

    contenedorGuias.innerHTML = `
        <p class="mensaje-carga">Buscando guías...</p>
    `;

    await cargarGuias(idServicio);
};

// =====================================
// CARGAR GUIAS POR SERVICIO
// =====================================

const cargarGuias = async (idServicio) => {

    try {

        const respuesta = await fetch(`${API_GUIAS}/servicio/${idServicio}`);
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "Error al buscar guías");
        }

        const guiasActivos = resultado.filter(
            guia => guia.estado === "ACTIVO"
        );

        contenedorGuias.innerHTML = "";

        if (guiasActivos.length === 0) {

            contenedorGuias.innerHTML = `
                <p class="mensaje-vacio">
                    No hay guías activos para este servicio.
                </p>
            `;

            return;
        }

        guiasActivos.forEach(guia => {

            const tarjeta = document.createElement("article");

            tarjeta.classList.add("tarjeta-guia");

            tarjeta.innerHTML = `
                <h3>
                    ${escaparHTML(guia.nombre)}
                    ${escaparHTML(guia.apellido)}
                </h3>

                <span class="estado-guia">Guía activo</span>

                <p class="dato-guia">
                    <strong>Experiencia:</strong>
                    ${guia.experiencia !== null && guia.experiencia !== undefined
                        ? `${guia.experiencia} años`
                        : "No especificada"}
                </p>

                <p class="dato-guia">
                    <strong>Especialidad:</strong>
                    ${escaparHTML(guia.especialidad || "No especificada")}
                </p>

                <p class="dato-guia">
                    <strong>Descripción:</strong>
                    ${escaparHTML(guia.descripcion || "Sin descripción")}
                </p>

                <button class="btn-seleccionar-guia" type="button">
                    Ver calendario
                </button>
            `;

            tarjeta.querySelector("button").addEventListener("click", () => {
                seleccionarGuia(guia);
            });

            contenedorGuias.appendChild(tarjeta);
        });

    } catch (error) {

        console.error("Error al cargar guías:", error);

        contenedorGuias.innerHTML = `
            <p class="mensaje-error">
                No se pudieron cargar los guías.
            </p>
        `;
    }
};

// =====================================
// SELECCIONAR GUIA
// =====================================

const seleccionarGuia = async (guia) => {

    guiaSeleccionado = guia;
    excursionSeleccionada = null;

    seccionReserva.classList.add("oculto");
    seccionCalendario.classList.remove("oculto");

    document.querySelectorAll(".tarjeta-guia").forEach(tarjeta => {
        tarjeta.classList.remove("seleccionado");
    });

    const tarjetas = Array.from(
        document.querySelectorAll(".tarjeta-guia")
    );

    const tarjetaSeleccionada = tarjetas.find(tarjeta => {
        return tarjeta.querySelector("h3").textContent.trim() ===
            `${guia.nombre} ${guia.apellido}`;
    });

    if (tarjetaSeleccionada) {
        tarjetaSeleccionada.classList.add("seleccionado");
    }

    textoCalendario.textContent =
        `Disponibilidad de ${guia.nombre} ${guia.apellido}`;

    calendarioDias.innerHTML = `
        <p class="mensaje-carga">Cargando calendario...</p>
    `;

    await cargarExcursionesGuia(guia.id_guia);
};

// =====================================
// CARGAR EXCURSIONES DEL GUIA
// =====================================

const cargarExcursionesGuia = async (idGuia) => {

    try {

        const respuesta = await fetch(API_EXCURSIONES);

        if (!respuesta.ok) {
            throw new Error("No se pudieron obtener las excursiones");
        }

        const excursiones = await respuesta.json();

        excursionesDelGuia = excursiones.filter(excursion => {

            const guiaExcursion = excursion.disponibilidad?.guia;

            const tieneServicio = excursion.servicios?.some(item => {
                return Number(item.id_servicio) === servicioSeleccionado ||
                    Number(item.servicio?.id_servicio) === servicioSeleccionado;
            });

            return Number(guiaExcursion?.id_guia) === Number(idGuia) &&
                guiaExcursion?.estado === "ACTIVO" &&
                excursion.estado === "ACTIVO" &&
                tieneServicio;

        });

        fechaCalendario = new Date();
        fechaCalendario.setDate(1);

        dibujarCalendario();

    } catch (error) {

        console.error("Error al cargar excursiones:", error);

        calendarioDias.innerHTML = `
            <p class="mensaje-error">
                No se pudo cargar el calendario.
            </p>
        `;
    }
};

// =====================================
// FECHA LOCAL EN FORMATO YYYY-MM-DD
// =====================================

const fechaLocalISO = (fecha) => {

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
};

// =====================================
// DIBUJAR CALENDARIO
// =====================================

const dibujarCalendario = () => {

    const anio = fechaCalendario.getFullYear();
    const mes = fechaCalendario.getMonth();

    const nombreMes = fechaCalendario.toLocaleDateString("es-AR", {
        month: "long",
        year: "numeric"
    });

    mesActual.textContent =
        nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);

    calendarioDias.innerHTML = "";

    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    let diaSemana = primerDia.getDay();

    // Convertir domingo 0 a 7 para empezar el calendario en lunes
    if (diaSemana === 0) {
        diaSemana = 7;
    }

    for (let i = 1; i < diaSemana; i++) {

        const espacio = document.createElement("div");
        espacio.classList.add("dia-calendario", "dia-vacio");

        calendarioDias.appendChild(espacio);
    }

    const hoy = fechaLocalISO(new Date());

    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {

        const fecha = new Date(anio, mes, dia);
        const fechaISO = fechaLocalISO(fecha);

        const excursionesDia = excursionesDelGuia.filter(excursion => {
            return fechaDeBaseDatos(excursion.fecha) === fechaISO;
        });

        const excursionDisponible = excursionesDia.find(excursion => {

            const tieneReservaActiva = excursion.reservas?.some(reserva => {
                return reserva.estado !== "CANCELADA";
            });

            return !tieneReservaActiva;
        });

        const tieneExcursionOcupada = excursionesDia.some(excursion => {
            return excursion.reservas?.some(reserva => {
                return reserva.estado !== "CANCELADA";
            });
        });

        const boton = document.createElement("button");

        boton.type = "button";
        boton.classList.add("dia-calendario");
        boton.textContent = dia;

        if (fechaISO < hoy) {

            boton.classList.add("dia-pasado");
            boton.disabled = true;

        } else if (excursionDisponible) {

            boton.classList.add("dia-disponible");

            boton.addEventListener("click", () => {
                seleccionarFecha(excursionDisponible);
            });

        } else if (tieneExcursionOcupada) {

            boton.classList.add("dia-ocupado");
            boton.disabled = true;

        } else {

            boton.classList.add("dia-sin-excursion");
            boton.disabled = true;
        }

        calendarioDias.appendChild(boton);
    }
};

// =====================================
// CONVERTIR FECHA DE BASE DE DATOS
// =====================================

const fechaDeBaseDatos = (fecha) => {

    if (typeof fecha === "string") {
        return fecha.slice(0, 10);
    }

    return fechaLocalISO(new Date(fecha));
};

// =====================================
// CAMBIAR DE MES
// =====================================

document.getElementById("mesAnterior").addEventListener("click", () => {

    fechaCalendario.setMonth(fechaCalendario.getMonth() - 1);

    dibujarCalendario();
});

document.getElementById("mesSiguiente").addEventListener("click", () => {

    fechaCalendario.setMonth(fechaCalendario.getMonth() + 1);

    dibujarCalendario();
});

// =====================================
// SELECCIONAR FECHA
// =====================================

const seleccionarFecha = (excursion) => {

    excursionSeleccionada = excursion;

    const fecha = fechaDeBaseDatos(excursion.fecha).split("-");

    const fechaFormateada =
        `${fecha[2]}/${fecha[1]}/${fecha[0]}`;

    const horaInicio = String(excursion.hora_inicio).slice(11, 16);
    const horaFin = String(excursion.hora_fin).slice(11, 16);

    datosExcursionSeleccionada.innerHTML = `
        <h3>Resumen de tu excursión</h3>

        <p>
            <strong>Guía:</strong>
            ${escaparHTML(guiaSeleccionado.nombre)}
            ${escaparHTML(guiaSeleccionado.apellido)}
        </p>

        <p>
            <strong>Fecha:</strong>
            ${fechaFormateada}
        </p>

        <p>
            <strong>Horario:</strong>
            ${escaparHTML(horaInicio)} a ${escaparHTML(horaFin)}
        </p>
    `;

    seccionReserva.classList.remove("oculto");

    mensajeReserva.textContent = "";

    dibujarCalendario();

    document.querySelectorAll(".dia-calendario").forEach(boton => {

        if (
            Number(boton.textContent) === Number(fecha[2]) &&
            boton.classList.contains("dia-disponible")
        ) {
            boton.classList.add("dia-seleccionado");
        }
    });

    seccionReserva.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
};

// =====================================
// OBTENER DATOS DEL CLIENTE
// =====================================
function obtenerDatosCliente() {

    const sesionGuardada = localStorage.getItem("usuario");

    if (!sesionGuardada) {
        return null;
    }

    const usuario = JSON.parse(sesionGuardada);

    if (!usuario.perfil || !usuario.perfil.cliente) {
        return null;
    }

    return {
        id_usuario: usuario.id_usuario,
        id_cliente: usuario.perfil.cliente.id_cliente
    };
}

// =====================================
// CREAR RESERVA
// =====================================

formularioReserva.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!excursionSeleccionada) {
        mensajeReserva.textContent = "Primero seleccioná una fecha.";
        return;
    }

    const cliente = obtenerDatosCliente();

    if (!cliente) {
        mensajeReserva.textContent =
            "No se encontraron los datos de tu sesión. Volvé a iniciar sesión.";
        return;
    }

    const cantidadPersonas = Number(
        document.getElementById("cantidadPersonas").value
    );

    const datosReserva = {
        id_cliente: cliente.id_cliente,
        id_usuario: cliente.id_usuario,
        id_excursion_programada:
            excursionSeleccionada.id_excursion_programada,
        cantidad_personas: cantidadPersonas
    };

    try {

        const boton = formularioReserva.querySelector("button");

        boton.disabled = true;
        boton.textContent = "Procesando reserva...";

        const respuesta = await fetch(API_RESERVAS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosReserva)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo realizar la reserva"
            );
        }

        mensajeReserva.textContent =
            "¡Tu reserva fue creada correctamente! Estado: PENDIENTE.";

        formularioReserva.reset();

        excursionSeleccionada = null;

        seccionReserva.classList.add("oculto");

        await cargarExcursionesGuia(guiaSeleccionado.id_guia);

    } catch (error) {

        mensajeReserva.textContent = error.message;

        console.error("Error al crear reserva:", error);

    } finally {

        const boton = formularioReserva.querySelector("button");

        boton.disabled = false;
        boton.textContent = "Realizar reserva";
    }
});
// =====================================
// MOSTRAR USUARIO EN NAVBAR
// =====================================

function mostrarUsuarioSesion() {

    const sesionGuardada = localStorage.getItem("usuario");

    if (!sesionGuardada) {
        return;
    }

    const usuario = JSON.parse(sesionGuardada);

    const cliente = usuario.perfil?.cliente;

    const elementoNombre = document.getElementById("nombreUsuario");

    if (!elementoNombre) {
        return;
    }

    if (cliente) {

        const nombreCompleto = `${cliente.nombre || ""} ${cliente.apellido || ""}`.trim();

        elementoNombre.textContent = nombreCompleto || usuario.correo_electronico;

    } else {

        elementoNombre.textContent = usuario.correo_electronico;

    }

}

mostrarUsuarioSesion();

// =====================================
// EVITAR INSERTAR HTML NO CONFIABLE
// =====================================

const escaparHTML = (valor) => {

    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
};

// =====================================
// INICIAR PANEL
// =====================================

cargarServicios();
