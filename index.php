<?php
$app = require __DIR__ . '/config/app.php';
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="application-name" content="<?php echo htmlspecialchars($app['name'], ENT_QUOTES, 'UTF-8'); ?>">
  <title><?php echo htmlspecialchars($app['name'], ENT_QUOTES, 'UTF-8'); ?> <?php echo htmlspecialchars($app['version'], ENT_QUOTES, 'UTF-8'); ?></title>
  <link rel="icon" type="image/x-icon" href="assets/icons/speedtest.ico">
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
  <main class="app" id="speedtestApp" data-api-base="<?php echo htmlspecialchars($app['apiBase'], ENT_QUOTES, 'UTF-8'); ?>">
    <section class="header">
      <h1 class="title"><?php echo htmlspecialchars($app['name'], ENT_QUOTES, 'UTF-8'); ?></h1>
      <span class="version"><?php echo htmlspecialchars($app['version'], ENT_QUOTES, 'UTF-8'); ?></span>
      <p class="subtitle">Inspirado en la experiencia de speedtest, ejecuta ciclos infinitos hasta pausar o detener.</p>
    </section>

    <section class="content">
      <article class="card">
        <div class="status">
          <span class="pill" id="statePill">Estado: inactivo</span>
          <span class="pill" id="phasePill">Fase: -</span>
          <span class="pill" id="cyclePill">Ciclo: 0</span>
        </div>

        <div class="grid">
          <div class="metric">
            <h3>Descarga</h3>
            <div class="value" id="downloadValue">0.00 <small>Mbps</small></div>
          </div>
          <div class="metric">
            <h3>Subida</h3>
            <div class="value" id="uploadValue">0.00 <small>Mbps</small></div>
          </div>
          <div class="metric">
            <h3>Ping</h3>
            <div class="value" id="pingValue">0.00 <small>ms</small></div>
          </div>
        </div>

        <div class="controls">
          <button class="btn-start" id="startBtn">Iniciar infinito</button>
          <button class="btn-pause" id="pauseBtn" disabled>Pausar</button>
          <button class="btn-stop" id="stopBtn" disabled>Detener</button>
        </div>

        <p class="note">
          Valores orientativos para monitoreo interno. Para mediciones certificadas de ISP y metodologia oficial,
          usa herramientas validadas externamente.
        </p>
      </article>

      <article class="card">
        <h2 style="margin:0 0 10px; font-size:1rem;">Historial de ciclos</h2>
        <div class="history">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Hora</th>
                <th>Ping</th>
                <th>Down</th>
                <th>Up</th>
              </tr>
            </thead>
            <tbody id="historyBody"></tbody>
          </table>
        </div>
      </article>
    </section>
  </main>

  <script src="assets/js/app.js"></script>
</body>
</html>
