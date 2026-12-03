/* =====================================================
   HOTDOGER · JAVASCRIPT DEL ÁREA DE CLIENTES
   Se carga al final de clientes.html. Qué hace:
   1. Saluda al cliente por su nombre y según la hora
   2. Anima los contadores y la barra de puntos
   3. Resalta en el menú la sección que se está viendo
   4. Muestra los elementos con un efecto al hacer scroll
   5. Carrito de pedido (se envía por WhatsApp)
   6. Botón "Repetir" en el historial de pedidos

   Si el JavaScript falla o está desactivado, la página
   sigue funcionando con los enlaces normales de WhatsApp.
===================================================== */
(function () {
    'use strict';

    document.documentElement.classList.add('js');

    /* ---------- Configuración (lo único que quizá quieras cambiar) ---------- */

    // Número de WhatsApp del negocio, con indicativo y sin "+" ni espacios.
    // Ejemplo: '573001234567'. Si lo dejas vacío, WhatsApp deja elegir el contacto.
    const NUMERO_WHATSAPP = '';

    const PESOS_POR_PUNTO = 1000;      // "Ganas 1 punto por cada $1.000"
    const MAX_POR_PRODUCTO = 20;
    const CLAVE_CARRITO = 'hotdoger_carrito';
    const CLAVE_SESION = 'hotdoger_cliente';

    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Utilidades ---------- */

    function leer(clave, porDefecto) {
        try {
            const valor = localStorage.getItem(clave);
            return valor ? JSON.parse(valor) : porDefecto;
        } catch (e) {
            return porDefecto;
        }
    }

    function guardar(clave, valor) {
        try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ }
    }

    function borrar(clave) {
        try { localStorage.removeItem(clave); } catch (e) { /* sin almacenamiento */ }
    }

    // 13500 -> "$13.500"
    function dinero(numero) {
        return '$' + String(Math.round(numero)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    // "COMBO CLÁSICO" -> "Combo Clásico" (los nombres que ya vienen normales no se tocan)
    function aTitulo(texto) {
        if (texto !== texto.toUpperCase()) return texto;
        return texto.toLowerCase().replace(/(^|\s)\S/g, function (letra) { return letra.toUpperCase(); });
    }

    function crear(etiqueta, clase, texto) {
        const el = document.createElement(etiqueta);
        if (clase) el.className = clase;
        if (texto !== undefined) el.textContent = texto;
        return el;
    }

    /* ---------- Catálogo: se lee del propio HTML ---------- */
    // Así, si cambias un nombre o un precio en clientes.html, el carrito se entera solo.

    function leerProducto(tarjeta) {
        const titulo = tarjeta.querySelector('h3');
        const precio = tarjeta.querySelector('h4');
        if (!titulo || !precio) return null;
        const nombre = aTitulo(titulo.textContent.trim());
        const imagen = tarjeta.querySelector('img');
        return {
            id: nombre.toLowerCase(),
            nombre: nombre,
            precio: parseInt(precio.textContent.replace(/\D/g, ''), 10) || 0,
            img: imagen ? imagen.getAttribute('src') : ''
        };
    }

    const catalogo = new Map();
    document.querySelectorAll('#menu .producto, #promociones .promo').forEach(function (tarjeta) {
        const producto = leerProducto(tarjeta);
        if (producto) catalogo.set(producto.id, producto);
    });

    /* =====================================================
       1. SALUDO PERSONALIZADO
    ===================================================== */
    (function saludo() {
        const sesion = leer(CLAVE_SESION, null);
        const nombre = document.querySelector('#mi-cuenta h2 span');
        if (sesion && sesion.nombre && nombre) nombre.textContent = sesion.nombre;

        const subtitulo = document.querySelector('#mi-cuenta .subtitulo');
        if (subtitulo) {
            const hora = new Date().getHours();
            const momento = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
            subtitulo.textContent = momento + ' · bienvenido de nuevo';
        }
    })();

    /* =====================================================
       2. CONTADORES Y BARRA DE PUNTOS ANIMADOS
    ===================================================== */
    (function cuenta() {
        const zona = document.querySelector('.tarjetas-cuenta');
        if (!zona || sinMovimiento || !('IntersectionObserver' in window)) return;

        const numeros = zona.querySelectorAll('.dato h4');
        const barra = zona.querySelector('.barra-avance');
        const finales = Array.prototype.map.call(numeros, function (n) { return parseInt(n.textContent, 10); });
        const anchoFinal = barra ? barra.style.width : '';

        // Estado inicial (en cero) antes de que se vea
        numeros.forEach(function (n, i) { if (!isNaN(finales[i])) n.textContent = '0'; });
        if (barra) barra.style.width = '0';

        function animar() {
            const duracion = 1200;
            const inicio = performance.now();
            function paso(ahora) {
                const t = Math.min((ahora - inicio) / duracion, 1);
                const suave = 1 - Math.pow(1 - t, 3);
                numeros.forEach(function (n, i) {
                    if (!isNaN(finales[i])) n.textContent = Math.round(finales[i] * suave);
                });
                if (t < 1) requestAnimationFrame(paso);
            }
            requestAnimationFrame(paso);
            if (barra) requestAnimationFrame(function () { requestAnimationFrame(function () { barra.style.width = anchoFinal; }); });
        }

        const observador = new IntersectionObserver(function (entradas) {
            if (entradas[0].isIntersecting) {
                observador.disconnect();
                animar();
            }
        }, { threshold: 0.4 });
        observador.observe(zona);
    })();

    /* =====================================================
       3. MENÚ: SOMBRA AL BAJAR Y SECCIÓN ACTIVA
    ===================================================== */
    (function menu() {
        const encabezado = document.querySelector('header');
        if (encabezado) {
            const revisar = function () { encabezado.classList.toggle('con-sombra', window.scrollY > 10); };
            window.addEventListener('scroll', revisar, { passive: true });
            revisar();
        }

        if (!('IntersectionObserver' in window)) return;
        const enlaces = new Map();
        document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) {
            enlaces.set(a.getAttribute('href').slice(1), a);
        });

        const observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (!entrada.isIntersecting || !enlaces.has(entrada.target.id)) return;
                enlaces.forEach(function (a) { a.classList.remove('activo'); });
                enlaces.get(entrada.target.id).classList.add('activo');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        enlaces.forEach(function (a, id) {
            const seccion = document.getElementById(id);
            if (seccion) observador.observe(seccion);
        });
    })();

    /* =====================================================
       4. APARICIÓN SUAVE AL HACER SCROLL
    ===================================================== */
    (function aparecer() {
        if (sinMovimiento || !('IntersectionObserver' in window)) return;

        const objetivos = document.querySelectorAll(
            'section:not(#mi-cuenta) .titulo-bloque, .menu-titulo, .promociones-titulo,' +
            '.producto, .promo, .caja-tabla, #pedido .btn-principal, #historial .btn-principal'
        );

        const observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (!entrada.isIntersecting) return;
                const el = entrada.target;
                observador.unobserve(el);
                el.classList.add('visible');
                // Al terminar quitamos las clases para no estorbar el efecto hover de las tarjetas
                setTimeout(function () {
                    el.classList.remove('reveal', 'visible');
                    el.style.transitionDelay = '';
                }, 1000);
            });
        }, { threshold: 0.15 });

        objetivos.forEach(function (el) {
            const posicion = Array.prototype.indexOf.call(el.parentNode.children, el);
            el.style.transitionDelay = (posicion % 3) * 90 + 'ms';
            el.classList.add('reveal');
            observador.observe(el);
        });
    })();

    /* =====================================================
       5. CARRITO DE PEDIDO
    ===================================================== */

    // Estructura (solo texto fijo; los datos de los productos se agregan con textContent)
    const contenedor = document.createElement('div');
    contenedor.innerHTML =
        '<button class="carrito-boton" type="button" aria-label="Abrir mi pedido">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' +
            '<span class="carrito-contador" aria-hidden="true">0</span>' +
            '<span class="carrito-total-mini"></span>' +
        '</button>' +
        '<div class="carrito-fondo"></div>' +
        '<aside class="carrito-panel" role="dialog" aria-modal="true" aria-labelledby="carrito-titulo" aria-hidden="true">' +
            '<div class="carrito-cabecera">' +
                '<h3 id="carrito-titulo">Tu pedido</h3>' +
                '<button class="carrito-cerrar" type="button" aria-label="Cerrar mi pedido">&times;</button>' +
            '</div>' +
            '<div class="carrito-lista"></div>' +
            '<p class="carrito-vacio">Aún no has agregado nada.<br>Elige algo del menú o de los combos.</p>' +
            '<div class="carrito-pie">' +
                '<label for="carrito-nota">Notas para tu pedido (opcional)</label>' +
                '<textarea id="carrito-nota" rows="2" maxlength="200" placeholder="Ej: sin cebolla, con extra queso"></textarea>' +
                '<div class="carrito-fila"><span>Total</span><strong class="carrito-total">$0</strong></div>' +
                '<p class="carrito-puntos"></p>' +
                '<button class="btn-principal carrito-enviar" type="button">Enviar pedido por WhatsApp</button>' +
                '<button class="carrito-vaciar" type="button">Vaciar pedido</button>' +
            '</div>' +
        '</aside>' +
        '<div class="aviso-zona" aria-live="polite"></div>';
    while (contenedor.firstChild) document.body.appendChild(contenedor.firstChild);

    const botonCarrito = document.querySelector('.carrito-boton');
    const contador = document.querySelector('.carrito-contador');
    const totalMini = document.querySelector('.carrito-total-mini');
    const fondo = document.querySelector('.carrito-fondo');
    const panel = document.querySelector('.carrito-panel');
    const lista = document.querySelector('.carrito-lista');
    const vacio = document.querySelector('.carrito-vacio');
    const pie = document.querySelector('.carrito-pie');
    const totalTexto = document.querySelector('.carrito-total');
    const puntosTexto = document.querySelector('.carrito-puntos');
    const nota = document.getElementById('carrito-nota');
    const zonaAvisos = document.querySelector('.aviso-zona');
    panel.inert = true;

    // Carrito guardado: solo se conservan productos que todavía existen en el menú
    let carrito = leer(CLAVE_CARRITO, []);
    carrito = (Array.isArray(carrito) ? carrito : []).filter(function (item) {
        const actual = item && catalogo.get(item.id);
        if (!actual || !(item.cantidad > 0)) return false;
        item.nombre = actual.nombre;
        item.precio = actual.precio;       // por si cambiaste el precio en el HTML
        item.img = actual.img;
        item.cantidad = Math.min(Math.floor(item.cantidad), MAX_POR_PRODUCTO);
        return true;
    });

    function aviso(texto) {
        zonaAvisos.textContent = '';          // solo se muestra el aviso más reciente
        const el = crear('div', 'aviso', texto);
        zonaAvisos.appendChild(el);
        requestAnimationFrame(function () { el.classList.add('visible'); });
        setTimeout(function () {
            el.classList.remove('visible');
            setTimeout(function () { el.remove(); }, 300);
        }, 2600);
    }

    function totales() {
        let cantidad = 0;
        let total = 0;
        carrito.forEach(function (item) {
            cantidad += item.cantidad;
            total += item.cantidad * item.precio;
        });
        return { cantidad: cantidad, total: total };
    }

    function boton(texto, etiqueta, accion) {
        const b = crear('button', '', texto);
        b.type = 'button';
        b.setAttribute('aria-label', etiqueta);
        b.addEventListener('click', accion);
        return b;
    }

    function render() {
        const t = totales();

        lista.textContent = '';
        carrito.forEach(function (item) {
            const fila = crear('div', 'carrito-item');
            if (item.img) {
                const foto = crear('img');
                foto.src = item.img;
                foto.alt = '';
                fila.appendChild(foto);
            }
            const info = crear('div', 'carrito-info');
            info.append(crear('strong', '', item.nombre), crear('span', '', dinero(item.precio * item.cantidad)));

            const cantidad = crear('div', 'carrito-cantidad');
            cantidad.append(
                boton('−', 'Quitar uno de ' + item.nombre, function () { cambiar(item.id, -1); }),
                crear('span', '', String(item.cantidad)),
                boton('+', 'Agregar uno más de ' + item.nombre, function () { cambiar(item.id, 1); })
            );
            fila.append(info, cantidad);
            lista.appendChild(fila);
        });

        const hayItems = carrito.length > 0;
        vacio.hidden = hayItems;
        lista.hidden = !hayItems;
        pie.hidden = !hayItems;

        totalTexto.textContent = dinero(t.total);
        const puntos = Math.floor(t.total / PESOS_POR_PUNTO);
        puntosTexto.textContent = puntos > 0 ? 'Con este pedido ganas ' + puntos + (puntos === 1 ? ' punto.' : ' puntos.') : '';

        contador.textContent = t.cantidad;
        contador.classList.toggle('con-items', hayItems);
        totalMini.textContent = hayItems ? dinero(t.total) : '';
        botonCarrito.setAttribute('aria-label', hayItems ? 'Abrir mi pedido (' + t.cantidad + ' productos)' : 'Abrir mi pedido');

        guardar(CLAVE_CARRITO, carrito);
    }

    function rebotar() {
        botonCarrito.classList.remove('rebota');
        void botonCarrito.offsetWidth;      // reinicia la animación
        botonCarrito.classList.add('rebota');
    }

    function agregar(producto) {
        const existente = carrito.find(function (item) { return item.id === producto.id; });
        if (existente) {
            if (existente.cantidad >= MAX_POR_PRODUCTO) {
                aviso('Máximo ' + MAX_POR_PRODUCTO + ' unidades de ' + producto.nombre);
                return false;
            }
            existente.cantidad += 1;
        } else {
            carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, img: producto.img, cantidad: 1 });
        }
        render();
        rebotar();
        return true;
    }

    function cambiar(id, delta) {
        const item = carrito.find(function (i) { return i.id === id; });
        if (!item) return;
        item.cantidad = Math.min(item.cantidad + delta, MAX_POR_PRODUCTO);
        if (item.cantidad <= 0) carrito = carrito.filter(function (i) { return i.id !== id; });
        render();
    }

    function vaciar() {
        carrito = [];
        nota.value = '';
        render();
    }

    function abrir() {
        panel.inert = false;
        panel.classList.add('abierto');
        fondo.classList.add('abierto');
        panel.setAttribute('aria-hidden', 'false');
        document.body.classList.add('sin-scroll');
        panel.querySelector('.carrito-cerrar').focus();
    }

    function cerrar() {
        if (!panel.classList.contains('abierto')) return;
        panel.classList.remove('abierto');
        fondo.classList.remove('abierto');
        panel.setAttribute('aria-hidden', 'true');
        panel.inert = true;
        document.body.classList.remove('sin-scroll');
        botonCarrito.focus();
    }

    function enviar() {
        if (!carrito.length) return;
        const lineas = carrito.map(function (item) {
            return '• ' + item.cantidad + ' x ' + item.nombre + ' (' + dinero(item.cantidad * item.precio) + ')';
        });
        let texto = 'Hola Hotdoger, quiero pedir:\n' + lineas.join('\n') + '\nTotal: ' + dinero(totales().total);
        const comentario = nota.value.trim();
        if (comentario) texto += '\nNotas: ' + comentario;

        const url = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(texto);
        window.open(url, '_blank', 'noopener');
        aviso('Abrimos WhatsApp con tu pedido');
    }

    // Botones "Pedir" de las tarjetas: ahora agregan al carrito
    document.querySelectorAll('#menu .btn-agregar, #promociones .btn-agregar').forEach(function (b) {
        b.textContent = 'Agregar +';
    });

    document.addEventListener('click', function (evento) {
        const agregarBtn = evento.target.closest('#menu .btn-agregar, #promociones .btn-agregar');
        if (agregarBtn) {
            evento.preventDefault();
            const producto = leerProducto(agregarBtn.closest('.producto, .promo'));
            if (producto && agregar(producto)) {
                aviso(producto.nombre + ' agregado a tu pedido');
                agregarBtn.textContent = '✓ Agregado';
                agregarBtn.classList.add('agregado');
                setTimeout(function () {
                    agregarBtn.textContent = 'Agregar +';
                    agregarBtn.classList.remove('agregado');
                }, 1100);
            }
            return;
        }

        // "Pedir por WhatsApp" de la sección final: si ya hay productos, abre el carrito
        const pedirBtn = evento.target.closest('#pedido .btn-principal');
        if (pedirBtn && carrito.length) {
            evento.preventDefault();
            abrir();
        }
    });

    botonCarrito.addEventListener('click', abrir);
    fondo.addEventListener('click', cerrar);
    panel.querySelector('.carrito-cerrar').addEventListener('click', cerrar);
    panel.querySelector('.carrito-enviar').addEventListener('click', enviar);
    panel.querySelector('.carrito-vaciar').addEventListener('click', function () {
        vaciar();
        aviso('Pedido vaciado');
    });
    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape') cerrar();
    });

    render();

    /* =====================================================
       6. HISTORIAL: BOTÓN "REPETIR"
    ===================================================== */
    (function historial() {
        const tabla = document.querySelector('#historial table');
        if (!tabla) return;

        const encabezado = tabla.querySelector('thead tr');
        if (encabezado) encabezado.appendChild(crear('th'));

        tabla.querySelectorAll('tbody tr').forEach(function (fila) {
            const celda = crear('td');
            const nombre = fila.cells[1] ? fila.cells[1].textContent.trim().toLowerCase() : '';
            const producto = catalogo.get(nombre);
            if (producto) {
                const repetir = crear('button', 'btn-repetir', 'Repetir');
                repetir.type = 'button';
                repetir.setAttribute('aria-label', 'Repetir pedido: ' + producto.nombre);
                repetir.addEventListener('click', function () {
                    if (agregar(producto)) aviso(producto.nombre + ' agregado a tu pedido');
                });
                celda.appendChild(repetir);
            }
            fila.appendChild(celda);
        });
    })();

    /* =====================================================
       CERRAR SESIÓN
    ===================================================== */
    const salir = document.querySelector('.nav-links a[href$="/index.html"]');
    if (salir) {
        salir.addEventListener('click', function () {
            borrar(CLAVE_SESION);
            borrar(CLAVE_CARRITO);
        });
    }
})();
