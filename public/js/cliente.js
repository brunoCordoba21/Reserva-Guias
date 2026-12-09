
const API_SERVICIOS = "/api/servicios";
const API_GUIAS = "/api/guias";

// Elementos del HTML
const contenedorServicios = document.getElementById("contenedorServicios");
const contenedorGuias = document.getElementById("contenedorGuias");
const textoGuias = document.getElementById("textoGuias");

// Guardamos el servicio seleccionado
let servicioSeleccionado = null;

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

        // Mostrar solamente servicios activos
        const serviciosActivos = servicios.filter(
            servicio => servicio.estado === "ACTIVO"
        );

        if (serviciosActivos.length === 0) {
            contenedorServicios.innerHTML = `
                <p class="mensaje-vacio">
                    Actualmente no hay servicios disponibles.
                </p>
            `;
            return;
        }

        contenedorServicios.innerHTML = "";

        serviciosActivos.forEach(servicio => {

            const duracion = servicio.duracion_min_horas !== null &&
                servicio.duracion_max_horas !== null
                ? `${servicio.duracion_min_horas} a ${servicio.duracion_max_horas} horas`
                : "Duración a confirmar";

            const precio = Number(servicio.precio).toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
                maximumFractionDigits: 0
            });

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

                <p class="precio">
                    ${precio}
                </p>

                <button
                    class="btn-seleccionar"
                    data-id="${servicio.id_servicio}">
                    Ver guías disponibles
                </button>
            `;

            contenedorServicios.appendChild(tarjeta);

        });

        // Agregar evento a los botones
        const botones = document.querySelectorAll(".btn-seleccionar");

        botones.forEach(boton => {

            boton.addEventListener("click", () => {

                const idServicio = Number(boton.dataset.id);

                seleccionarServicio(idServicio);

            });

        });

    } catch (error) {

        console.error("Error al cargar servicios:", error);

        contenedorServicios.innerHTML = `
            <p class="mensaje-error">
                No se pudieron cargar los servicios.
                Verificá que el servidor esté funcionando.
            </p>
        `;
    }
};

// =====================================
// SELECCIONAR SERVICIO
// =====================================

const seleccionarServicio = async (idServicio) => {

    servicioSeleccionado = idServicio;

    // Marcar visualmente el servicio seleccionado
    const tarjetas = document.querySelectorAll(".tarjeta-servicio");

    tarjetas.forEach(tarjeta => {
        tarjeta.classList.remove("seleccionado");
    });

    const botonSeleccionado = document.querySelector(
        `.btn-seleccionar[data-id="${idServicio}"]`
    );

    if (botonSeleccionado) {
        botonSeleccionado
            .closest(".tarjeta-servicio")
            .classList.add("seleccionado");
    }

    // Buscar el nombre del servicio seleccionado
    const nombreServicio = botonSeleccionado
        .closest(".tarjeta-servicio")
        .querySelector("h3").textContent;

    textoGuias.textContent = `Guías disponibles para ${nombreServicio}`;

    contenedorGuias.innerHTML = `
        <p class="mensaje-carga">
            Buscando guías disponibles...
        </p>
    `;

    // Consultar los guías del servicio
    await cargarGuias(idServicio);
};

// =====================================
// CARGAR GUIAS POR SERVICIO
// =====================================

const cargarGuias = async (idServicio) => {

    try {

        const respuesta = await fetch(
            `${API_GUIAS}/servicio/${idServicio}`
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "Error al buscar guías");
        }

        // Si no hay guías disponibles
        if (resultado.length === 0) {

            contenedorGuias.innerHTML = `
                <div class="mensaje-vacio">
                    <p>
                        No hay guías disponibles para este servicio
                        en este momento.
                    </p>
                </div>
            `;

            return;
        }

        contenedorGuias.innerHTML = "";

        resultado.forEach(guia => {

            const tarifa = guia.tarifa_base !== null
                ? Number(guia.tarifa_base).toLocaleString("es-AR", {
                    style: "currency",
                    currency: "ARS",
                    maximumFractionDigits: 0
                })
                : "Consultar tarifa";

            const tarjeta = document.createElement("article");

            tarjeta.classList.add("tarjeta-guia");

            tarjeta.innerHTML = `
                <h3>
                    ${escaparHTML(guia.nombre)}
                    ${escaparHTML(guia.apellido)}
                </h3>

                <span class="estado-guia">
                    Guía activo
                </span>

                <p class="dato-guia">
                    <strong>Experiencia:</strong>
                    ${guia.experiencia !== null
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

                <p class="tarifa-guia">
                    ${tarifa}
                </p>
            `;

            contenedorGuias.appendChild(tarjeta);

        });

    } catch (error) {

        console.error("Error al cargar guías:", error);

        contenedorGuias.innerHTML = `
            <p class="mensaje-error">
                No se pudieron cargar los guías.
                Intentá nuevamente.
            </p>
        `;
    }
};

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
