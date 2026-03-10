/**
 * autocomplete.js
 * Gestiona las sugerencias de búsqueda mientras el usuario escribe.
 * Usa debounce para evitar demasiadas llamadas a la API.
 */

import { geocodeCity } from './api.js';

const DEBOUNCE_DELAY = 350; // ms
let debounceTimer = null;
let selectedIndex = -1;
let currentSuggestions = [];

/**
 * Inicializa el sistema de autocompletado.
 * @param {HTMLInputElement} input
 * @param {HTMLElement} dropdown
 * @param {Function} onSelect  Callback cuando el usuario elige una ciudad
 */
function initAutocomplete(input, dropdown, onSelect) {
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const query = input.value.trim();

    if (query.length < 2) {
      closeDropdown(dropdown);
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const results = await geocodeCity(query);
        currentSuggestions = results;
        selectedIndex = -1;
        renderSuggestions(results, dropdown, input, onSelect);
      } catch {
        closeDropdown(dropdown);
      }
    }, DEBOUNCE_DELAY);
  });

  // Navegación con teclado
  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.autocomplete-item');
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % items.length;
      updateActiveItem(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + items.length) % items.length;
      updateActiveItem(items);
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const city = currentSuggestions[selectedIndex];
      if (city) {
        input.value = city.name;
        closeDropdown(dropdown);
        onSelect(city);
      }
    } else if (e.key === 'Escape') {
      closeDropdown(dropdown);
    }
  });

  // Cerrar al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      closeDropdown(dropdown);
    }
  });
}

/**
 * Renderiza la lista de sugerencias en el dropdown.
 */
function renderSuggestions(results, dropdown, input, onSelect) {
  dropdown.textContent = '';

  if (!results || results.length === 0) {
    closeDropdown(dropdown);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'autocomplete-list';
  list.setAttribute('role', 'listbox');

  results.forEach((city, index) => {
    const li = document.createElement('li');
    li.className = 'autocomplete-item';
    li.setAttribute('role', 'option');
    li.setAttribute('tabindex', '-1');

    const iconWrap = document.createElement('span');
    iconWrap.className = 'material-symbols-outlined autocomplete-item__icon';
    iconWrap.textContent = 'location_on';

    const textWrap = document.createElement('span');
    textWrap.className = 'autocomplete-item__text';

    const namePart = document.createElement('strong');
    namePart.textContent = city.name;

    const countryPart = document.createElement('span');
    countryPart.className = 'autocomplete-item__country';
    const region = city.admin1 ? `, ${city.admin1}` : '';
    countryPart.textContent = `${region}, ${city.country}`;

    textWrap.appendChild(namePart);
    textWrap.appendChild(countryPart);
    li.appendChild(iconWrap);
    li.appendChild(textWrap);

    li.addEventListener('mouseenter', () => {
      selectedIndex = index;
      updateActiveItem(dropdown.querySelectorAll('.autocomplete-item'));
    });

    li.addEventListener('click', (e) => {
      e.preventDefault();
      input.value = city.name;
      closeDropdown(dropdown);
      onSelect(city);
    });

    list.appendChild(li);
  });

  dropdown.appendChild(list);
  dropdown.classList.remove('hidden');
}

/**
 * Actualiza el ítem activo visualmente.
 */
function updateActiveItem(items) {
  items.forEach((item, i) => {
    item.classList.toggle('autocomplete-item--active', i === selectedIndex);
  });
}

/**
 * Cierra el dropdown de sugerencias.
 */
function closeDropdown(dropdown) {
  dropdown.classList.add('hidden');
  dropdown.textContent = '';
  selectedIndex = -1;
  currentSuggestions = [];
}

export { initAutocomplete, closeDropdown };
