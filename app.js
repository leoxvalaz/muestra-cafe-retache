(() => {
  const n = NEGOCIO;
  const $ = (id) => document.getElementById(id);
  const pesos = (v) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(v);
  const enlaceWhatsApp = (texto) => `https://wa.me/${n.whatsapp}?text=${encodeURIComponent(texto)}`;
  const icono = (id) => {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
    s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', `#i-${id}`); s.append(u); return s;
  };
  const crear = (etiqueta, clase, ...hijos) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    e.append(...hijos);
    return e;
  };

  /* Datos del negocio */
  document.title = `${n.giro} ${n.nombre}: menú, Wi-Fi y reseñas`;
  $('giro').textContent = n.giro;
  $('nombre').textContent = n.nombre;
  $('horario').textContent = n.horario.texto;
  $('muestra').hidden = !n.esMuestra;
  $('whatsapp').href = enlaceWhatsApp(`Hola, ${n.giro} ${n.nombre}. Quiero hacer una pregunta.`);

  const mostrarEstado = () => {
    const h = n.horario;
    const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: h.zona, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const hora = `${partes.hour}:${partes.minute}`;
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday);
    const abierto = h.dias.includes(dia) && hora >= h.abre && hora < h.cierra;
    $('estado').textContent = abierto ? `Abierto, cierra a las ${h.cierra}` : 'Cerrado en este momento';
  };
  mostrarEstado();
  setInterval(mostrarEstado, 60000);

  /* Ventanas */
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-cerrar]')) d.close();
  }));
  const avisos = {
    resenas: ['Aquí se abre Google', 'En la tarjeta de un cliente, este botón lleva directo a la ventana para escribir su reseña.'],
    mapa: ['Aquí se abre el mapa', 'En la tarjeta de un cliente, este botón muestra la ruta hasta su local.']
  };
  document.querySelectorAll('[data-abrir]').forEach((boton) => boton.addEventListener('click', () => {
    const tipo = boton.dataset.abrir;
    if (n[tipo]) return window.open(n[tipo], '_blank', 'noopener');
    [$('aviso-titulo').textContent, $('aviso-texto').textContent] = avisos[tipo];
    $('aviso').showModal();
  }));

  $('ver-wifi').hidden = !n.wifi;
  if (n.wifi) {
    $('wifi-red').textContent = n.wifi.red;
    $('wifi-clave').textContent = n.wifi.clave;
    $('ver-wifi').addEventListener('click', () => { $('copiar').textContent = 'Copiar clave'; $('wifi').showModal(); });
    $('copiar').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(n.wifi.clave);
        $('copiar').textContent = 'Clave copiada';
      } catch {
        getSelection().selectAllChildren($('wifi-clave'));
        $('copiar').textContent = 'Mantén presionada la clave para copiarla';
      }
    });
  }

  /* Pedido */
  const productos = n.menu.flatMap((c) => c.productos);
  const pedido = new Map(productos.map((p) => [p, 0]));
  const controles = [];
  const elegidos = () => productos.filter((p) => pedido.get(p));
  const suma = () => elegidos().reduce((t, p) => t + p.precio * pedido.get(p), 0);

  const crearControl = (producto) => {
    const menos = crear('button', 'menos', icono('menos')), numero = crear('output'), mas = crear('button', 'mas', icono('mas'));
    menos.type = mas.type = 'button';
    menos.setAttribute('aria-label', `Quitar ${producto.nombre}`);
    mas.setAttribute('aria-label', `Agregar ${producto.nombre}`);
    const cambiar = (delta) => {
      const cantidad = Math.max(0, pedido.get(producto) + delta);
      if (!cantidad && document.activeElement === menos) mas.focus();
      pedido.set(producto, cantidad);
      actualizar();
      $('anuncio').textContent = `${producto.nombre}: ${cantidad}. Total ${pesos(suma())}`;
    };
    menos.addEventListener('click', () => cambiar(-1));
    mas.addEventListener('click', () => cambiar(1));
    const pintar = () => {
      const cantidad = pedido.get(producto);
      numero.textContent = cantidad;
      menos.hidden = numero.hidden = !cantidad;
    };
    controles.push(pintar);
    pintar();
    return crear('div', 'cantidad', menos, numero, mas);
  };

  const filasPedido = productos.map((p) => {
    const importe = crear('p', 'producto-detalle');
    const fila = crear('li', 'producto', crear('div', '', crear('p', 'producto-nombre', p.nombre), importe), crearControl(p));
    controles.push(() => { fila.hidden = !pedido.get(p); importe.textContent = pesos(p.precio * pedido.get(p)); });
    return fila;
  });
  $('lineas').append(...filasPedido);

  function actualizar() {
    controles.forEach((f) => f());
    const piezas = productos.reduce((t, p) => t + pedido.get(p), 0);
    $('barra').hidden = !piezas;
    document.body.classList.toggle('con-pedido', piezas > 0);
    $('barra-total').textContent = $('total').textContent = pesos(suma());
    if (!piezas && $('pedido').open) $('pedido').close();
  }
  $('revisar').addEventListener('click', () => $('pedido').showModal());
  $('cliente').addEventListener('input', () => { $('cliente').removeAttribute('aria-invalid'); $('cliente-error').hidden = true; });
  $('pedido-forma').addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(e.target), cliente = datos.get('cliente').trim(), nota = datos.get('nota').trim();
    if (!cliente) {
      $('cliente').setAttribute('aria-invalid', 'true');
      $('cliente-error').hidden = false;
      return $('cliente').focus();
    }
    const lineas = elegidos().map((p) => `${pedido.get(p)} x ${p.nombre} (${pesos(p.precio * pedido.get(p))})`);
    const texto = [`Hola, soy ${cliente}. Quiero pedir:`, ...lineas, `Total: ${pesos(suma())}`, datos.get('modo'), nota && `Indicaciones: ${nota}`].filter(Boolean).join('\n');
    window.open(enlaceWhatsApp(texto), '_blank', 'noopener');
  });

  /* Tarjeta de sellos (demostración): se guarda solo en este navegador. */
  if (n.sellos && n.esMuestra) {
    const { meta, inicio, premio, regla } = n.sellos, CLAVE = 'muestra-sellos';
    let llevo = inicio;
    try {
      const guardado = Number(localStorage.getItem(CLAVE) ?? inicio);
      if (Number.isInteger(guardado) && guardado >= 0 && guardado <= meta) llevo = guardado;
    } catch { /* Sin almacenamiento, la demostración empieza de nuevo en cada visita. */ }
    document.querySelector('.sellos-motitas').innerHTML = motitas(100, 80, 120, 77, '#fff', 0.7);
    const tazas = Array.from({ length: meta }, (_, i) => {
      const cafe = crear('span', 'cafe');
      return crear('span', i === meta - 1 ? 'taza taza-premio' : 'taza', icono('taza'), cafe);
    });
    $('tazas').append(...tazas);
    const pintarSellos = (canjeado) => {
      const faltan = meta - llevo, lleno = !faltan;
      tazas.forEach((t, i) => t.classList.toggle('llena', i < llevo));
      $('tazas').setAttribute('aria-label', `${llevo} de ${meta} sellos`);
      $('sellos-titulo').textContent = lleno ? `${premio} gratis` : `Junta ${meta} sellos y te invitamos un ${premio.toLowerCase()}`;
      $('sellos-estado').textContent = lleno ? 'Completaste tu tarjeta. Enséñala al pagar.'
        : canjeado ? 'Canjeado. Empieza tu siguiente tarjeta.'
        : llevo ? `Llevas ${llevo}. Te ${faltan === 1 ? 'falta 1' : `faltan ${faltan}`}.` : `${regla}.`;
      $('sellar').textContent = lleno ? 'Canjear mi café' : 'Simular una compra';
    };
    $('sellar').addEventListener('click', () => {
      const canje = llevo === meta;
      llevo = canje ? 0 : llevo + 1;
      try { localStorage.setItem(CLAVE, llevo); } catch { /* Ver arriba. */ }
      pintarSellos(canje);
    });
    if (n.sellos.tarjeta) { $('tarjeta-real').href = n.sellos.tarjeta; $('tarjeta-real').hidden = false; }
    pintarSellos();
    $('sellos').hidden = false;
  }

  /* Menú */
  n.menu.forEach((categoria, i) => {
    const id = `cat-${i}`;
    const lista = crear('ul');
    for (const p of categoria.productos) {
      const fila = crear('li', p.foto ? 'producto con-foto' : 'producto');
      if (p.foto) {
        const img = crear('img');
        Object.assign(img, { loading: 'lazy', width: 900, height: 900, alt: p.alt || p.nombre, src: p.foto });
        fila.append(img);
      }
      fila.append(crear('div', '', crear('p', 'producto-nombre', p.nombre), crear('p', 'producto-detalle', p.detalle)),
        crear('div', 'producto-lado', crear('span', 'precio', pesos(p.precio)), crearControl(p)));
      lista.append(fila);
    }
    const seccion = crear('section', 'categoria', crear('h2', '', categoria.nombre), lista);
    seccion.id = id;
    $('menu').append(seccion);
    const enlace = crear('a', '', categoria.nombre);
    enlace.href = `#${id}`;
    $('categorias').append(enlace);
  });
  const enlaces = [...$('categorias').children], secciones = [...$('menu').children];
  const marcar = () => {
    let actual = secciones.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .35);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) actual = secciones.length - 1;
    enlaces.forEach((a, i) => i === Math.max(0, actual) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', marcar, { passive: true });
  marcar();
})();
