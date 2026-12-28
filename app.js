const productos = [
  { id: 1, nombre: "Martillo de uña 16 oz", precio: 25.00 },
  { id: 2, nombre: "Juego de desarmadores", precio: 38.50 },
  { id: 3, nombre: "Cinta aislante negra", precio: 5.00 },
  { id: 4, nombre: "Taladro percutor 650W", precio: 189.00 }
];

const TELEFONO_NEGOCIO = "51999999999";
const MINI_CATALOGO_CART_KEY = "MINI_CATALOGO_CART_V1";

let carrito = [];

const inputBuscador = document.getElementById("buscador");
const contenedorCatalogo = document.getElementById("catalogo");
const listaCarrito = document.getElementById("lista-carrito");
const spanContador = document.getElementById("contador-carrito");
const spanTotal = document.getElementById("total");
const btnWhatsapp = document.getElementById("btn-whatsapp");
const btnVaciar = document.getElementById("btn-vaciar");

function esItemCarritoValido(item) {
  if (!item || typeof item !== "object") return false;

  const idValido = Number.isInteger(item.id) && item.id > 0;
  const nombreValido = typeof item.nombre === "string" && item.nombre.trim().length > 0;
  const precioValido = typeof item.precio === "number" && Number.isFinite(item.precio) && item.precio >= 0;
  const cantidadValida = Number.isInteger(item.cantidad) && item.cantidad >= 1;

  return idValido && nombreValido && precioValido && cantidadValida;
}

function leerCarrito() {
  try {
    const dataGuardada = localStorage.getItem(MINI_CATALOGO_CART_KEY);
    if (!dataGuardada) return [];

    const parsed = JSON.parse(dataGuardada);
    if (!Array.isArray(parsed)) {
      limpiarCarritoStorage();
      return [];
    }

    const itemsValidos = parsed
      .filter(esItemCarritoValido)
      .map((item) => ({
        id: item.id,
        nombre: item.nombre.trim(),
        precio: item.precio,
        cantidad: item.cantidad
      }));

    if (itemsValidos.length !== parsed.length) {
      guardarCarrito(itemsValidos);
    }

    return itemsValidos;
  } catch (error) {
    console.warn("No se pudo leer el carrito desde localStorage:", error);
    limpiarCarritoStorage();
    return [];
  }
}

function guardarCarrito(items = carrito) {
  try {
    if (!Array.isArray(items) || items.length === 0) {
      limpiarCarritoStorage();
      return;
    }

    localStorage.setItem(MINI_CATALOGO_CART_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn("No se pudo guardar el carrito en localStorage:", error);
  }
}

function limpiarCarritoStorage() {
  try {
    localStorage.removeItem(MINI_CATALOGO_CART_KEY);
  } catch (error) {
    console.warn("No se pudo limpiar el carrito en localStorage:", error);
  }
}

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
  if (!producto) return;

  const existente = carrito.find((item) => item.id === idProducto);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  guardarCarrito();
  actualizarCarrito();
}

function cambiarCantidad(idProducto, cambio) {
  const item = carrito.find((p) => p.id === idProducto);
  if (!item) return;

  item.cantidad += cambio;

  if (item.cantidad <= 0) {
    quitarDelCarrito(idProducto);
  } else {
    guardarCarrito();
    actualizarCarrito();
  }
}

function quitarDelCarrito(idProducto) {
  carrito = carrito.filter((item) => item.id !== idProducto);
  guardarCarrito();
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  limpiarCarritoStorage();
  actualizarCarrito();
}

function actualizarCarrito() {
  listaCarrito.innerHTML = "";

  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  if (spanContador) {
    spanContador.textContent = String(totalUnidades);
  }
  if (btnVaciar) {
    btnVaciar.disabled = carrito.length === 0;
  }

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

    const spanNombre = document.createElement("span");
    spanNombre.textContent = item.nombre;

    const spanControles = document.createElement("span");
    spanControles.className = "controles-cantidad";
    spanControles.innerHTML = `
      <button class="btn-cant" onclick="cambiarCantidad(${item.id}, -1)">-</button>
      <strong>${item.cantidad}</strong>
      <button class="btn-cant" onclick="cambiarCantidad(${item.id}, 1)">+</button>
      S/ ${subtotal.toFixed(2)}
      <button class="btn-quitar" onclick="quitarDelCarrito(${item.id})">✕</button>
    `;

    li.append(spanNombre, spanControles);
    listaCarrito.appendChild(li);
  });

  spanTotal.textContent = total.toFixed(2);
}

if (btnVaciar) {
  btnVaciar.addEventListener("click", () => {
    if (carrito.length === 0) return;
    vaciarCarrito();
  });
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
  vaciarCarrito();
});

function inicializarApp() {
  carrito = leerCarrito();
  mostrarProductos();
  actualizarCarrito();
}

inicializarApp();
