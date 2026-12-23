/* Dibujos compartidos por la página y la tarjeta impresa. */
(() => {
  // Motitas del peltre: siempre iguales para una misma semilla.
  globalThis.motitas = (ancho, alto, cantidad, semilla, color, escala = 1, evitar = () => false) => {
    let s = semilla;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    let salida = '';
    for (let i = 0; i < cantidad; i++) {
      const r = (0.12 + azar() ** 3 * 0.55) * escala;
      const x = azar() * ancho, y = azar() * alto, ry = r * (0.6 + azar() * 0.4);
      // Las motitas no pasan por detrás del texto, para que las letras queden limpias.
      if (evitar(x, y)) continue;
      salida += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${r.toFixed(2)}" ry="${ry.toFixed(2)}"/>`;
    }
    return `<g fill="${color}">${salida}</g>`;
  };
  // Taza vista desde arriba, centrada en 0,0 y con radio 50.
  globalThis.taza = () => `
    <g transform="rotate(-38)">
      <path d="M44 -13 H66 a13 13 0 0 1 0 26 H44" fill="none" stroke="#0E1F4D" stroke-width="10"/>
      <path d="M44 -13 H66 a13 13 0 0 1 0 26 H44" fill="none" stroke="#fff" stroke-width="6.4"/>
    </g>
    <circle r="50" fill="#0E1F4D"/>
    <circle r="47" fill="#fff"/>
    <circle r="40.5" fill="#D5DEEF"/>
    <circle r="38.5" fill="#3A1F14"/>
    <path d="M-31 -13 A33.6 33.6 0 0 1 -9 -32.4" fill="none" stroke="#8A5637" stroke-width="2.2" stroke-linecap="round"/>`;
})();
