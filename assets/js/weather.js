/**
 * weather.js
 * Renderiza el clima actual y el pronóstico por horas en el DOM.
 * NO usa innerHTML — solo createElement y appendChild.
 */

import { getWeatherIcon, getWeatherDescription, getWeatherIconColor } from './api.js';

/**
 * Formatea la fecha actual en español.
 * @returns {string}
 */
function formatDate() {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/**
 * Crea un elemento span con un icono de Material Symbols.
 * @param {string} iconName
 * @param {string} [extraClass]
 * @param {boolean} [filled]
 * @returns {HTMLElement}
 */
function createIcon(iconName, extraClass = '', filled = false) {
  const span = document.createElement('span');
  span.className = `material-symbols-outlined${extraClass ? ' ' + extraClass : ''}`;
  if (filled) span.style.fontVariationSettings = "'FILL' 1";
  span.textContent = iconName;
  return span;
}

/**
 * Crea un badge de stat (humedad, viento, etc.).
 * @param {string} iconName
 * @param {string} text
 * @returns {HTMLElement}
 */
function createStatBadge(iconName, text) {
  const div = document.createElement('div');
  div.className = 'stat-badge';

  const icon = createIcon(iconName, 'stat-badge__icon');
  const label = document.createElement('span');
  label.className = 'stat-badge__text';
  label.textContent = text;

  div.appendChild(icon);
  div.appendChild(label);
  return div;
}

/**
 * Renderiza el clima actual en la sección correspondiente.
 * @param {Object} weatherData - Datos crudos de la API open-meteo
 * @param {Object} cityInfo    - { name, country, admin1, latitude, longitude }
 * @param {Function} onSave    - Callback al hacer clic en "Guardar ciudad"
 * @param {boolean} isSaved    - Si la ciudad ya está guardada
 */
function renderCurrentWeather(weatherData, cityInfo, onSave, isSaved) {
  const current = weatherData.current;
  const code = current.weather_code;
  const isDay = current.is_day;

  const cityNameEl = document.getElementById('current-city-name');
  const cityDateEl = document.getElementById('current-date');
  const tempEl = document.getElementById('current-temp');
  const descEl = document.getElementById('current-desc');
  const feelsEl = document.getElementById('current-feels');
  const humidityEl = document.getElementById('current-humidity');
  const windEl = document.getElementById('current-wind');
  const iconContainer = document.getElementById('current-weather-icon');
  const saveBtn = document.getElementById('btn-save-city');

  // Nombre de ciudad
  const location = cityInfo.admin1
    ? `${cityInfo.name}, ${cityInfo.admin1}`
    : `${cityInfo.name}, ${cityInfo.country}`;
  cityNameEl.textContent = location;

  // Fecha
  cityDateEl.textContent = formatDate().charAt(0).toUpperCase() + formatDate().slice(1);

  // Temperatura
  tempEl.textContent = `${Math.round(current.temperature_2m)}°C`;

  // Descripción
  const desc = getWeatherDescription(code);
  descEl.textContent = desc;

  // Sensación térmica
  feelsEl.textContent = `Sensación térmica: ${Math.round(current.apparent_temperature)}°C`;

  // Humedad
  humidityEl.textContent = `${current.relative_humidity_2m}% Humedad`;

  // Viento
  windEl.textContent = `${Math.round(current.wind_speed_10m)} km/h Viento`;

  // Icono principal
  iconContainer.textContent = '';
  const iconName = getWeatherIcon(code, isDay);
  const iconColor = getWeatherIconColor(code, isDay);
  const mainIcon = createIcon(iconName, 'current-weather__icon', true);
  mainIcon.style.color = iconColor;
  iconContainer.appendChild(mainIcon);

  // Botón guardar
  updateSaveButton(saveBtn, isSaved);
  saveBtn.onclick = (e) => {
    e.preventDefault();
    onSave(cityInfo);
  };

  // Mostrar sección
  document.getElementById('section-current').classList.remove('hidden');
  document.getElementById('section-no-search').classList.add('hidden');
}

/**
 * Actualiza el estado visual del botón guardar ciudad.
 * @param {HTMLButtonElement} btn
 * @param {boolean} isSaved
 */
function updateSaveButton(btn, isSaved) {
  // Limpiar contenido
  btn.textContent = '';
  const icon = createIcon(isSaved ? 'bookmark' : 'bookmark_add', 'btn-save__icon', isSaved);
  const text = document.createElement('span');
  text.textContent = isSaved ? 'Ciudad guardada' : 'Guardar ciudad';

  btn.appendChild(icon);
  btn.appendChild(text);
  btn.classList.toggle('btn-save--saved', isSaved);
  btn.disabled = isSaved;
}

/**
 * Renderiza el pronóstico horario de las próximas 24 horas.
 * @param {Object} weatherData - Datos crudos de la API
 */
function renderHourlyForecast(weatherData) {
  const container = document.getElementById('forecast-list');
  container.textContent = '';

  const now = new Date();
  const currentHour = now.getHours();
  const times = weatherData.hourly.time;
  const temps = weatherData.hourly.temperature_2m;
  const codes = weatherData.hourly.weather_code;
  const isDay = weatherData.hourly.is_day;

  // Encontrar el índice de la hora actual
  const startIndex = times.findIndex((t) => {
    const d = new Date(t);
    return d >= now;
  });

  const count = startIndex === -1 ? 0 : Math.min(24, times.length - startIndex);

  for (let i = 0; i < count; i++) {
    const idx = startIndex + i;
    const timeStr = new Date(times[idx]).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const temp = Math.round(temps[idx]);
    const code = codes[idx];
    const day = isDay[idx];

    const card = createForecastCard(timeStr, code, day, temp, i === 0);
    container.appendChild(card);
  }

  document.getElementById('section-forecast').classList.remove('hidden');

  // Notificar a los botones de flecha que actualicen su estado
  const forecastList = document.getElementById('forecast-list');
  forecastList.dispatchEvent(new Event('updatescroll'));
}

/**
 * Crea una tarjeta de pronóstico horario.
 */
function createForecastCard(time, code, isDay, temp, isCurrent) {
  const card = document.createElement('div');
  card.className = `forecast-card${isCurrent ? ' forecast-card--current' : ''}`;

  const timeEl = document.createElement('span');
  timeEl.className = 'forecast-card__time';
  timeEl.textContent = time;

  const iconName = getWeatherIcon(code, isDay);
  const iconColor = getWeatherIconColor(code, isDay);
  const icon = createIcon(iconName, 'forecast-card__icon', true);
  if (!isCurrent) icon.style.color = iconColor;

  const tempEl = document.createElement('span');
  tempEl.className = 'forecast-card__temp';
  tempEl.textContent = `${temp}°C`;

  const descEl = document.createElement('span');
  descEl.className = 'forecast-card__desc';
  descEl.textContent = getWeatherDescription(code);

  card.appendChild(timeEl);
  card.appendChild(icon);
  card.appendChild(tempEl);
  card.appendChild(descEl);

  return card;
}

/**
 * Renderiza la lista de ciudades guardadas en el sidebar.
 * @param {Array} cities
 * @param {Function} onSelect  Callback al hacer clic en ciudad
 * @param {Function} onDelete  Callback al eliminar ciudad
 */
function renderSavedCitiesSidebar(cities, onSelect, onDelete) {
  const container = document.getElementById('saved-cities-list');
  const countEl = document.getElementById('saved-cities-count');
  container.textContent = '';

  const count = cities.length;
  countEl.textContent = count === 1 ? '1 ciudad' : `${count} ciudades`;

  if (count === 0) {
    const empty = document.createElement('p');
    empty.className = 'saved-cities__empty';
    empty.textContent = 'No hay ciudades guardadas. Busca y guarda tu primera ciudad.';
    container.appendChild(empty);
    return;
  }

  cities.forEach((city) => {
    const item = createSavedCityItem(city, onSelect, onDelete);
    container.appendChild(item);
  });
}

/**
 * Crea un elemento de ciudad guardada para el sidebar.
 */
function createSavedCityItem(city, onSelect, onDelete) {
  const div = document.createElement('div');
  div.className = 'saved-city-item';

  // Info clickable
  const info = document.createElement('button');
  info.className = 'saved-city-item__info';
  info.setAttribute('aria-label', `Ver tiempo de ${city.name}`);
  info.onclick = (e) => {
    e.preventDefault();
    onSelect(city);
  };

  const iconWrap = document.createElement('div');
  iconWrap.className = `saved-city-item__icon-wrap saved-city-item__icon-wrap--${getIconCategory(city.lastCode)}`;
  const cityIcon = createIcon(city.lastIcon || 'cloud', '', city.lastFilled || false);
  iconWrap.appendChild(cityIcon);

  const textWrap = document.createElement('div');
  const nameEl = document.createElement('p');
  nameEl.className = 'saved-city-item__name';
  nameEl.textContent = city.name;

  const detailEl = document.createElement('p');
  detailEl.className = 'saved-city-item__detail';
  detailEl.textContent = city.lastDetail || city.country;

  textWrap.appendChild(nameEl);
  textWrap.appendChild(detailEl);
  info.appendChild(iconWrap);
  info.appendChild(textWrap);

  // Botón eliminar
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'saved-city-item__delete';
  deleteBtn.setAttribute('aria-label', `Eliminar ${city.name}`);
  deleteBtn.appendChild(createIcon('delete', 'saved-city-item__delete-icon'));
  deleteBtn.onclick = (e) => {
    e.preventDefault();
    onDelete(city.name, city.country);
  };

  div.appendChild(info);
  div.appendChild(deleteBtn);
  return div;
}

/**
 * Devuelve la categoría de color del icono según el código WMO.
 */
function getIconCategory(code) {
  if (!code && code !== 0) return 'cloudy';
  if (code === 0 || code <= 2) return 'sunny';
  if (code === 3 || (code >= 45 && code <= 48)) return 'cloudy';
  if (code >= 51 && code <= 67) return 'rainy';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'rainy';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

/**
 * Muestra un mensaje de error en el DOM.
 */
function showError(message) {
  const container = document.getElementById('search-error');
  const textEl = document.getElementById('search-error-text');
  if (textEl) textEl.textContent = message;
  container.classList.remove('hidden');
}

/**
 * Oculta el mensaje de error.
 */
function hideError() {
  const container = document.getElementById('search-error');
  container.classList.add('hidden');
}

/**
 * Muestra/oculta el spinner de carga.
 */
function setLoading(isLoading) {
  const spinner = document.getElementById('loading-spinner');
  if (isLoading) {
    spinner.classList.remove('hidden');
  } else {
    spinner.classList.add('hidden');
  }
}

export {
  renderCurrentWeather,
  renderHourlyForecast,
  renderSavedCitiesSidebar,
  updateSaveButton,
  showError,
  hideError,
  setLoading,
};
