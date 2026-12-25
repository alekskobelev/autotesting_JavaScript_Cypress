'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT) || 4173;
const HOST = '127.0.0.1';
const PROJECT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.resolve(PROJECT_DIR, '..', 'docs');
const STAND_DIR = path.join(PROJECT_DIR, 'stand');
const SCREENSHOTS_DIR = path.join(PROJECT_DIR, 'cypress', 'screenshots');

const ALLOWED_TARGETS = Object.freeze({
  docs: { script: 'cy:run:docs', label: 'Smoke-тест портала (docs_smoke.cy.js)' },
  examples: { script: 'cy:run:examples', label: '10 учебных примеров (examples/*.cy.js)' },
  tutorial: { script: 'cy:run:tutorial', label: 'Учебный тест (tutorial_basics.cy.js)' },
  practice: { script: 'cy:run:practice', label: 'Практика (practice_real_world.cy.js)' },
  ts: { script: 'cy:run:ts', label: 'TypeScript (ts_example.cy.ts)' },
  login: { script: 'cy:run:login', label: 'Локаторы qa.skb (lesson_locators.cy.js)' },
  data: { script: 'cy:run:data', label: 'Данные qa.skb (lesson_data.cy.js)' },
  dinabots: { script: 'cy:run:dinabots', label: 'E2E Дина-боты (dinabots.cy.js)' }
});

const MIME = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
});

let isRunning = false;

function buildCleanEnv() {
  const env = Object.assign({}, process.env);
  delete env.ELECTRON_RUN_AS_NODE;
  return env;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, callback) {
  let raw = '';
  req.on('data', (chunk) => {
    raw += chunk;
    if (raw.length > 4096) req.destroy();
  });
  req.on('end', () => {
    try {
      callback(null, raw ? JSON.parse(raw) : {});
    } catch (err) {
      callback(err);
    }
  });
}

function listPngFiles(dir, baseDir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listPngFiles(full, baseDir));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

function spawnNpm(scriptName, options) {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  return spawn(npmCmd, ['run', scriptName], Object.assign({
    cwd: PROJECT_DIR,
    env: buildCleanEnv(),
    shell: process.platform === 'win32'
  }, options || {}));
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // allow CLI / same-origin non-CORS requests without Origin
  const allowed = new Set([
    `http://127.0.0.1:${PORT}`,
    `http://localhost:${PORT}`,
    `http://[::1]:${PORT}`
  ]);
  return allowed.has(origin);
}

function killProcessTree(child) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    try {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } catch (_) {
      try { child.kill(); } catch (__) {}
    }
  } else {
    try { child.kill('SIGTERM'); } catch (_) {}
  }
}

