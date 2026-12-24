(function () {
  'use strict';

  var app = window.QAApp;
  var $ = app.$;
  var presets = app.presets;
  var unlockAchievement = app.unlockAchievement;

  // ---------- JS Sandbox ----------
  function initSandbox() {
    var select = $('preset-select');
    var codeArea = $('sandbox-code');
    var descEl = $('preset-description');
    var outputEl = $('sandbox-output');

    if (!presets.length) {
      select.innerHTML = '<option value="">Нет примеров</option>';
    } else {
      presets.forEach(function (p) {
        var opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        select.appendChild(opt);
      });
      loadPreset(presets[0].id);
    }

    function loadPreset(id) {
      var found = presets.find(function (p) { return p.id === id; });
      if (!found) return;
      descEl.textContent = found.description || '';
      codeArea.value = found.code || '';
    }

    select.addEventListener('change', function () {
      loadPreset(select.value);
    });

    $('sandbox-reset-btn').addEventListener('click', function () {
      loadPreset(select.value);
    });

    $('sandbox-clear-btn').addEventListener('click', function () {
      outputEl.innerHTML = '<div class="console-hint">Консоль очищена.</div>';
    });

    codeArea.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runSandboxCode(codeArea.value, outputEl);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        var start = codeArea.selectionStart;
        var end = codeArea.selectionEnd;
        codeArea.value = codeArea.value.substring(0, start) + '  ' + codeArea.value.substring(end);
        codeArea.selectionStart = codeArea.selectionEnd = start + 2;
      }
    });

    $('sandbox-run-btn').addEventListener('click', function () {
      runSandboxCode(codeArea.value, outputEl);
    });
  }

  function formatConsoleArg(val) {
    if (typeof val === 'string') return val;
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val, null, 2);
      } catch (_) {
        return String(val);
      }
    }
    return String(val);
  }

  function runSandboxCode(source, outputEl) {
    outputEl.innerHTML = '';
    var logs = [];

    function pushLine(kind, args) {
      logs.push({
        kind: kind,
        text: Array.prototype.map.call(args, formatConsoleArg).join(' ')
      });
    }

    var fakeConsole = {
      log: function () { pushLine('log', arguments); },
      info: function () { pushLine('log', arguments); },
      warn: function () { pushLine('warn', arguments); },
      error: function () { pushLine('error', arguments); }
    };

    try {
      var fn = new Function('console', source);
      var ret = fn(fakeConsole);
      if (ret !== undefined) {
        logs.push({ kind: 'return', text: '=> ' + formatConsoleArg(ret) });
      }
    } catch (err) {
      logs.push({ kind: 'error', text: err.name + ': ' + err.message });
    }

    if (!logs.length) {
      outputEl.innerHTML = '<div class="console-hint">Код выполнен без вывода в console.log().</div>';
      return;
    }

    logs.forEach(function (entry) {
      var div = document.createElement('div');
      div.className = 'console-line ' + entry.kind;
      div.textContent = entry.text;
      outputEl.appendChild(div);
    });

    unlockAchievement('sandbox-runner');
  }


  app.initSandbox = initSandbox;
  app.formatConsoleArg = formatConsoleArg;
  app.runSandboxCode = runSandboxCode;
})();
