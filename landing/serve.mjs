// Execução local: serve landing/site em /apresentacao/ e repassa o restante ao app publicado,
// mantendo a mesma origem (necessário para a sessão). Não exige backend na máquina.
// Uso: node landing/serve.mjs  →  http://localhost:4173/apresentacao/
import { createServer } from 'node:http';
import { request } from 'node:https';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const alvo = new URL(process.env.ELEVVA_APP_URL || 'https://web-production-56933b0d.up.railway.app/');
const porta = Number(process.env.PORT || 4173);
const site = join(dirname(fileURLToPath(import.meta.url)), 'site');
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2',
};

createServer(async (req, res) => {
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host || '')) return void res.writeHead(403).end();
  const caminho = req.url.split('?')[0];
  if (caminho === '/apresentacao') {
    res.writeHead(302, { location: '/apresentacao/' }).end();
    return;
  }
  if (caminho.startsWith('/apresentacao/')) {
    const relativo = caminho.slice('/apresentacao/'.length) || 'index.html';
    const arquivo = normalize(join(site, relativo));
    if (!arquivo.startsWith(site + sep)) return void res.writeHead(404).end();
    try {
      const corpo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': tipos[extname(arquivo)] || 'application/octet-stream' });
      res.end(corpo);
    } catch {
      res.writeHead(404).end('Não encontrado');
    }
    return;
  }
  const headers = { ...req.headers, host: alvo.host };
  delete headers['accept-encoding']; // o bundle precisa chegar legível para a troca abaixo
  if (headers.origin) headers.origin = alvo.origin;
  if (headers.referer) headers.referer = alvo.origin + '/';
  const saida = request(new URL(req.url, alvo.origin), { method: req.method, headers }, (resposta) => {
    if (!/javascript/.test(resposta.headers['content-type'] || '')) {
      res.writeHead(resposta.statusCode, resposta.headers);
      resposta.pipe(res);
      return;
    }
    // O bundle publicado chama a API pelo endereço absoluto; localmente ele passa pelo proxy.
    const partes = [];
    resposta.on('data', (parte) => partes.push(parte));
    resposta.on('end', () => {
      const corpo = Buffer.concat(partes).toString('utf8').replaceAll(alvo.origin, 'http://' + req.headers.host);
      const cabecalhos = { ...resposta.headers, 'cache-control': 'no-store' };
      delete cabecalhos['content-length'];
      delete cabecalhos.etag;
      res.writeHead(resposta.statusCode, cabecalhos);
      res.end(corpo);
    });
  });
  saida.on('error', () => {
    if (!res.headersSent) res.writeHead(502);
    res.end('Sem conexão com a aplicação publicada.');
  });
  req.pipe(saida);
}).listen(porta, '127.0.0.1', () => {
  console.log(`Elevva: http://localhost:${porta}/apresentacao/  (app: ${alvo.origin})`);
});
