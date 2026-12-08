// Pixel License: Node.js client (Discord bots, game servers, tools). Node 18+ (built-in fetch).
//   const { requireLicense } = require('./pixel-license');
//   await requireLicense('http://YOUR_SERVER_IP:3000/check', 'my-bot');

async function check(url, product) {
    try {
        const res = await fetch(`${url}?product=${encodeURIComponent(product)}`, { signal: AbortSignal.timeout(10000) });
        return (await res.text()).trim();
    } catch {
        return 'ERROR';
    }
}

async function requireLicense(url, product, attempts = 5) {
    for (let attempt = 1; attempt <= attempts; attempt++) {
        const status = await check(url, product);
        if (status === 'VALID')
            return;
        if (status === 'INVALID') {
            console.error(`[License] no license for ${product}`);
            process.exit(1);
        }
        await new Promise(r => setTimeout(r, 5000 * attempt));
    }
    console.error('[License] license server unreachable');
    process.exit(1);
}

module.exports = { check, requireLicense };
