
/* =========================================
   HOTDOGER - SISTEMA DE ANIMACIONES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // 1. ANIMACIÓN DE ENTRADA DEL INICIO

    const hero = document.querySelector(".hero-content");
    const heroImage = document.querySelector(".hero-image");

    if (hero) {
        hero.classList.add("hero-entrada");
    }

    if (heroImage) {
        heroImage.classList.add("imagen-entrada");
    }

    // 2. ANIMACIONES AL HACER SCROLL

    const elementos = document.querySelectorAll(
        "section:not(#inicio) .subtitulo, " +
        "section:not(#inicio) h2, " +
        "section:not(#inicio) > div > p, " +
        ".producto, .promo, .contacto-contenido, .footer-contenido"
    );

    elementos.forEach((elemento, index) => {
        elemento.classList.add("reveal");

        // Pequeño retraso para crear una secuencia
        elemento.style.transitionDelay =
            `${(index % 3) * 100}ms`;
    });

    const observador = new IntersectionObserver((entradas) => {

        entradas.forEach((entrada) => {

            if (entrada.isIntersecting) {
                entrada.target.classList.add("visible");

                observador.unobserve(entrada.target);
            }

        });

    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
    });

    elementos.forEach((elemento) => {
        observador.observe(elemento);
    });

    // 3. SOMBRA DINÁMICA DEL ENCABEZADO

    const header = document.querySelector("header");

    function actualizarHeader() {

        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("header-scroll");
        } else {
            header.classList.remove("header-scroll");
        }

    }

    window.addEventListener("scroll", actualizarHeader, {
        passive: true
    });

    actualizarHeader();

    // 4. BARRA DE PROGRESO DE LECTURA

    const progreso = document.createElement("div");

    progreso.classList.add("barra-progreso");

    document.body.appendChild(progreso);

    function actualizarProgreso() {

        const altura =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const porcentaje = altura > 0
            ? (window.scrollY / altura) * 100
            : 0;

        progreso.style.width = porcentaje + "%";

    }

    window.addEventListener("scroll", actualizarProgreso, {
        passive: true
    });

    actualizarProgreso();

    // 5. EFECTO INTERACTIVO EN LOS BOTONES

    const botones = document.querySelectorAll(
        ".btn-principal, .btn-pedir"
    );

    botones.forEach((boton) => {

        boton.addEventListener("click", (evento) => {

            const circulo = document.createElement("span");

            circulo.classList.add("efecto-click");

            const rectangulo = boton.getBoundingClientRect();

            const x = evento.clientX - rectangulo.left;
            const y = evento.clientY - rectangulo.top;

            circulo.style.left = x + "px";
            circulo.style.top = y + "px";

            boton.appendChild(circulo);

            setTimeout(() => {
                circulo.remove();
            }, 600);

        });

    });

    // 6. ANIMACIÓN SUAVE DE LAS IMÁGENES

    const imagenes = document.querySelectorAll(
        ".producto img, .hero-image img"
    );

    imagenes.forEach((imagen) => {

        imagen.addEventListener("load", () => {
            imagen.classList.add("imagen-cargada");
        });

        if (imagen.complete) {
            imagen.classList.add("imagen-cargada");
        }

    });

    // 7. ANIMACIÓN DEL LOGO

    const logo = document.querySelector(".logo h1");

    if (logo) {
        logo.addEventListener("mouseenter", () => {
            logo.classList.add("logo-animado");
        });

        logo.addEventListener("animationend", () => {
            logo.classList.remove("logo-animado");
        });
    }

    // 8. AÑO AUTOMÁTICO DEL FOOTER

    const copyright = document.querySelector(".copyright");

    if (copyright) {
        copyright.textContent =
            `© ${new Date().getFullYear()} Hotdoger. Todos los derechos reservados.`;
    }

});