// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — High-Concurrency Load Testing Suite
// ═════════════════════════════════════════════════════════════════════════

const http = require('http');

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000';
const parsedBase = new URL(BASE_URL);

// Persistent HTTP Agent for maximum connection reuse and high throughput
const httpAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 200,
  maxFreeSockets: 50,
  timeout: 10000
});

const ENDPOINTS = [
  { path: '/api/health', method: 'GET', weight: 3 },
  { path: '/api/scans', method: 'GET', weight: 2 },
  { path: '/api/patients', method: 'GET', weight: 2 },
  { path: '/styles/globals.css', method: 'GET', weight: 1 },
  { path: '/js/app.js', method: 'GET', weight: 1 },
  { path: '/pages/dashboard.html', method: 'GET', weight: 1 },
  { path: '/predict', method: 'POST', body: JSON.stringify({}), weight: 1 }
];

function pickRandomEndpoint() {
  const totalWeight = ENDPOINTS.reduce((acc, e) => acc + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const ep of ENDPOINTS) {
    if (r < ep.weight) return ep;
    r -= ep.weight;
  }
  return ENDPOINTS[0];
}

function sendRequest(ep) {
  return new Promise((resolve) => {
    const start = performance.now();
    const reqOptions = {
      hostname: parsedBase.hostname || 'localhost',
      port: parsedBase.port || 5000,
      path: ep.path,
      method: ep.method,
      agent: httpAgent,
      headers: {
        'Content-Type': 'application/json',
        'Connection': 'keep-alive'
      }
    };

    if (ep.body) {
      reqOptions.headers['Content-Length'] = Buffer.byteLength(ep.body);
    }

    const req = http.request(reqOptions, (res) => {
      res.on('data', () => {});
      res.on('end', () => {
        const duration = performance.now() - start;
        resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, status: res.statusCode, duration });
      });
    });

    req.on('error', (err) => {
      const duration = performance.now() - start;
      resolve({ ok: false, status: 0, duration, error: err.message });
    });

    if (ep.body) {
      req.write(ep.body);
    }
    req.end();
  });
}

function calculatePercentiles(latencies) {
  if (latencies.length === 0) return { p50: 0, p90: 0, p95: 0, p99: 0, min: 0, max: 0, avg: 0 };
  latencies.sort((a, b) => a - b);
  const min = latencies[0];
  const max = latencies[latencies.length - 1];
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  const p50 = latencies[Math.floor(latencies.length * 0.50)];
  const p90 = latencies[Math.floor(latencies.length * 0.90)];
  const p95 = latencies[Math.floor(latencies.length * 0.95)];
  const p99 = latencies[Math.floor(latencies.length * 0.99)];
  return { min, max, avg, p50, p90, p95, p99 };
}

async function runConcurrencyPhase(name, totalRequests, concurrency) {
  process.stdout.write(`\n🚀 [Phase: ${name}] Running ${totalRequests} requests with concurrency ${concurrency}...\n`);
  const latencies = [];
  let successful = 0;
  let failed = 0;
  let inFlight = 0;
  let completed = 0;

  const startTime = performance.now();

  return new Promise((resolve) => {
    function launchNext() {
      if (completed >= totalRequests) {
        if (inFlight === 0) {
          const totalElapsed = (performance.now() - startTime) / 1000;
          const rps = (successful + failed) / totalElapsed;
          const metrics = calculatePercentiles(latencies);

          console.log(`   ✅ Phase Finished in ${totalElapsed.toFixed(2)}s | RPS: ${rps.toFixed(1)} req/s`);
          console.log(`   📊 Success: ${successful}/${totalRequests} (${((successful/totalRequests)*100).toFixed(1)}%) | Errors: ${failed}`);
          console.log(`   ⏱️ Latency: Avg ${metrics.avg.toFixed(1)}ms | P50: ${metrics.p50.toFixed(1)}ms | P95: ${metrics.p95.toFixed(1)}ms | P99: ${metrics.p99.toFixed(1)}ms | Min: ${metrics.min.toFixed(1)}ms | Max: ${metrics.max.toFixed(1)}ms`);

          const isPassed = failed === 0 && metrics.p95 < 1000 && metrics.avg < 350;

          resolve({
            name,
            totalRequests,
            concurrency,
            successful,
            failed,
            rps,
            metrics,
            passed: isPassed
          });
        }
        return;
      }

      while (inFlight < concurrency && (completed + inFlight) < totalRequests) {
        inFlight++;
        const ep = pickRandomEndpoint();
        sendRequest(ep).then((res) => {
          inFlight--;
          completed++;
          latencies.push(res.duration);
          if (res.ok) successful++;
          else failed++;
          launchNext();
        });
      }
    }

    launchNext();
  });
}

async function runLoadTestSuite() {
  console.log('═════════════════════════════════════════════════════════════════════════');
  console.log('⚡ DENTALAGE-PT — High-Throughput Load Testing & SLA Verification');
  console.log(`🎯 Target Host: ${BASE_URL}`);
  console.log('═════════════════════════════════════════════════════════════════════════');

  const phases = [
    { name: 'Warmup & Baseline', totalRequests: 50, concurrency: 10 },
    { name: 'Moderate Concurrency', totalRequests: 150, concurrency: 25 },
    { name: 'High Concurrency Stress', totalRequests: 300, concurrency: 50 },
    { name: 'Peak Burst Load Test', totalRequests: 500, concurrency: 100 }
  ];

  const results = [];

  for (const phase of phases) {
    const res = await runConcurrencyPhase(phase.name, phase.totalRequests, phase.concurrency);
    results.push(res);
  }

  console.log('\n═════════════════════════════════════════════════════════════════════════');
  console.log('📈 LOAD TEST FINAL REPORT & SLA VERIFICATION SUMMARY');
  console.log('═════════════════════════════════════════════════════════════════════════');

  let allPassed = true;
  let grandTotal = 0;
  let grandSuccess = 0;

  for (const r of results) {
    grandTotal += r.totalRequests;
    grandSuccess += r.successful;
    const statusIcon = r.passed ? '🟢 PASS' : '🔴 FAIL';
    console.log(` ${statusIcon} [${r.name}] Concurrency: ${r.concurrency} | Completed: ${r.successful}/${r.totalRequests} | P95: ${r.metrics.p95.toFixed(1)}ms | RPS: ${r.rps.toFixed(1)}`);
    if (!r.passed) allPassed = false;
  }

  console.log('─────────────────────────────────────────────────────────────────────────');
  console.log(`🔥 Total Processed Requests: ${grandTotal} | Success Rate: ${((grandSuccess/grandTotal)*100).toFixed(2)}%`);
  console.log(`🏆 Load Test Verdict: ${allPassed ? '✅ 100% PASSED (All SLAs Met)' : '❌ FAILED'}`);
  console.log('═════════════════════════════════════════════════════════════════════════\n');

  if (!allPassed) {
    process.exitCode = 1;
  }
  return { allPassed, grandTotal, results };
}

if (require.main === module) {
  runLoadTestSuite();
}

module.exports = { runLoadTestSuite, runConcurrencyPhase };
