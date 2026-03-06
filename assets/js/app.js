(function () {
  var state = {
    running: false,
    paused: false,
    cycle: 0,
    phase: '-',
    activeControllers: [],
    pauseWaiters: [],
    apiBase: 'api'
  };

  var ui = {
    statePill: document.getElementById('statePill'),
    phasePill: document.getElementById('phasePill'),
    cyclePill: document.getElementById('cyclePill'),
    downloadValue: document.getElementById('downloadValue'),
    uploadValue: document.getElementById('uploadValue'),
    pingValue: document.getElementById('pingValue'),
    historyBody: document.getElementById('historyBody'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    stopBtn: document.getElementById('stopBtn'),
    appRoot: document.getElementById('speedtestApp')
  };

  if (ui.appRoot && ui.appRoot.dataset.apiBase) {
    state.apiBase = ui.appRoot.dataset.apiBase;
  }

  function endpoint(path) {
    return state.apiBase.replace(/\/$/, '') + '/' + path;
  }

  function setStateLabel() {
    var mode = state.running ? (state.paused ? 'pausado' : 'ejecutando') : 'inactivo';
    ui.statePill.textContent = 'Estado: ' + mode;
    ui.phasePill.textContent = 'Fase: ' + state.phase;
    ui.cyclePill.textContent = 'Ciclo: ' + state.cycle;
  }

  function setButtons() {
    ui.startBtn.disabled = state.running;
    ui.pauseBtn.disabled = !state.running;
    ui.stopBtn.disabled = !state.running;
    ui.pauseBtn.textContent = state.paused ? 'Reanudar' : 'Pausar';
  }

  function setPhase(name) {
    state.phase = name;
    setStateLabel();
  }

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function waitWhilePausedOrStopped() {
    if (!state.running) {
      throw new Error('stopped');
    }
    if (!state.paused) {
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      state.pauseWaiters.push({ resolve: resolve, reject: reject });
    });
  }

  function addController(controller) {
    state.activeControllers.push(controller);
  }

  function createController() {
    if (typeof AbortController !== 'undefined') {
      return new AbortController();
    }
    return {
      signal: undefined,
      abort: function () {}
    };
  }

  function removeController(controller) {
    state.activeControllers = state.activeControllers.filter(function (c) {
      return c !== controller;
    });
  }

  function abortActiveTransfers() {
    state.activeControllers.forEach(function (controller) {
      try {
        controller.abort();
      } catch (e) {
      }
    });
    state.activeControllers = [];
  }

  function releasePauseWaiters() {
    state.pauseWaiters.forEach(function (waiter) {
      waiter.resolve();
    });
    state.pauseWaiters = [];
  }

  function rejectPauseWaiters() {
    state.pauseWaiters.forEach(function (waiter) {
      waiter.reject(new Error('stopped'));
    });
    state.pauseWaiters = [];
  }

  function bytesToMbps(bytes, seconds) {
    if (seconds <= 0) {
      return 0;
    }
    return (bytes * 8) / (seconds * 1000000);
  }

  function randomBytes(size) {
    var bytes = new Uint8Array(size);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
      return bytes;
    }

    for (var i = 0; i < size; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
    return bytes;
  }

  function normalizeError(error) {
    if (!error) {
      return 'error desconocido';
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error && error.message) {
      return error.message;
    }
    return 'error desconocido';
  }

  async function safeRun(label, fn, fallbackValue) {
    try {
      return await fn();
    } catch (error) {
      if (error && error.message === 'stopped') {
        throw error;
      }

      setPhase(label + ' con error');
      console.error('Speedtest phase failed:', label, error);
      return typeof fallbackValue === 'number' ? fallbackValue : 0;
    }
  }

  async function measurePing(samples) {
    var totalSamples = typeof samples === 'number' ? samples : 8;
    setPhase('ping');
    var values = [];

    for (var i = 0; i < totalSamples; i++) {
      if (!state.running) {
        throw new Error('stopped');
      }
      await waitWhilePausedOrStopped();

      var t0 = performance.now();
      var res = await fetch(endpoint('ping.php') + '?t=' + Date.now() + '&i=' + i, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Ping HTTP ' + res.status);
      }
      await res.json();
      values.push(performance.now() - t0);

      var pingAvg = values.reduce(function (a, b) { return a + b; }, 0) / values.length;
      ui.pingValue.innerHTML = pingAvg.toFixed(2) + ' <small>ms</small>';
      await sleep(120);
    }

    return values.reduce(function (a, b) { return a + b; }, 0) / values.length;
  }

  async function runTransferBatch(config) {
    var endAt = performance.now() + config.durationMs;
    var bytes = 0;

    var workers = Array.from({ length: config.streams }, function (_, index) {
      return (async function () {
        while (performance.now() < endAt && state.running) {
          await waitWhilePausedOrStopped();

          var controller = createController();
          addController(controller);

          try {
            if (config.mode === 'download') {
              var downloadUrl = endpoint('download.php') + '?size=' + config.chunkSize + '&w=' + index + '&t=' + Date.now();
              var res = await fetch(downloadUrl, { signal: controller.signal, cache: 'no-store' });
              if (!res.ok) {
                throw new Error('Download HTTP ' + res.status);
              }

              if (res.body && typeof res.body.getReader === 'function') {
                var reader = res.body.getReader();
                while (true) {
                  var chunk = await reader.read();
                  if (chunk.done) {
                    break;
                  }
                  bytes += chunk.value.byteLength;
                  config.onProgress(bytes);
                }
              } else {
                var blob = await res.blob();
                bytes += blob.size;
                config.onProgress(bytes);
              }
            } else {
              var payload = randomBytes(config.chunkSize);
              var uploadRes = await fetch(endpoint('upload.php') + '?w=' + index + '&t=' + Date.now(), {
                method: 'POST',
                body: payload,
                signal: controller.signal,
                cache: 'no-store',
                headers: { 'Content-Type': 'application/octet-stream' }
              });
              if (!uploadRes.ok) {
                throw new Error('Upload HTTP ' + uploadRes.status);
              }
              bytes += config.chunkSize;
              config.onProgress(bytes);
            }
          } catch (error) {
            var wasAborted = controller.signal && controller.signal.aborted;
            if (!state.running || wasAborted) {
              break;
            }
            // Network hiccups should not end infinite testing; keep worker alive.
            await sleep(120);
          } finally {
            removeController(controller);
          }
        }
      })();
    });

    await Promise.all(workers);
    return bytes;
  }

  async function measureDownload() {
    setPhase('descarga');
    var startedAt = performance.now();
    var totalBytes = await runTransferBatch({
      durationMs: 8000,
      streams: 4,
      mode: 'download',
      chunkSize: 2000000,
      onProgress: function (bytes) {
        var elapsed = (performance.now() - startedAt) / 1000;
        ui.downloadValue.innerHTML = bytesToMbps(bytes, elapsed).toFixed(2) + ' <small>Mbps</small>';
      }
    });

    var elapsed = (performance.now() - startedAt) / 1000;
    return bytesToMbps(totalBytes, elapsed);
  }

  async function measureUpload() {
    setPhase('subida');
    var startedAt = performance.now();
    var totalBytes = await runTransferBatch({
      durationMs: 8000,
      streams: 3,
      mode: 'upload',
      chunkSize: 1000000,
      onProgress: function (bytes) {
        var elapsed = (performance.now() - startedAt) / 1000;
        ui.uploadValue.innerHTML = bytesToMbps(bytes, elapsed).toFixed(2) + ' <small>Mbps</small>';
      }
    });

    var elapsed = (performance.now() - startedAt) / 1000;
    return bytesToMbps(totalBytes, elapsed);
  }

  function appendHistory(cycle, ping, down, up) {
    var row = document.createElement('tr');
    var now = new Date();
    row.innerHTML =
      '<td>' + cycle + '</td>' +
      '<td>' + now.toLocaleTimeString() + '</td>' +
      '<td>' + ping.toFixed(2) + ' ms</td>' +
      '<td>' + down.toFixed(2) + ' Mbps</td>' +
      '<td>' + up.toFixed(2) + ' Mbps</td>';

    if (typeof ui.historyBody.prepend === 'function') {
      ui.historyBody.prepend(row);
    } else {
      ui.historyBody.insertBefore(row, ui.historyBody.firstChild);
    }

    while (ui.historyBody.children.length > 40) {
      ui.historyBody.removeChild(ui.historyBody.lastChild);
    }
  }

  async function startInfiniteTest() {
    state.running = true;
    state.paused = false;
    state.cycle = 0;
    setButtons();
    setStateLabel();

    try {
      while (state.running) {
        await waitWhilePausedOrStopped();
        state.cycle += 1;
        setStateLabel();

        var ping = await safeRun('ping', function () { return measurePing(); }, 0);
        var down = await safeRun('descarga', function () { return measureDownload(); }, 0);
        var up = await safeRun('subida', function () { return measureUpload(); }, 0);

        appendHistory(state.cycle, ping, down, up);
        setPhase('espera breve');
        await sleep(500);
      }
    } catch (error) {
      if (error.message !== 'stopped') {
        console.error(error);
        setPhase('error: ' + normalizeError(error));
      }
    } finally {
      state.running = false;
      state.paused = false;
      state.phase = '-';
      abortActiveTransfers();
      rejectPauseWaiters();
      setButtons();
      setStateLabel();
    }
  }

  function pauseOrResume() {
    if (!state.running) {
      return;
    }

    state.paused = !state.paused;
    if (state.paused) {
      setPhase('pausado');
      abortActiveTransfers();
    } else {
      releasePauseWaiters();
    }
    setButtons();
    setStateLabel();
  }

  function stopTest() {
    if (!state.running) {
      return;
    }
    state.running = false;
    state.paused = false;
    abortActiveTransfers();
    rejectPauseWaiters();
    setButtons();
    setStateLabel();
  }

  ui.startBtn.addEventListener('click', function () {
    if (state.running) {
      return;
    }
    startInfiniteTest();
  });

  ui.pauseBtn.addEventListener('click', pauseOrResume);
  ui.stopBtn.addEventListener('click', stopTest);

  setStateLabel();
  setButtons();
})();
