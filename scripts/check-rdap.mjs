import fs from 'node:fs';
import path from 'node:path';

const domains = ['jlyvipaff.com', 'gntvipaff.cc', 'dalaoyunaff.com', 'clash-jichang.com', 'clash-jichang.org'];

async function queryRdap(domain) {
  try {
    const res = await fetch(`https://rdap.org/domain/${domain}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) {
      return { domain, status: res.status, ok: false };
    }
    const data = await res.json();
    const events = (data.events || []).reduce((acc, e) => {
      acc[e.eventAction] = e.eventDate;
      return acc;
    }, {});
    return {
      domain,
      ok: true,
      ldhName: data.ldhName || domain,
      status: data.status || [],
      events
    };
  } catch (err) {
    return { domain, ok: false, error: err.message };
  }
}

async function main() {
  const results = await Promise.all(domains.map(queryRdap));
  const out = {
    checkedAt: new Date().toISOString(),
    results
  };
  const outPath = path.resolve('research/audits/rdap-check.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main();
