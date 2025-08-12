
// Estado de edición
let editingId = null;
let contactos = [];

// Mostrar notificación toast
function mostrarToast(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) {
        console.error('Elemento toast no encontrado');
        alert(mensaje); // Fallback
        return;
    }
    
    const icon = toast.querySelector('.toast-icon');
    const messageEl = toast.querySelector('.toast-message');
    
    // Configurar icono según tipo
    const iconos = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    icon.className = `toast-icon ${iconos[tipo]}`;
    messageEl.textContent = mensaje;
    toast.className = `toast ${tipo} show`;
    
    // Ocultar después de 4 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Cargar contactos
function cargarContactos() {
    fetch('/api/contactos')
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        contactos = Array.isArray(data) ? data : [];
        renderizarContactos(contactos);
    })
    .catch(err => {
        console.error("Error cargando contactos:", err);
        mostrarToast("Error al cargar contactos: " + err.message, "error");
        contactos = [];
        renderizarContactos([]);
    });
}

// Renderizar contactos en la tabla
function renderizarContactos(contactosParaMostrar) {
    const tbody = document.querySelector("#contactTable tbody");
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('contactTable');
    
    if (!tbody) {
        console.error('Elemento tbody no encontrado');
        return;
    }
    
    tbody.innerHTML = "";
    
    if (contactosParaMostrar.length === 0) {
        if (table) table.style.display = 'none';
        if (emptyState) emptyState.classList.remove('hidden');
        return;
    }
    
    if (table) table.style.display = 'table';
    if (emptyState) emptyState.classList.add('hidden');
    
    contactosParaMostrar.forEach((contacto, index) => {
        const fila = document.createElement('tr');
        fila.style.animationDelay = `${index * 0.1}s`;
        fila.innerHTML = `
            <td>${contacto.id || 'N/A'}</td>
            <td>${contacto.nombre || 'N/A'}</td>
            <td>${contacto.telefono || 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="abrirModalEdicion('${contacto.id}')">
                        <i class="fas fa-edit"></i>
                        Editar
                    </button>
                    <button class="btn-delete" onclick="eliminarContacto('${contacto.id}')">
                        <i class="fas fa-trash"></i>
                        Eliminar
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

// Configurar búsqueda
function configurarBusqueda() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) {
        console.warn('Campo de búsqueda no encontrado');
        return;
    }
    
    searchInput.addEventListener('input', function(e) {
        const termino = e.target.value.toLowerCase();
        const contactosFiltrados = contactos.filter(contacto => 
            (contacto.id && contacto.id.toLowerCase().includes(termino)) ||
            (contacto.nombre && contacto.nombre.toLowerCase().includes(termino)) ||
            (contacto.telefono && contacto.telefono.toLowerCase().includes(termino))
        );
        renderizarContactos(contactosFiltrados);
    });
}

// Abrir modal de edición
function abrirModalEdicion(id) {
    console.log('Abriendo modal para ID:', id);
    
    const modal = document.getElementById("editModal");
    if (!modal) {
        console.error('Modal de edición no encontrado');
        mostrarToast("Error: Modal de edición no encontrado", "error");
        return;
    }
    
    const contactoLocal = contactos.find(c => c.id === id);
    if (contactoLocal) {
        llenarFormularioEdicion(contactoLocal);
        editingId = id;
        modal.style.display = "block";
        return;
    }
    
    fetch(`/api/contactos/${encodeURIComponent(id)}`)
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(contacto => {
        if (contacto.error) {
            mostrarToast(contacto.error, "error");
            return;
        }
        
        llenarFormularioEdicion(contacto);
        editingId = id;
        modal.style.display = "block";
        
        setTimeout(() => {
            const nombreInput = document.getElementById("editNombre");
            if (nombreInput) nombreInput.focus();
        }, 100);
    })
    .catch(err => {
        console.error('Error al cargar contacto:', err);
        mostrarToast("Error al cargar datos: " + err.message, "error");
    });
}

// Función auxiliar para llenar el formulario
function llenarFormularioEdicion(contacto) {
    const campos = {
        'editId': contacto.id || '',
        'editNombre': contacto.nombre || '',
        'editTelefono': contacto.telefono || ''
    };
    
    Object.keys(campos).forEach(campoId => {
        const elemento = document.getElementById(campoId);
        if (elemento) {
            elemento.value = campos[campoId];
        } else {
            console.warn(`Campo ${campoId} no encontrado`);
        }
    });
}

// Cerrar modal
function cerrarModal() {
    const modal = document.getElementById("editModal");
    if (modal) {
        modal.style.display = "none";
    }
    
    editingId = null;
    
    const form = document.getElementById("editForm");
    if (form) {
        form.reset();
    }
}

// Event listeners
window.onclick = function(event) {
    const modal = document.getElementById("editModal");
    if (event.target == modal) {
        cerrarModal();
    }
}

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        cerrarModal();
    }
});

// Eliminar contacto
function eliminarContacto(id) {
    const contacto = contactos.find(c => c.id === id);
    const nombreContacto = contacto ? contacto.nombre : 'este contacto';
    
    if (!confirm(`¿Está seguro de eliminar a "${nombreContacto}"?\n\nEsta acción no se puede deshacer.`)) {
        return;
    }

    fetch(`/api/contactos/${encodeURIComponent(id)}`, { method: 'DELETE' })
    .then(async response => {
        const body = await response.json();
        if (response.ok) {
            mostrarToast(body.mensaje || "Contacto eliminado exitosamente", "success");
            if (editingId === id) {
                cerrarModal();
            }
            cargarContactos();
        } else {
            mostrarToast(body.error || "Error al eliminar contacto", "error");
        }
    })
    .catch(err => {
        console.error(err);
        mostrarToast("Error de conexión: " + err.message, "error");
    });
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Formulario principal
    const formPrincipal = document.getElementById("contactForm");
    if (formPrincipal) {
        formPrincipal.addEventListener("submit", function(e) {
            e.preventDefault();

            const id = document.getElementById("id")?.value?.trim();
            const nombre = document.getElementById("nombre")?.value?.trim();
            const telefono = document.getElementById("telefono")?.value?.trim();

            if (!id || !nombre || !telefono) {
                mostrarToast("Por favor complete todos los campos", "warning");
                return;
            }

            fetch('/api/contactos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, nombre, telefono })
            })
            .then(async response => {
                const body = await response.json();
                if (response.status === 201) {
                    mostrarToast(body.mensaje || "Contacto agregado exitosamente", "success");
                    formPrincipal.reset();
                    cargarContactos();
                } else if (response.status === 409) {
                    mostrarToast(body.error || "Ya existe un contacto con ese ID", "error");
                } else {
                    mostrarToast(body.error || "Error al agregar contacto", "error");
                }
            })
            .catch(err => {
                console.error(err);
                mostrarToast("Error de conexión: " + err.message, "error");
            });
        });
    }

    // Formulario de edición
    const formEdicion = document.getElementById("editForm");
    if (formEdicion) {
        formEdicion.addEventListener("submit", function(e) {
            e.preventDefault();

            if (!editingId) {
                mostrarToast("Error: No hay contacto seleccionado para editar", "error");
                return;
            }

            const id = document.getElementById("editId")?.value?.trim();
            const nombre = document.getElementById("editNombre")?.value?.trim();
            const telefono = document.getElementById("editTelefono")?.value?.trim();

            if (!id || !nombre || !telefono) {
                mostrarToast("Por favor complete todos los campos", "warning");
                return;
            }

            fetch(`/api/contactos/${encodeURIComponent(editingId)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, nombre, telefono })
            })
            .then(async response => {
                const body = await response.json();
                if (response.ok) {
                    mostrarToast(body.mensaje || "Contacto actualizado exitosamente", "success");
                    cerrarModal();
                    cargarContactos();
                } else {
                    mostrarToast(body.error || "Error al actualizar contacto", "error");
                }
            })
            .catch(err => {
                console.error(err);
                mostrarToast("Error de conexión: " + err.message, "error");
            });
        });
    }

    // Inicializar
    cargarContactos();
    configurarBusqueda();
});
