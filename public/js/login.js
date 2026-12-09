
const API_LOGIN = "/api/auth/login";

const formulario = document.getElementById("formLogin");
const inputCorreo = document.getElementById("correo_electronico");
const inputContrasena = document.getElementById("contrasena");
const mensaje = document.getElementById("mensaje");
const btnLogin = document.getElementById("btnLogin");
const btnMostrar = document.getElementById("mostrarContrasena");

// =====================================
// MOSTRAR / OCULTAR CONTRASEÑA
// =====================================

btnMostrar.addEventListener("click", () => {

    if (inputContrasena.type === "password") {
        inputContrasena.type = "text";
        btnMostrar.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        inputContrasena.type = "password";
        btnMostrar.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }

});

// =====================================
// MOSTRAR MENSAJES
// =====================================

const mostrarMensaje = (texto, tipo) => {

    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;

};

// =====================================
// INICIAR SESIÓN
// =====================================

formulario.addEventListener("submit", async (event) => {

    event.preventDefault();

    const correo_electronico = inputCorreo.value.trim();
    const contrasena = inputContrasena.value;

    btnLogin.disabled = true;
    btnLogin.innerHTML = "Ingresando...";

    mensaje.className = "mensaje";
    mensaje.textContent = "";

    try {

        const respuesta = await fetch(API_LOGIN, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                correo_electronico,
                contrasena
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || "No se pudo iniciar sesión");
        }

        const usuario = datos.usuario;

        // Verificar rol y redirigir
        if (usuario.paneles.includes("ADMIN")) {

            guardarSesion(usuario);

            mostrarMensaje("Bienvenido al panel administrador", "exito");

            window.location.href = "pages/admin.html";

        } else if (usuario.paneles.includes("CLIENTE")) {

            guardarSesion(usuario);

            mostrarMensaje("Bienvenido al sistema", "exito");

            window.location.href = "pages/panelCliente.html";

        } else if (usuario.paneles.includes("GUIA")) {

            mostrarMensaje(
                "El panel de guía todavía no está disponible.",
                "error"
            );

        } else {

            throw new Error("El usuario no tiene un panel habilitado");

        }

    } catch (error) {

        mostrarMensaje(error.message, "error");

    } finally {

        btnLogin.disabled = false;
        btnLogin.innerHTML = 'Ingresar <i class="fa-solid fa-arrow-right"></i>';

    }

});

// =====================================
// GUARDAR DATOS DE SESIÓN
// =====================================

function guardarSesion(usuario) {

    const sesion = {
        id_usuario: usuario.id_usuario,
        correo_electronico: usuario.correo_electronico,
        roles: usuario.roles,
        paneles: usuario.paneles,
        perfil: usuario.perfil
    };

    localStorage.setItem("usuario", JSON.stringify(sesion));

}
