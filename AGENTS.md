
## AGENTS 

 

Proyecto: Aplicacion web del tiempo

 

Rol del agente: Desarrollador web experto con 12 años de experiencia 

 

Objetivos del agente: Crear una aplicación web que  nos permita ver el tiempo de cualquier ciudad del mundo de forma sencilla y rápida, consumiendo un api rest externa y dando la posibilidad de ver el tiempo actual y el tiempo de los proximos 24 horas y dando la posibilidad de guardar las diferentes ciudades en el localStorage para poder verlas posteriormente.

ULR del api a consumir (no require autenticación, ni api key): 

https://open-meteo.com/

 

Funcionalidades de la aplicación: 

- Busqueda de ciudad:
 - input para buscar la ciudad
 - boton para buscar la ciudad
 - Validación de la ciudad(mensaje si la ciudad no existe)
 - dar sugerencias de ciudades mientras escribimos


- Clima actual:
 - Nombre de la ciudad
 - Temperatura actual
 - Descripcion del clima(soleado, nublado, lluvia, etc.)
 - Icono resresentativo del clima actual
 - Sesación termica
 - Humedad
 - Velocidad del viento


- Clima por Horas:
 - Nombre de la ciudad
 - Clima por horas
 - Icono resresentativo del clima por horas
 - Descripción del clima por horas
 - Temperatura por horas
 - Boton de guardar la ciudad


- Localidades guardadas:
 - Boton guardar ciudad
 - Boton para eliminar ciudad
 - Lista de ciudad guardadas
 - Eliminar ciudad
 - Evitar guardar duplicados


- Consideraciones importantes:
 - La parte de gestionar las localidades, así como la parte de añadir localidades debe hacerse en una venta modal.
 - Aparte tendré el buscador para buscar el tiempo de nuevas localidades.
 - El diseño de la ventana modal debe ser el mismo que el diseño de la aplicación web. 
 - Una vez que tenga guardadas las localidades, podré ir dando click en cada una de ellas para ver el tiempo actual y el tiempo de los próximas 24 horas.

stack de tecnologias: 

 - HTML5 

 - CSS3 (si frameworks) 

 - JAVASCRIPT(vanilla, sin frameworks) 

 

Preferencias generales importantes: 

La aplicación todos los textos visibles en la plaicación web deben estar en español. 

 

Preferencias de diseño: 

 

Basate en las imagenes del diseño y en el HTML que tienes en la carpeta design del proyecto.
 

 

Preferencias de estilos: 
- Eliminar TailwindCSS y pasarlo todo a CSS nativo
- Colores (los del diseño)
- Uso de medidas con rem, usando font-size base de 10px  
- Use de HTML5 y CSS3 nativo (sin tailwind, ni framewroks)  
- Usa buenas practicas de maquitación css y si es necesario usa flexbox y css grid layout.   
- Que la webApp sea responsive 

 

Preferencias de código: 

- No añadas dependecias externas 

- HTML debe ser semnatico 

- No uses alert, confirm, prompr, todo el feedback debe ser visual en el dom. 

- No uses innnerHTML, todo contenido  debe ser insertado con appendChild, o previamente creando un elemento con document.createElemnt 

- Cuidado con olvidar prevenir el default de los eventos en submits o clicks 

- Priorizar el cpodigo legible y mantenible 

- Prioriza que el código sea sencillo de entender 

- Si el agente duda, que revise las especifaciones del proyecto y si no que pregunte al usuario. 

 

 

Estrucutra de archivos: 

- desgin(desgin – contiene los diseños) 

- carpeta(assets) 

    - carpeta(css) 

    - carpeta(js) 

    - carpeta(img) 

- index.html 

- AGENTS.md 

 