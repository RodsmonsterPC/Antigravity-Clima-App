/**
 * storage.js
 * Gestión de ciudades guardadas en localStorage.
 */

const STORAGE_KEY = 'meteoplus_ciudades';

/**
 * Obtiene la lista de ciudades guardadas.
 * @returns {Array} Lista de objetos ciudad
 */
function getSavedCities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Guarda una ciudad en localStorage, evitando duplicados.
 * @param {Object} city - { name, country, admin1, latitude, longitude }
 * @returns {boolean} true si se guardó, false si era duplicado
 */
function saveCity(city) {
  const cities = getSavedCities();
  const isDuplicate = cities.some(
    (c) => c.name.toLowerCase() === city.name.toLowerCase() &&
           c.country === city.country
  );

  if (isDuplicate) return false;

  cities.push(city);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
  return true;
}

/**
 * Elimina una ciudad de localStorage por nombre y país.
 * @param {string} name
 * @param {string} country
 */
function deleteCity(name, country) {
  const cities = getSavedCities().filter(
    (c) => !(c.name.toLowerCase() === name.toLowerCase() && c.country === country)
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
}

/**
 * Comprueba si una ciudad ya está guardada.
 * @param {string} name
 * @param {string} country
 * @returns {boolean}
 */
function isCitySaved(name, country) {
  return getSavedCities().some(
    (c) => c.name.toLowerCase() === name.toLowerCase() && c.country === country
  );
}

export { getSavedCities, saveCity, deleteCity, isCitySaved };
