import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';
import tls from 'node:tls';

const providersPath = path.resolve('research/inputs/providers.json');
const rawProviders = JSON.parse(fs.readFileSync(providersPath, 'utf-8'));

function inspectUrl(rawUrl) {
  const flags = [];
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, flags: ['INVALID_URL'], hostname: null, protocol: null, port: null, code: null };
  }

  if (parsed.protocol !== 'https:') flags.push('NON_HTTPS');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname)) flags.push('BARE_IP');
  if (parsed.port && parsed.port !== '443' && parsed.port !== '80') flags.push(`UNUSUAL_PORT_${parsed.port}`);

  // Extract invite/aff code from query or hash
  let code = parsed.searchParams.get('code') || parsed.searchParams.get('aff') || parsed.searchParams.get('invite_code') || parsed.searchParams.get('ref');
  if (!code && parsed.hash.includes('?')) {
    const hashQuery = parsed.hash.split('?')[1];
    const hp = new URLSearchParams(hashQuery);
    code = hp.get('code') || hp.get('aff') || hp.get('invite_code') || hp.get('ref');
  }

  return {
    valid: true,
    flags,
    hostname: parsed.hostname,
    protocol: parsed.protocol,
    port: parsed.port || (parsed.protocol === 'https:' ? '443' : '80'),
    code
  };
}

function checkProbe(targetUrl, timeoutMs = 4500) {
  return new Promise((resolve) => {
    const parsed = new URL(targetUrl);
    const mod = parsed.protocol === 'https:' ? https : http;
    const req = mod.request(
      targetUrl,
      { method: 'HEAD', timeout: timeoutMs, rejectUnauthorized: false },
      (res) => {
        let certInfo = null;
        if (parsed.protocol === 'https:' && res.socket && typeof res.socket.getPeerCertificate === 'function') {
          const cert = res.socket.getPeerCertificate();
          if (cert && cert.subject) {
            certInfo = {
              authorized: res.socket.authorized,
              authorizationError: res.socket.authorizationError || null,
              subjectCN: cert.subject.CN || null,
              issuerO: cert.issuer?.O || null,
              validTo: cert.valid_to || null
            };
          }
        }
        resolve({
          reachable: true,
          statusCode: res.statusCode,
          location: res.headers.location || null,
          cert: certInfo
        });
        res.resume();
      }
    );
    req.on('timeout', () => {
      req.destroy();
      resolve({ reachable: false, error: 'TIMEOUT' });
    });
    req.on('error', (err) => {
      resolve({ reachable: false, error: err.code || err.message });
    });
    req.end();
  });
}

async function main() {
  const hostMap = new Map();
  const records = [];

  for (const item of rawProviders) {
    const trimmedName = (item.name || '').trim();
    const urlInfo = inspectUrl(item.registrationUrl);
    const flags = [...urlInfo.flags];
    if (!trimmedName) flags.push('EMPTY_NAME_EXCLUDED');

    if (urlInfo.hostname) {
      const list = hostMap.get(urlInfo.hostname) || [];
      list.push({ displayOrder: item.displayOrder, name: trimmedName || '(empty)' });
      hostMap.set(urlInfo.hostname, list);
    }

    records.push({
      displayOrder: item.displayOrder,
      name: item.name,
      trimmedName,
      excluded: !trimmedName,
      registrationUrl: item.registrationUrl,
      hostname: urlInfo.hostname,
      protocol: urlInfo.protocol,
      port: urlInfo.port,
      inviteCode: urlInfo.code,
      staticFlags: flags,
      liveProbe: null
    });
  }

  // Flag duplicate hostnames
  for (const [host, owners] of hostMap.entries()) {
    if (owners.length > 1) {
      for (const rec of records) {
        if (rec.hostname === host) {
          rec.staticFlags.push(`DUPLICATE_HOST(${owners.map((o) => o.name).join(',')})`);
        }
      }
    }
  }

  // Probe ALL non-excluded providers (when --live-all passed) or top 10 + flagged
  const runAll = process.argv.includes('--live-all')
  const runLive = runAll || process.argv.includes('--live')
  if (runLive) {
    const targets = records.filter((r) => !r.excluded && (runAll || r.displayOrder <= 10 || r.staticFlags.length > 0))
    const batchSize = 10
    for (let i = 0; i < targets.length; i += batchSize) {
      await Promise.all(
        targets.slice(i, i + batchSize).map(async (rec) => {
          rec.liveProbe = await checkProbe(rec.registrationUrl)
        })
      )
    }
  }

  const outPath = path.resolve('research/audits/provider-verification-log.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        liveProbeExecuted: runLive,
        totalRawRecords: records.length,
        excludedCount: records.filter((r) => r.excluded).length,
        flaggedCount: records.filter((r) => r.staticFlags.length > 0).length,
        records
      },
      null,
      2
    )
  );
  console.log(`Audit written to ${outPath}. Total=${records.length}, Excluded=${records.filter((r) => r.excluded).length}, Flagged=${records.filter((r) => r.staticFlags.length > 0).length}`);
}

main();