function serveScreenshot(reqPath, res) {
  let rel = '';
  try {
    rel = decodeURIComponent(reqPath.slice('/api/screenshot/'.length)).replace(/^\/+/, '');
  } catch (_) {
    sendJson(res, 400, { error: 'Invalid screenshot path' });
    return;
  }
  const resolved = path.resolve(SCREENSHOTS_DIR, rel);
  if (!resolved.startsWith(SCREENSHOTS_DIR + path.sep) || path.extname(resolved).toLowerCase() !== '.png') {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'image/png',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(resolved).pipe(res);
}

function serveStatic(reqPath, res) {
  let rel = '';
  try {
    rel = reqPath === '/' ? 'index.html' : decodeURIComponent(reqPath.split('?')[0]).replace(/^\/+/, '');
  } catch (_) {
    sendJson(res, 400, { error: 'Invalid path' });
    return;
  }
  const resolved = path.resolve(DOCS_DIR, rel);
  if (resolved !== DOCS_DIR && !resolved.startsWith(DOCS_DIR + path.sep)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(resolved).pipe(res);
}

function handleRequest(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    const specs = Object.keys(ALLOWED_TARGETS).map((key) => ({
      id: key,
      label: ALLOWED_TARGETS[key].label,
      script: ALLOWED_TARGETS[key].script
    }));
    sendJson(res, 200, {
      ok: true,
      mode: 'local-runner',
      busy: isRunning,
      specs
    });
    return;
  }

  // Local training stands (qa.skb & Дина-боты)
  if (req.method === 'GET' && (urlPath === '/stand/login' || urlPath === '/stand/login/')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    fs.createReadStream(path.join(STAND_DIR, 'login.html')).pipe(res);
    return;
  }

  if (req.method === 'GET' && (urlPath === '/stand/dinabots' || urlPath === '/stand/dinabots/')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    fs.createReadStream(path.join(STAND_DIR, 'dinabots.html')).pipe(res);
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/auth/login') {
    readJsonBody(req, (err, body) => {
      if (err || !body) { sendJson(res, 400, { message: 'Нужно исправить проблему валидации' }); return; }
      const email = String(body.email || '').trim();
      const password = String(body.password || '');
      if (!email.includes('@')) {
        sendJson(res, 400, { message: 'Нужно исправить проблему валидации' });
      } else if (email === 'student@qa.skb' && password === 'SkbPass2026!') {
        sendJson(res, 200, { message: 'Авторизация прошла успешно' });
      } else {
        // Intentionally preserves lowercase bug demo (StUdEnT@qa.skb != student@qa.skb)
        sendJson(res, 400, { message: 'Такого логина или пароля нет' });
      }
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/v2/luhn_check') {
    readJsonBody(req, (err, body) => {
      const card = String((body && body.card_number) || '').replace(/\s+/g, '');
      const cvv = String((body && body.cvv) || '').trim();
      if (err || card.length < 16 || cvv !== '125') {
        sendJson(res, 400, { ok: false, error: 'Invalid card or CVV' });
      } else {
        sendJson(res, 200, { ok: true, valid: true });
      }
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/v2/payments') {
    readJsonBody(req, (err, body) => {
      const code = String((body && body.code) || '').trim();
      if (err || code !== '56456') {
        sendJson(res, 400, { ok: false, error: 'Invalid 3DS code' });
      } else {
        sendJson(res, 200, { ok: true, status: 'paid' });
      }
    });
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/screenshots') {
    sendJson(res, 200, { files: listPngFiles(SCREENSHOTS_DIR, SCREENSHOTS_DIR) });
    return;
  }

  if (req.method === 'GET' && urlPath.startsWith('/api/screenshot/')) {
    serveScreenshot(urlPath, res);
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/open') {
    if (!isAllowedOrigin(req)) {
      sendJson(res, 403, { error: 'Forbidden origin' });
      return;
    }
    const child = spawnNpm('cy:open', { detached: true, stdio: 'ignore' });
    child.on('error', (spawnErr) => {
      console.error('Failed to spawn cy:open:', spawnErr.message);
    });
    child.unref();
    sendJson(res, 200, { ok: true, message: 'Запущено окно Cypress UI (npm run cy:open).' });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/run') {
    if (!isAllowedOrigin(req)) {
      sendJson(res, 403, { error: 'Forbidden origin' });
      return;
    }
    if (isRunning) {
      sendJson(res, 409, { error: 'Cypress уже выполняется. Дождитесь завершения текущего прогона.' });
      return;
    }
    readJsonBody(req, (err, body) => {
      if (err || !body || typeof body.target !== 'string') {
        sendJson(res, 400, { error: 'Invalid request body' });
        return;
      }
      const spec = ALLOWED_TARGETS[body.target];
      if (!spec) {
        sendJson(res, 400, { error: 'Unknown spec target' });
        return;
      }

      isRunning = true;
      const started = Date.now();
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      res.write(`> npm run ${spec.script}\n\n`);

      const child = spawnNpm(spec.script);
      child.stdout.on('data', (chunk) => res.write(chunk));
      child.stderr.on('data', (chunk) => res.write(chunk));
      child.on('error', (spawnErr) => {
        res.write(`\n[ERROR] ${spawnErr.message}\n`);
      });
      child.on('close', (code) => {
        isRunning = false;
        const durationMs = Date.now() - started;
        res.write(`\n__CYPRESS_DONE__:${JSON.stringify({ exitCode: code, durationMs })}\n`);
        res.end();
      });
      res.on('close', () => {
        if (isRunning && !res.writableEnded) {
          killProcessTree(child);
          isRunning = false;
        }
      });
    });
    return;
  }

  if (req.method === 'GET') {
    serveStatic(urlPath, res);
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}

const ipv4Server = http.createServer(handleRequest);
ipv4Server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Порт ${PORT} уже занят. Закройте предыдущее окно npm run portal или задайте другой порт (например, PORT=4174).`);
  } else {
    console.error('Ошибка запуска IPv4-сервера:', err.message);
  }
  process.exit(1);
});

ipv4Server.listen(PORT, HOST, () => {
  console.log(`Cypress QA Kit portal runner started: http://${HOST}:${PORT} (and http://localhost:${PORT})`);
  console.log('Open this URL in your browser to run real Cypress directly from the portal.');
  console.log('Press Ctrl+C to stop.');
});

const ipv6Server = http.createServer(handleRequest);
ipv6Server.on('error', (err) => {
  if (err && (err.code === 'EAFNOSUPPORT' || err.code === 'EADDRNOTAVAIL')) {
    return;
  }
  if (err && err.code === 'EADDRINUSE') {
    console.warn(`IPv6 ::1:${PORT} уже занят — продолжаем работу на http://${HOST}:${PORT}.`);
    return;
  }
  console.warn('Не удалось открыть IPv6 ::1:', err.message);
});
ipv6Server.listen({ port: PORT, host: '::1', ipv6Only: true }, () => {
  console.log(`IPv6 listener active: http://[::1]:${PORT}`);
});
