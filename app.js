
const productos = [
  { id: 1, nombre: "Martillo de uña 16 oz", precio: 25.00 },
  { id: 2, nombre: "Juego de desarmadores", precio: 38.50 },
  { id: 3, nombre: "Cinta aislante negra", precio: 5.00 },
  { id: 4, nombre: "Taladro percutor 650W", precio: 189.00 }
];

const TELEFONO_NEGOCIO = "51999999999";


let carrito = [];


const inputBuscador = document.getElementById("buscador");
const contenedorCatalogo = document.getElementById("catalogo");
const listaCarrito = document.getElementById("lista-carrito");
const spanTotal = document.getElementById("total");
const btnWhatsapp = document.getElementById("btn-whatsapp");

function mostrarProductos(lista = productos) {
  contenedorCatalogo.innerHTML = "";

  if (lista.length === 0) {
    contenedorCatalogo.innerHTML = "<p class='vacio'>No se encontraron productos.</p>";
    return;
  }

  lista.forEach((producto) => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta";
    tarjeta.innerHTML = `
      <div>
        <h3>${producto.nombre}</h3>
        <p class="precio">S/ ${producto.precio.toFixed(2)}</p>
      </div>
      <button class="btn-agregar" onclick="agregarAlCarrito(${producto.id})">
        Agregar
      </button>
    `;
    contenedorCatalogo.appendChild(tarjeta);
  });
}


inputBuscador.addEventListener("input", () => {
  const texto = inputBuscador.value.toLowerCase().trim();
  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(texto)
  );
  mostrarProductos(filtrados);
});


function agregarAlCarrito(idProducto) {
  const producto = productos.find((p) => p.id === idProducto);
  const existente = carrito.find((item) => item.id === idProducto);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  actualizarCarrito();
}

function cambiarCantidad(idProducto, cambio) {
  const item = carrito.find((p) => p.id === idProducto);
  if (!item) return;

  item.cantidad += cambio;

  if (item.cantidad <= 0) {
    quitarDelCarrito(idProducto);
  } else {
    actualizarCarrito();
  }
}


function quitarDelCarrito(idProducto) {
  carrito = carrito.filter((item) => item.id !== idProducto);
  actualizarCarrito();
}


function actualizarCarrito() {
  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    listaCarrito.innerHTML = '<li class="vacio">Aún no agregas productos</li>';
    spanTotal.textContent = "0.00";
    return;
  }

  let total = 0;

  carrito.forEach((item) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    const li = document.createElement("li");
    li.className = "item-carrito";
    li.innerHTML = `
      <span>${item.nombre}</span>
      <span class="controles-cantidad">
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, -1)">-</button>
        <strong>${item.cantidad}</strong>
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, 1)">+</button>
        S/ ${subtotal.toFixed(2)}
        <button class="btn-quitar" onclick="quitarDelCarrito(${item.id})">✕</button>
      </span>
    `;
    listaCarrito.appendChild(li);
  });

  spanTotal.textContent = total.toFixed(2);
}


btnWhatsapp.addEventListener("click", () => {
  if (carrito.length === 0) {
    alert("Agrega al menos un producto antes de enviar el pedido.");
    return;
  }

  let mensaje = "Hola, quiero hacer el siguiente pedido:\n\n";
  let total = 0;

  carrito.forEach((item) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    mensaje += `- ${item.cantidad}x ${item.nombre} (S/ ${subtotal.toFixed(2)})\n`;
  });

  mensaje += `\n*Total: S/ ${total.toFixed(2)}*`;

  const url = `https://wa.me/${TELEFONO_NEGOCIO}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});


mostrarProductos();