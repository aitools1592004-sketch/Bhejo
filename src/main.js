import '@fontsource-variable/archivo/wdth.css';

const params = new URLSearchParams(location.search);
await document.fonts.load('800 expanded 64px "Archivo Variable"');
if (params.has('sheet')) {
  const canvas = document.querySelector('#scene');
  Object.assign(canvas.style, { position: 'fixed', inset: 0, width: '100%', height: '100%', background: '#f5f5f3' });
  const { initSheet } = await import('./scene/sheet.js');
  initSheet(canvas, params);
}
