// ==========================================================================
// 1. CONFIGURACIÓN Y SELECTORES DEL DOM
// ==========================================================================
const API_URL = 'https://6b0c8c9f4c1437f1e5159643.mockapi.io/productos';

const contenedorProductos = document.getElementById('productos-contenedor');
const btnAbrirCarrito = document.getElementById('btn-abrir-carrito');
const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
const panelCarrito = document.getElementById('panel-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');

const formularioContacto = document.getElementById('formulario-contacto');
const mensajeFormulario = document.getElementById('mensaje-formulario');

// Estado del carrito (recuperado de localStorage si existe)
let carrito = JSON.parse(localStorage.getItem('carrito_ferreteria')) || [];
let productosCatalogo = [];

// ==========================================================================
// 2. CONSUMO DE API REST (FETCH) Y RENDERIZADO DE PRODUCTOS
// ==========================================================================
async function obtenerProductos() {
    try {
        contenedorProductos.innerHTML = '<p>Cargando catálogo...</p>';
        const respuesta = await fetch(API_URL);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        productosCatalogo = await respuesta.json();
        renderizarProductos(productosCatalogo);
    } catch (error) {
        console.error('Error al cargar los productos:', error);
        contenedorProductos.innerHTML = '<p>No se pudieron cargar los productos. Intentá nuevamente más tarde.</p>';
    }
}

