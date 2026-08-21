const counters = {
  http_requests_total: 0,
  http_errors_total: 0,
};

const histogram = {};

function observe(path, method, statusCode, durationMs) {
  counters.http_requests_total += 1;
  if (statusCode >= 500) counters.http_errors_total += 1;
  const key = `${method} ${path}`;
  if (!histogram[key]) {
    histogram[key] = { count: 0, totalMs: 0 };
  }
  histogram[key].count += 1;
  histogram[key].totalMs += durationMs;
}

function snapshot() {
  return {
    uptimeSeconds: Math.round(process.uptime()),
    memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    counters,
    routes: Object.fromEntries(
      Object.entries(histogram).map(([route, v]) => [
        route,
        { count: v.count, avgMs: Math.round(v.totalMs / v.count) },
      ])
    ),
  };
}

function reset() {
  counters.http_requests_total = 0;
  counters.http_errors_total = 0;
  for (const key of Object.keys(histogram)) delete histogram[key];
}

module.exports = { observe, snapshot, reset };
