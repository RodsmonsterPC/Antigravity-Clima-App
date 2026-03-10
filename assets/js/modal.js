/**
 * modal.js
 * Gestión del modal de ciudades guardadas.
 * Usa el elemento nativo <dialog> de HTML5.
 */

import { renderSavedCitiesSidebar } from './weather.js';

let dialogEl = null;

/**
 * Inicializa el modal con referencias al DOM.
 */
function initModal() {
  dialogEl = document.getElementById('modal-ciudades');

  // Cerrar al hacer clic en el fondo (fuera del contenido)
  dialogEl.addEventListener('click', (e) => {
    const rect = dialogEl.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) closeModal();
  });

  // Cerrar con Escape (ya lo hace <dialog> nativamente, pero por si acaso)
  dialogEl.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal();
  });

  // Botón cerrar dentro del modal
  const closeBtn = document.getElementById('modal-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
    });
  }
}

/**
 * Abre el modal de ciudades guardadas.
 * @param {Array} cities         - Lista de ciudades guardadas
 * @param {Function} onSelect    - Callback al seleccionar una ciudad
 * @param {Function} onDelete    - Callback al eliminar una ciudad
 */
function openModal(cities, onSelect, onDelete) {
  if (!dialogEl) return;

  // Renderizar contenido dentro del modal
  renderModalContent(cities, onSelect, onDelete);
  dialogEl.showModal();
  document.body.classList.add('modal-open');
}

/**
 * Cierra el modal.
 */
function closeModal() {
  if (!dialogEl) return;
  dialogEl.close();
  document.body.classList.remove('modal-open');
}

/**
 * Renderiza la lista de ciudades dentro del contenedor del modal.
 */
function renderModalContent(cities, onSelect, onDelete) {
  const container = document.getElementById('modal-saved-cities-list');
  const countEl = document.getElementById('modal-cities-count');
  container.textContent = '';

  const count = cities.length;
  countEl.textContent = count === 1 ? '1 ciudad guardada' : `${count} ciudades guardadas`;

  if (count === 0) {
    const empty = document.createElement('p');
    empty.className = 'modal-empty-msg';
    empty.textContent = 'Aún no tienes ciudades guardadas. Busca y añade tu primera ciudad.';
    container.appendChild(empty);
    return;
  }

  cities.forEach((city) => {
    const item = createModalCityItem(city, onSelect, onDelete);
    container.appendChild(item);
  });
}

/**
 * Crea un elemento de ciudad para la lista del modal.
 */
function createModalCityItem(city, onSelect, onDelete) {
  const div = document.createElement('div');
  div.className = 'modal-city-item';

  const infoBtn = document.createElement('button');
  infoBtn.className = 'modal-city-item__info';
  infoBtn.setAttribute('aria-label', `Cargar tiempo de ${city.name}`);

  const iconSpan = document.createElement('span');
  iconSpan.className = 'material-symbols-outlined modal-city-item__icon';
  iconSpan.textContent = city.lastIcon || 'cloud';
  if (city.lastFilled) iconSpan.style.fontVariationSettings = "'FILL' 1";

  const textDiv = document.createElement('div');
  const nameEl = document.createElement('p');
  nameEl.className = 'modal-city-item__name';
  nameEl.textContent = city.name;

  const detailEl = document.createElement('p');
  detailEl.className = 'modal-city-item__detail';
  detailEl.textContent = city.lastDetail || city.country;

  textDiv.appendChild(nameEl);
  textDiv.appendChild(detailEl);
  infoBtn.appendChild(iconSpan);
  infoBtn.appendChild(textDiv);

  infoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal();
    onSelect(city);
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'modal-city-item__delete';
  deleteBtn.setAttribute('aria-label', `Eliminar ${city.name}`);

  const deleteIcon = document.createElement('span');
  deleteIcon.className = 'material-symbols-outlined';
  deleteIcon.textContent = 'delete';
  deleteBtn.appendChild(deleteIcon);

  deleteBtn.addEventListener('click', (e) => {
    e.preventDefault();
    onDelete(city.name, city.country);
  });

  div.appendChild(infoBtn);
  div.appendChild(deleteBtn);
  return div;
}

/**
 * Actualiza el contenido del modal (sin cerrarlo) tras un cambio en las ciudades.
 * @param {Array} cities
 * @param {Function} onSelect
 * @param {Function} onDelete
 */
function refreshModalContent(cities, onSelect, onDelete) {
  if (dialogEl && dialogEl.open) {
    renderModalContent(cities, onSelect, onDelete);
  }
}

export { initModal, openModal, closeModal, refreshModalContent };
