let menuProductos = [];
let carrito = JSON.parse(localStorage.getItem('carritoPizza')) || [];

const contenedorProductos = document.getElementById('contenedor-productos');
const contenedorCarrito = document.getElementById('contenedor-carrito');
const precioTotal = document.getElementById('precio-total');
const btnVaciar = document.getElementById('btn-vaciar');
const formularioCompra = document.getElementById('formulario-compra');

const cargarProductos = async () => {
    try {
        const menu = await fetch('data/menu.json');
        menuProductos = await menu.json();
        renderizarProductos(menuProductos);
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Hubo un error al cargar el menú.'
        });
    }
};

const renderizarProductos = (productos) => {
    contenedorProductos.innerHTML = '';
    productos.forEach(producto => {
        const div = document.createElement('div');
        div.classList.add('tarjeta-producto');
        div.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p><strong>$${producto.precio}</strong></p>
            <button onclick="agregarAlCarrito(${producto.id})">Agregar al pedido</button>
        `;
        contenedorProductos.appendChild(div);
    });
};

const agregarAlCarrito = (idProducto) => {
    const productoExistente = carrito.find(item => item.id === idProducto);
    
    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        const productoSeleccionado = menuProductos.find(item => item.id === idProducto);
        carrito.push({ ...productoSeleccionado, cantidad: 1 });
    }
    
    actualizarCarrito();
    
    Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: 'Agregado al pedido',
        showConfirmButton: false,
        timer: 1000,
        toast: true
    });
};

const modificarCantidad = (idProducto, operacion) => {
    const producto = carrito.find(item => item.id === idProducto);
    
    if (operacion === 'sumar') {
        producto.cantidad++;
    } else if (operacion === 'restar' && producto.cantidad > 1) {
        producto.cantidad--;
    } else if (operacion === 'restar' && producto.cantidad === 1) {
        eliminarDelCarrito(idProducto);
        return;
    }
    
    actualizarCarrito();
};

const inputModificarCantidad = (idProducto, nuevaCantidad) => {
    const cantidadParseada = parseInt(nuevaCantidad);
    const producto = carrito.find(item => item.id === idProducto);

    if (isNaN(cantidadParseada) || cantidadParseada < 1) {
        eliminarDelCarrito(idProducto);
    } else {
        producto.cantidad = cantidadParseada;
        actualizarCarrito();
    }
};

const eliminarDelCarrito = (idProducto) => {
    carrito = carrito.filter(item => item.id !== idProducto);
    actualizarCarrito();
};

const vaciarCarrito = () => {
    carrito = [];
    actualizarCarrito();
};

const actualizarCarrito = () => {
    localStorage.setItem('carritoPizza', JSON.stringify(carrito));
    contenedorCarrito.innerHTML = '';
    carrito.forEach(producto => {
        const div = document.createElement('div');
        div.classList.add('item-carrito');
        div.innerHTML = `
            <div>
                <p>${producto.nombre}</p>
                <p>$${producto.precio * producto.cantidad}</p>
            </div>
            <div class="controles-cantidad">
                <button onclick="modificarCantidad(${producto.id}, 'restar')">-</button>
                <input type="number" value="${producto.cantidad}" min="1" onchange="inputModificarCantidad(${producto.id}, this.value)">
                <button onclick="modificarCantidad(${producto.id}, 'sumar')">+</button>
            </div>
            <button class="btn-eliminar" onclick="eliminarDelCarrito(${producto.id})">X</button>
        `;
        contenedorCarrito.appendChild(div);
    });
    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    precioTotal.innerText = total;
};

btnVaciar.addEventListener('click', () => {
    if (carrito.length > 0) {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "Se borrará todo tu pedido",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d9534f',
            cancelButtonColor: '#0275d8',
            confirmButtonText: 'Sí, vaciar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                vaciarCarrito();
            }
        });
    }
});

formularioCompra.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (carrito.length === 0) {
        Swal.fire('Atención', 'El carrito está vacío, agregá algo rico para comer.', 'info');
        return;
    }
    const nombre = document.getElementById('nombre-cliente').value;
    const direccion = document.getElementById('direccion-cliente').value;
    const DateTime = luxon.DateTime;
    const horaActual = DateTime.now();
    const horaEntrega = horaActual.plus({ minutes: 45 }).toLocaleString(DateTime.TIME_SIMPLE);

    Swal.fire({
        title: '¡Pedido Confirmado!',
        html: `Gracias <strong>${nombre}</strong>.<br>
               Tu pedido está en camino a <strong>${direccion}</strong>.<br>
               Hora estimada de llegada: <strong>${horaEntrega}</strong>`,
        icon: 'success',
        confirmButtonColor: '#5cb85c'
    }).then(() => {
        vaciarCarrito();
        formularioCompra.reset();
        document.getElementById('nombre-cliente').value = "Juan Pérez";
        document.getElementById('direccion-cliente').value = "Av. Siempre Viva 742";
    });
});

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    actualizarCarrito();
});