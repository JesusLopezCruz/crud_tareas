// script.js — versión simple y didáctica
// - Carga Tareas con GET /api/Tareas
// - Pinta tarjetas sencillas
// - Envía el formulario a POST /api/senderos

// Usar URL absoluta para evitar problemas de CORS/404
const API_URL = 'http://localhost:3001/api/senderos';

// Elementos del DOM
const contenedor = document.getElementById('senderosList');
const form = document.getElementById('formulario-sendero');

// Crear tarjeta simple con botones de editar/borrar
function crearTarjeta(s) {
  const card = document.createElement('article');
  card.className = 'sendero-card';

  const meta = document.createElement('small');
  meta.style.opacity = '0.8';
  meta.textContent = `ID: ${s.id}`;

  const titulo = document.createElement('h3');
  titulo.textContent = s.nombre;

  const zona = document.createElement('p');
  zona.textContent = `Prioridad: ${s.zona}`;

  const desc = document.createElement('p');
  desc.textContent = s.descripcion;



  // Botones de acción (MUY SIMPLE)
  const botones = document.createElement('div');
  botones.style.marginTop = '10px';
  
  const btnEditar = document.createElement('button');
  btnEditar.textContent = '✏';
  btnEditar.className = 'btn-editar';
  btnEditar.onclick = () => editarSendero(s);

  const btnBorrar = document.createElement('button');
  btnBorrar.textContent = '🗑';
  btnBorrar.className = 'btn-borrar';
  btnBorrar.onclick = () => borrarSendero(s.id);

  botones.appendChild(btnEditar);
  botones.appendChild(btnBorrar);

  card.appendChild(meta);
  card.appendChild(titulo);
  card.appendChild(zona);
  card.appendChild(desc);
  card.appendChild(botones);

  return card;
}

// Pintar lista
function pintarLista(lista) {
  contenedor.innerHTML = '';
  if (!Array.isArray(lista) || lista.length === 0) {
    contenedor.textContent = 'No hay tareas. Añade uno con el formulario.';
    return;
  }

  const frag = document.createDocumentFragment();
  lista.forEach(s => frag.appendChild(crearTarjeta(s)));
  contenedor.appendChild(frag);
}

// Variable global para saber si estamos editando
let senderoEnEdicion = null;

// Editar sendero - MUY SIMPLE (rellena el formulario)
function editarSendero(sendero) {
  // Rellenar el formulario con los datos actuales
  document.getElementById('nombre').value = sendero.nombre;
  document.getElementById('Prioridad').value = sendero.zona;
  document.getElementById('descripcion').value = sendero.descripcion;

  // Cambiar el título y guardar que estamos editando
  document.getElementById('titulo-formulario').textContent = '✏️ Editando Tarea';
  senderoEnEdicion = sendero;

  // Hacer scroll al formulario
  document.getElementById('formulario-sendero').scrollIntoView({ behavior: 'smooth' });
}

// Borrar Tareas - MUY SIMPLE
async function borrarSendero(id) {
  if (!confirm('¿Estás seguro de que quieres borrar esta tarea?')) {
    return; // Si cancela, no hace nada
  }

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      alert('Error al borrar la tarea');
      return;
    }

    alert('Tarea borrado correctamente');
    cargar(); // Recargar la lista
  } catch (err) {
    alert('No se pudo conectar con el servidor');
    console.error(err);
  }
}

// Cargar desde backend
async function cargar() {
  contenedor.textContent = 'Cargando tareas...';
  try {
    console.log('🔄 Intentando cargar Tareas desde:', API_URL);
    const res = await fetch(API_URL);
    console.log('📡 Respuesta del servidor:', res.status, res.statusText);
    
    if (!res.ok) {
      throw new Error(`Error ${res.status}: ${res.statusText}`);
    }
    
    const data = await res.json();
    console.log('📦 Datos recibidos:', data);
    pintarLista(data);
  } catch (e) {
    console.error('❌ Error al cargar:', e);

  }
}
// Enviar formulario (CREAR o EDITAR)
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  // Sacar valores del formulario
  const nombre = document.getElementById('nombre').value.trim();
  const zona = document.getElementById('zona').value.trim();
  const descripcion = document.getElementById('descripcion').value.trim();

  // Validación básica
  if (!nombre || !zona || !descripcion) {
    alert('Por favor rellena nombre, zona y descripción.');
    return;
  }

  const datos = { nombre, zona, descripcion };

  try {
    let res;
    
    if (senderoEnEdicion) {
      // MODO EDICIÓN - PUT
      res = await fetch(`${API_URL}/${senderoEnEdicion.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    } else {
      // MODO CREACIÓN - POST
      res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    }

    if (!res.ok) {
      const texto = await res.text();
      alert('Error: ' + (texto || res.status));
      return;
    }

    // Éxito: limpiar y resetear
    alert(senderoEnEdicion ? 'Tarea actualizada' : 'Tarea creaa');
    form.reset();
    senderoEnEdicion = null; // Resetear modo edición
    document.getElementById('titulo-formulario').textContent = '¿Conoces algún Tareas, para compartir?';
    cargar();

  } catch (err) {
    alert('No se pudo conectar con el servidor.');
    console.error(err);
  }
});
window.addEventListener('DOMContentLoaded', cargar);
