/**
 * api.js
 * Módulo encargado de todas las llamadas a la API de open-meteo.
 * - Geocodificación: obtiene lat/lon a partir del nombre de ciudad.
 * - Tiempo actual y pronóstico horario de las próximas 24 horas.
 */

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Busca ciudades que coincidan con el texto introducido.
 * @param {string} cityName
 * @returns {Promise<Array>} Lista de resultados [{name, country, latitude, longitude, admin1}]
 */
async function geocodeCity(cityName) {
  const params = new URLSearchParams({
    name: cityName,
    count: 8,
    language: 'es',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params}`);
  if (!response.ok) {
    throw new Error('Error al conectar con el servicio de geocodificación');
  }

  const data = await response.json();
  return data.results || [];
}

/**
 * Obtiene el tiempo actual y el pronóstico por horas para una ubicación.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<Object>} Datos de tiempo crudos de la API
 */
async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'weather_code',
      'is_day',
    ].join(','),
    hourly: [
      'temperature_2m',
      'weather_code',
      'is_day',
    ].join(','),
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    forecast_days: 2,
  });

  const response = await fetch(`${WEATHER_URL}?${params}`);
  if (!response.ok) {
    throw new Error('Error al obtener los datos meteorológicos');
  }

  return response.json();
}

/**
 * Devuelve el nombre del icono de Material Symbols según el código WMO.
 * @param {number} code  Código WMO de condición meteorológica
 * @param {number} isDay 1 si es de día, 0 si es de noche
 * @returns {string} Nombre del icono
 */
function getWeatherIcon(code, isDay) {
  if (code === 0) return isDay ? 'wb_sunny' : 'bedtime';
  if (code <= 2) return isDay ? 'partly_cloudy_day' : 'partly_cloudy_night';
  if (code === 3) return 'cloud';
  if (code <= 49) return 'foggy';  // niebla / bruma
  if (code <= 57) return 'rainy';  // llovizna
  if (code <= 67) return 'rainy';  // lluvia
  if (code <= 77) return 'snowing'; // nieve
  if (code <= 82) return 'rainy';  // lluvia intensa
  if (code <= 86) return 'weather_mix'; // nieve intensa
  if (code <= 99) return 'thunderstorm'; // tormenta
  return 'cloud';
}

/**
 * Devuelve la descripción en español según el código WMO.
 * @param {number} code
 * @returns {string}
 */
function getWeatherDescription(code) {
  const descriptions = {
    0: 'Despejado',
    1: 'Mayormente despejado',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Niebla',
    48: 'Niebla con escarcha',
    51: 'Llovizna ligera',
    53: 'Llovizna moderada',
    55: 'Llovizna intensa',
    56: 'Llovizna helada ligera',
    57: 'Llovizna helada intensa',
    61: 'Lluvia ligera',
    63: 'Lluvia moderada',
    65: 'Lluvia intensa',
    66: 'Lluvia helada ligera',
    67: 'Lluvia helada intensa',
    71: 'Nieve ligera',
    73: 'Nieve moderada',
    75: 'Nieve intensa',
    77: 'Granizo',
    80: 'Chubascos ligeros',
    81: 'Chubascos moderados',
    82: 'Chubascos intensos',
    85: 'Chubascos de nieve',
    86: 'Chubascos de nieve intensos',
    95: 'Tormenta',
    96: 'Tormenta con granizo',
    99: 'Tormenta con granizo intenso',
  };

  // Para códigos que no están exactamente en la tabla, buscamos el más cercano
  if (descriptions[code] !== undefined) return descriptions[code];
  if (code <= 2) return 'Mayormente despejado';
  if (code <= 49) return 'Niebla';
  if (code <= 57) return 'Llovizna';
  if (code <= 67) return 'Lluvia';
  if (code <= 77) return 'Nieve';
  if (code <= 82) return 'Chubascos';
  if (code <= 86) return 'Chubascos de nieve';
  return 'Tormenta';
}

/**
 * Devuelve el color CSS del icono según el código WMO.
 * @param {number} code
 * @param {number} isDay
 * @returns {string}
 */
function getWeatherIconColor(code, isDay) {
  if (code === 0) return isDay ? 'var(--color-sunny)' : 'var(--color-night)';
  if (code <= 2) return isDay ? 'var(--color-sunny)' : 'var(--color-night)';
  if (code === 3) return 'var(--color-cloudy)';
  if (code <= 49) return 'var(--color-cloudy)';
  if (code <= 67) return 'var(--color-rainy)';
  if (code <= 77) return 'var(--color-snow)';
  if (code <= 82) return 'var(--color-rainy)';
  if (code <= 86) return 'var(--color-snow)';
  return 'var(--color-storm)';
}

export { geocodeCity, fetchWeather, getWeatherIcon, getWeatherDescription, getWeatherIconColor };
