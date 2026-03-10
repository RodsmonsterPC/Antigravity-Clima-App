/**
 * app.js
 * Punto de entrada principal de la aplicación MeteoPlus.
 * Conecta todos los módulos y gestiona los eventos de UI.
 */

import { geocodeCity, fetchWeather, getWeatherIcon, getWeatherIconColor, getWeatherDescription } from './api.js';
import { getSavedCities, saveCity, deleteCity, isCitySaved } from './storage.js';
import {
  renderCurrentWeather,
  renderHourlyForecast,
  renderSavedCitiesSidebar,
  updateSaveButton,
  showError,
  hideError,
  setLoading,
} from './weather.js';
import { initAutocomplete, closeDropdown } from './autocomplete.js';
import { initModal, openModal, refreshModalContent } from './modal.js';

// ─── Estado de la aplicación ──────────────────────────────────────────────────
let currentCity = null;       // Ciudad actualmente mostrada
let currentWeatherData = null; // Datos del clima actual

// ─── Elementos del DOM ────────────────────────────────────────────────────────
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('btn-buscar');
const autocompleteDropdown = document.getElementById('autocomplete-dropdown');
const btnOpenModal = document.getElementById('btn-open-modal');

// ─── Inicialización ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initModal();
  initThemeToggle();
  initAutocomplete(searchInput, autocompleteDropdown, handleCitySelect);

  // Renderizar ciudades guardadas en el sidebar
  refreshSidebar();

  // Botón buscar
  searchBtn.addEventListener('click', (e) => {
    e.preventDefault();
    handleSearch();
  });

  // Buscar también con Enter en el input
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  });

  // Abrir modal
  if (btnOpenModal) {
    btnOpenModal.addEventListener('click', (e) => {
      e.preventDefault();
      const cities = getSavedCities();
      openModal(cities, handleCitySelect, handleDeleteCity);
    });
  }

  // Botones de flecha del pronóstico 24h
  initForecastScrollButtons();
});

// ─── Manejadores de eventos ───────────────────────────────────────────────────

/**
 * Ejecuta la búsqueda cuando el usuario pulsa el botón o Enter.
 */
async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  closeDropdown(autocompleteDropdown);
  hideError();
  setLoading(true);

  try {
    const results = await geocodeCity(query);

    if (!results || results.length === 0) {
      showError('No se encontró ninguna ciudad con ese nombre. Intenta con otro nombre o revisa la ortografía.');
      setLoading(false);
      return;
    }

    // Usar el primer resultado
    await handleCitySelect(results[0]);
  } catch (err) {
    showError('Error al buscar la ciudad. Comprueba tu conexión a Internet.');
  } finally {
    setLoading(false);
  }
}

/**
 * Carga el clima de una ciudad seleccionada (desde búsqueda, autocompletado o sidebar).
 * @param {Object} city - { name, country, admin1, latitude, longitude }
 */
async function handleCitySelect(city) {
  closeDropdown(autocompleteDropdown);
  hideError();
  setLoading(true);

  try {
    const weatherData = await fetchWeather(city.latitude, city.longitude);

    currentCity = city;
    currentWeatherData = weatherData;

    const saved = isCitySaved(city.name, city.country);
    renderCurrentWeather(weatherData, city, handleSaveCity, saved);
    renderHourlyForecast(weatherData);
    updateMap(city);

    // Actualizar el texto del input con el nombre de la ciudad
    searchInput.value = city.name;

    // Scroll al área principal en móvil
    document.getElementById('section-current').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    showError('Error al obtener los datos del clima. Inténtalo de nuevo.');
  } finally {
    setLoading(false);
  }
}

/**
 * Guarda la ciudad actual en localStorage y actualiza la UI.
 * @param {Object} city
 */
function handleSaveCity(city) {
  if (!city || !currentWeatherData) return;

  const code = currentWeatherData.current.weather_code;
  const isDay = currentWeatherData.current.is_day;
  const temp = Math.round(currentWeatherData.current.temperature_2m);
  const desc = getWeatherDescription(code);
  const iconName = getWeatherIcon(code, isDay);

  // Enriquecer el objeto ciudad con datos del clima para el sidebar
  const enrichedCity = {
    ...city,
    lastCode: code,
    lastIcon: iconName,
    lastFilled: true,
    lastDetail: `${desc} • ${temp}°C`,
    savedAt: new Date().toISOString(),
  };

  const saved = saveCity(enrichedCity);

  if (!saved) {
    // Era duplicado, mostrar mensaje temporal
    showTemporaryMessage('Esta ciudad ya estaba guardada', 'info');
    return;
  }

  // Actualizar botón guardar
  const saveBtn = document.getElementById('btn-save-city');
  updateSaveButton(saveBtn, true);

  // Actualizar sidebar
  refreshSidebar();

  showTemporaryMessage(`${city.name} añadida a tus ciudades`, 'success');
}

/**
 * Elimina una ciudad y actualiza el sidebar (y el modal si está abierto).
 * @param {string} name
 * @param {string} country
 */
