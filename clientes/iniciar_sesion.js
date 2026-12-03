/* =====================================================
   HOTDOGER · JAVASCRIPT DEL INICIO DE SESIÓN (CLIENTES)
   Se carga al final de iniciar_sesion.html. Qué hace:
   1. Mensajes de error claros debajo de cada campo
   2. Botón para mostrar u ocultar la contraseña
   3. "Recordarme" guarda el correo (nunca la contraseña)
   4. Guarda el nombre del cliente para saludarlo en clientes.html
   5. Animación de "Entrando…" antes de pasar a la cuenta

   Ojo: esto es una demostración, no hay servidor que
   verifique la contraseña.
===================================================== */
(function () {
    'use strict';

    const CLAVE_SESION = 'hotdoger_cliente';
    const CLAVE_RECORDAR = 'hotdoger_recordar';

    const formulario = document.querySelector('.formulario-acceso');
    if (!formulario) return;

    const correo = formulario.querySelector('#email');
    const clave = formulario.querySelector('#password');
    const recordar = formulario.querySelector('.recordar input');
    const enviar = formulario.querySelector('button[type="submit"]');

    // Los mensajes de error los mostramos nosotros (más claros que los del navegador)
    formulario.noValidate = true;

    function leer(llave) {
        try { return localStorage.getItem(llave); } catch (e) { return null; }
    }
    function guardar(llave, valor) {
        try { localStorage.setItem(llave, valor); } catch (e) { /* sin almacenamiento */ }
    }
    function borrar(llave) {
        try { localStorage.removeItem(llave); } catch (e) { /* sin almacenamiento */ }
    }

    /* ---------- Correo recordado ---------- */
    const correoGuardado = leer(CLAVE_RECORDAR);
    if (correoGuardado) {
        correo.value = correoGuardado;
        recordar.checked = true;
    }

    /* ---------- Mostrar / ocultar contraseña ---------- */
    const envoltura = document.createElement('div');
    envoltura.className = 'campo-clave';
    clave.parentNode.insertBefore(envoltura, clave);
    envoltura.appendChild(clave);

    const ver = document.createElement('button');
    ver.type = 'button';
    ver.className = 'ver-clave';
    ver.textContent = 'Mostrar';
    ver.setAttribute('aria-label', 'Mostrar contraseña');
    envoltura.appendChild(ver);

    ver.addEventListener('click', function () {
        const oculta = clave.type === 'password';
        clave.type = oculta ? 'text' : 'password';
        ver.textContent = oculta ? 'Ocultar' : 'Mostrar';
        ver.setAttribute('aria-label', oculta ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });

    /* ---------- Validación con mensajes ---------- */
    function quitarError(campo) {
        campo.classList.remove('invalido');
        campo.removeAttribute('aria-invalid');
        campo.removeAttribute('aria-describedby');
        const mensaje = document.getElementById(campo.id + '-error');
        if (mensaje) mensaje.remove();
    }

    function mostrarError(campo, texto) {
        quitarError(campo);
        campo.classList.add('invalido');
        campo.setAttribute('aria-invalid', 'true');
        const mensaje = document.createElement('p');
        mensaje.className = 'error-campo';
        mensaje.id = campo.id + '-error';
        mensaje.setAttribute('role', 'alert');
        mensaje.textContent = texto;
        campo.setAttribute('aria-describedby', mensaje.id);
        (campo.closest('.campo-clave') || campo).insertAdjacentElement('afterend', mensaje);
    }

    function revisarCorreo() {
        if (correo.validity.valueMissing || !correo.value.trim()) {
            mostrarError(correo, 'Escribe tu correo electrónico.');
            return false;
        }
        if (correo.validity.typeMismatch) {
            mostrarError(correo, 'Revisa el correo, debe verse así: nombre@correo.com');
            return false;
        }
        quitarError(correo);
        return true;
    }

    function revisarClave() {
        if (!clave.value) {
            mostrarError(clave, 'Escribe tu contraseña.');
            return false;
        }
        quitarError(clave);
        return true;
    }

    // Los errores desaparecen apenas el cliente corrige el campo
    correo.addEventListener('input', function () { if (correo.classList.contains('invalido')) revisarCorreo(); });
    clave.addEventListener('input', function () { if (clave.classList.contains('invalido')) revisarClave(); });

    /* ---------- Envío ---------- */
    function nombreDesdeCorreo(texto) {
        const primero = texto.split('@')[0].split(/[._\-+\d]+/).filter(Boolean)[0] || 'cliente';
        return primero.charAt(0).toUpperCase() + primero.slice(1).toLowerCase();
    }

    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();

        const correoBien = revisarCorreo();
        const claveBien = revisarClave();

        if (!correoBien || !claveBien) {
            (correoBien ? clave : correo).focus();
            formulario.classList.remove('tiembla');
            void formulario.offsetWidth;        // reinicia la animación
            formulario.classList.add('tiembla');
            return;
        }

        const email = correo.value.trim();
        guardar(CLAVE_SESION, JSON.stringify({ email: email, nombre: nombreDesdeCorreo(email) }));
        if (recordar.checked) guardar(CLAVE_RECORDAR, email); else borrar(CLAVE_RECORDAR);

        enviar.classList.add('cargando');
        enviar.textContent = 'Entrando…';
        setTimeout(function () {
            window.location.href = formulario.getAttribute('action') || 'clientes.html';
        }, 700);
    });
})();
