// Gera as imagens derivadas do ícone e a imagem de compartilhamento (Open Graph).
// Uso: python3 -m http.server 8765 & node ferramentas/gerar_imagens.js http://localhost:8765/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto(base + 'ferramentas/og.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'img/og.png' });
  const tamanhos = [['img/favicon-48.png', 48, 0], ['img/apple-touch-icon.png', 180, 0], ['img/icone-192.png', 192, 0], ['img/icone-512.png', 512, 0], ['img/icone-maskable-512.png', 512, 1]];
  for (const [arq, t, mascara] of tamanhos) {
    const q = await b.newPage({ viewport: { width: t, height: t } });
    // maskable: fundo cheio e ícone com margem de segurança de 10%
    const html = mascara
      ? `<body style="margin:0;background:#3B2416"><img src="${base}img/icone.svg" style="width:80%;height:80%;margin:10%;display:block"></body>`
      : `<body style="margin:0;background:transparent"><img src="${base}img/icone.svg" style="width:100%;height:100%;display:block"></body>`;
    await q.setContent(html);
    await q.waitForTimeout(150);
    await q.screenshot({ path: arq, omitBackground: !mascara });
    await q.close();
  }
  await b.close();
  console.log('imagens geradas em img/');
})();
