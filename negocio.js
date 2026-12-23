/* Todo lo que cambia de un cliente a otro está aquí. */
globalThis.NEGOCIO = {
  nombre: 'Retache',
  giro: 'Café',
  frase: 'Café de olla y pan del día',
  // Dirección que abren el chip NFC y el QR. Si la cambias, vuelve a generar la tarjeta.
  url: 'https://leoxvalaz.github.io/muestra-cafe-retache/',
  // Con lada de país y sin signos, por ejemplo 5217221234567. Vacío: WhatsApp pide elegir contacto.
  whatsapp: '',
  // Enlaces reales del cliente. Vacíos: la página explica qué se abriría.
  resenas: '',
  mapa: '',
  // Vacío: no se muestra el botón de Wi-Fi.
  wifi: { red: 'Retache clientes', clave: 'pandulce' },
  // Días abiertos: 0 es domingo y 6 es sábado. La página calcula si está abierto en este momento.
  horario: { texto: 'Martes a domingo, de 8:00 a 20:00', dias: [0, 2, 3, 4, 5, 6], abre: '08:00', cierra: '20:00', zona: 'America/Mexico_City' },
  // Tarjeta de sellos de demostración: solo se muestra con esMuestra. La real necesita que el negocio ponga cada sello.
  sellos: { meta: 10, inicio: 3, premio: 'Café de olla', regla: 'Un sello por cada compra',
    // Tarjeta real del cliente (proyecto sellos-digitales). Vacío: solo queda la simulación.
    tarjeta: 'https://sellos-digitales.sellos-digitales.workers.dev/retache' },
  esMuestra: true,
  menu: [
    { nombre: 'Café', productos: [
      { nombre: 'Café de olla', detalle: 'Con canela y piloncillo, en taza de peltre', precio: 38, foto: 'imagenes/taza.webp', alt: 'Taza de peltre azul con café de olla y dos rajas de canela' },
      { nombre: 'Americano', detalle: 'Caliente o con hielo', precio: 40 },
      { nombre: 'Capuchino', detalle: 'Leche entera, deslactosada o de avena', precio: 55 },
      { nombre: 'Chocolate de agua', detalle: 'Batido con molinillo', precio: 48 }
    ] },
    { nombre: 'Pan', productos: [
      { nombre: 'Concha', detalle: 'De vainilla, con costra rosa', precio: 22, foto: 'imagenes/concha.webp', alt: 'Concha rosa en un plato de peltre blanco' },
      { nombre: 'Oreja', detalle: 'Hojaldre con azúcar tostada', precio: 20 },
      { nombre: 'Garibaldi', detalle: 'Mermelada de chabacano y grageas', precio: 26 }
    ] },
    { nombre: 'Desayunos', productos: [
      { nombre: 'Molletes', detalle: 'Frijoles, queso gratinado y pico de gallo', precio: 78 },
      { nombre: 'Chilaquiles verdes', detalle: 'Con huevo o pollo, crema y queso', precio: 105 },
      { nombre: 'Enfrijoladas', detalle: 'Rellenas de queso fresco', precio: 98 }
    ] }
  ]
};