function renderizarProductos(productos) {
    contenedorProductos.innerHTML = '';

    productos.forEach(producto => {
        const card = document.createElement('div');
        card.classList.add('card');

        const precioFormateado = Number(producto.precio).toLocaleString('es-AR');

        card.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.titulo}">
            <h3>${producto.titulo}</h3>
            <p>${producto.descripcion}</p>
            <span class="precio">$${precioFormateado}</span>
            <button class="btn-agregar" data-id="${producto.id}" aria-label="Agregar ${producto.titulo} al carrito">
                Agregar al carrito
            </button>
        `;

        contenedorProductos.appendChild(card);
    });

    // Asignar eventos a los botones recién creados
    document.querySelectorAll('.btn-agregar').forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idProducto = e.target.getAttribute('data-id');
            agregarAlCarrito(idProducto);
        });
    });
}

// ==========================================================================
// 3. LÓGICA DEL CARRITO DE COMPRAS Y LOCALSTORAGE
// ==========================================================================
function guardarCarrito() {
    localStorage.setItem('carrito_ferreteria', JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
    const productoEncontrado = productosCatalogo.find(prod => String(prod.id) === String(id));
    if (!productoEncontrado) return;

    const itemEnCarrito = carrito.find(item => String(item.id) === String(id));

    if (itemEnCarrito) {
        itemEnCarrito.cantidad += 1;
    } else {
        carrito.push({
            id: productoEncontrado.id,
            titulo: productoEncontrado.titulo,
            precio: Number(productoEncontrado.precio),
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarInterfazCarrito();
    panelCarrito.classList.remove('oculto');
}

function cambiarCantidad(id, delta) {
    const item = carrito.find(prod => String(prod.id) === String(id));
    if (!item) return;

    item.cantidad += delta;

    if (item.cantidad <= 0) {
        eliminarDelCarrito(id);
    } else {
        guardarCarrito();
        actualizarInterfazCarrito();
    }
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => String(item.id) !== String(id));
    guardarCarrito();
    actualizarInterfazCarrito();
}

function actualizarInterfazCarrito() {
    listaCarrito.innerHTML = '';

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p style="text-align: center; color: #64748b;">El carrito está vacío.</p>';
        contadorCarrito.textContent = '0';
        totalCarrito.textContent = '0';
        return;
    }

    let totalUnidades = 0;
    let sumaTotal = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        totalUnidades += item.cantidad;
        sumaTotal += subtotal;

        const divItem = document.createElement('div');
        divItem.classList.add('item-carrito');

        divItem.innerHTML = `
            <div class="item-info">
                <h4>${item.titulo}</h4>
                <p>$${item.precio.toLocaleString('es-AR')} x ${item.cantidad} = $${subtotal.toLocaleString('es-AR')}</p>
            </div>
            <div class="item-controles">
                <button class="btn-restar" data-id="${item.id}" aria-label="Restar una unidad de ${item.titulo}">-</button>
                <span>${item.cantidad}</span>
                <button class="btn-sumar" data-id="${item.id}" aria-label="Sumar una unidad de ${item.titulo}">+</button>
                <button class="btn-eliminar" data-id="${item.id}" aria-label="Eliminar ${item.titulo} del carrito">🗑</button>
            </div>
        `;

        listaCarrito.appendChild(divItem);
    });

    contadorCarrito.textContent = totalUnidades;
    totalCarrito.textContent = sumaTotal.toLocaleString('es-AR');

    // Eventos de los botones internos del carrito
    document.querySelectorAll('.btn-restar').forEach(btn => {
        btn.addEventListener('click', () => cambiarCantidad(btn.dataset.id, -1));
    });

    document.querySelectorAll('.btn-sumar').forEach(btn => {
        btn.addEventListener('click', () => cambiarCantidad(btn.dataset.id, 1));
    });

    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', () => eliminarDelCarrito(btn.dataset.id));
    });
}

// ==========================================================================
// 4. EVENTOS DEL PANEL DEL CARRITO Y SIMULACIÓN DE COMPRA
// ==========================================================================
btnAbrirCarrito.addEventListener('click', () => {
    panelCarrito.classList.remove('oculto');
});

btnCerrarCarrito.addEventListener('click', () => {
    panelCarrito.classList.add('oculto');
});

panelCarrito.addEventListener('click', (e) => {
    if (e.target === panelCarrito) {
        panelCarrito.classList.add('oculto');
    }
});

btnFinalizarCompra.addEventListener('click', () => {
    if (carrito.length === 0) {
        alert('Tu carrito está vacío. Agregá algún producto antes de finalizar la compra.');
        return;
    }

    alert('¡Gracias por tu compra en Ferretería Anselmo! Tu pedido ha sido procesado con éxito. :)');
    carrito = [];
    guardarCarrito();
    actualizarInterfazCarrito();
    panelCarrito.classList.add('oculto');
});

// ==========================================================================
// 5. VALIDACIÓN DEL FORMULARIO DE CONTACTO Y ENVÍO A FORMSPREE
// ==========================================================================
formularioContacto.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nombre || !email || !mensaje) {
        mostrarEstadoFormulario('Por favor, completá todos los campos obligatorios.', '#dc2626');
        return;
    }

    if (!regexEmail.test(email)) {
        mostrarEstadoFormulario('Ingresá un formato de correo electrónico válido.', '#dc2626');
        return;
    }

    try {
        mostrarEstadoFormulario('Enviando consulta...', '#1e293b');
        const datosFormulario = new FormData(formularioContacto);

        const respuesta = await fetch(formularioContacto.action, {
            method: 'POST',
            body: datosFormulario,
            headers: { 'Accept': 'application/json' }
        });

        if (respuesta.ok) {
            mostrarEstadoFormulario('¡Consulta enviada con éxito! Te responderemos a la brevedad.', '#059669');
            formularioContacto.reset();
        } else {
            mostrarEstadoFormulario('Hubo un problema al enviar el formulario. Intentá de nuevo.', '#dc2626');
        }
    } catch (error) {
        mostrarEstadoFormulario('Error de conexión al enviar la consulta.', '#dc2626');
    }
});

function mostrarEstadoFormulario(texto, color) {
    mensajeFormulario.textContent = texto;
    mensajeFormulario.style.color = color;
}

// ==========================================================================
// 6. INICIALIZACIÓN
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    obtenerProductos();
    actualizarInterfazCarrito();
});