function handleDeleteCity(name, country) {
  deleteCity(name, country);
  const cities = getSavedCities();

  refreshSidebar();

  // Si el modal está abierto, refrescarlo
  refreshModalContent(cities, handleCitySelect, handleDeleteCity);

  // Si la ciudad eliminada es la que estaba mostrando, actualizar el botón guardar
  if (
    currentCity &&
    currentCity.name.toLowerCase() === name.toLowerCase() &&
    currentCity.country === country
  ) {
    const saveBtn = document.getElementById('btn-save-city');
    updateSaveButton(saveBtn, false);
    saveBtn.disabled = false;
  }
}

/**
 * Actualiza el sidebar con las ciudades actuales.
 */
function refreshSidebar() {
  const cities = getSavedCities();
  renderSavedCitiesSidebar(cities, handleCitySelect, handleDeleteCity);
}

/**
 * Muestra un mensaje temporal en pantalla.
 * @param {string} text
 * @param {'success'|'info'|'error'} type
 */
function showTemporaryMessage(text, type) {
  const toast = document.getElementById('toast-message');
  const toastText = document.getElementById('toast-text');
  const toastIcon = toast.querySelector('.material-symbols-outlined');

  const icons = { success: 'check_circle', info: 'info', error: 'error' };

  if (toastIcon) toastIcon.textContent = icons[type] || 'info';
  toastText.textContent = text;
  toast.className = `toast toast--${type} toast--visible`;

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('toast--visible');
  }, 3000);
}

/**
 * Inicializa los botones de flecha para el scroll del pronóstico 24h.
 * Desplaza el scroll de forma suave y actualiza el estado de los botones.
 */
function initForecastScrollButtons() {
  const prevBtn = document.getElementById('btn-forecast-prev');
  const nextBtn = document.getElementById('btn-forecast-next');
  const list = document.getElementById('forecast-list');

  if (!prevBtn || !nextBtn || !list) return;

  const SCROLL_AMOUNT = 280; // px a desplazar por clic (aprox. 2-3 tarjetas)

  const updateButtons = () => {
    prevBtn.disabled = list.scrollLeft <= 0;
    nextBtn.disabled = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
  };

  prevBtn.addEventListener('click', (e) => {
    e.preventDefault();
    list.scrollBy({ left: -SCROLL_AMOUNT, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', (e) => {
    e.preventDefault();
    list.scrollBy({ left: SCROLL_AMOUNT, behavior: 'smooth' });
  });

  list.addEventListener('scroll', updateButtons);
  // También actualizar cuando el pronóstico se renderice
  list.addEventListener('updatescroll', updateButtons);

  updateButtons();
}

/**
 * Actualiza el iframe de Google Maps con la ubicación de la ciudad.
 * Usa el embed público de Google Maps (no requiere API key).
 * @param {Object} city - { name, country, latitude, longitude }
 */
function updateMap(city) {
  const iframe = document.getElementById('map-iframe');
  const placeholder = document.getElementById('map-placeholder');
  const cityLabel = document.getElementById('map-city-label');

  if (!iframe || !placeholder) return;

  // Construir URL del embed de Google Maps por coordenadas
  const lat = city.latitude;
  const lon = city.longitude;
  const label = city.admin1 ? `${city.name}, ${city.admin1}` : `${city.name}, ${city.country}`;
  const mapUrl = `https://www.google.com/maps?q=${lat},${lon}&z=12&hl=es&output=embed`;

  iframe.src = mapUrl;
  if (cityLabel) cityLabel.textContent = label;

  // Mostrar iframe y ocultar placeholder
  placeholder.classList.add('hidden');
  iframe.classList.remove('hidden');
}

/**
 * Inicializa el toggle de modo oscuro.
 * Persiste la preferencia en localStorage bajo la clave 'meteoplus_theme'.
 */
function initThemeToggle() {
  const checkbox = document.getElementById('toggle-dark');
  const icon = document.querySelector('.theme-toggle__icon');
  if (!checkbox) return;

  // Aplicar tema guardado (o preferencia del sistema como fallback)
  const saved = localStorage.getItem('meteoplus_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved ? saved === 'dark' : prefersDark;

  applyTheme(isDark, checkbox, icon);

  // Escuchar cambios del toggle
  checkbox.addEventListener('change', () => {
    applyTheme(checkbox.checked, checkbox, icon);
    localStorage.setItem('meteoplus_theme', checkbox.checked ? 'dark' : 'light');
  });
}

/**
 * Aplica o quita la clase dark en <html> y actualiza el icono del toggle.
 * @param {boolean} dark
 * @param {HTMLInputElement} checkbox
 * @param {HTMLElement} icon
 */
function applyTheme(dark, checkbox, icon) {
  document.documentElement.classList.toggle('dark', dark);
  checkbox.checked = dark;
  if (icon) {
    icon.textContent = dark ? 'dark_mode' : 'light_mode';
    icon.style.color = dark ? '#94a3b8' : '#f59e0b';
  }
}
