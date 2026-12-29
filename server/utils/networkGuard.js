const dns = require('dns').promises;
const http = require('http');
const net = require('net');
const ipaddr = require('ipaddr.js');
const { AuditError } = require('./auditError');

// Set ALLOW_PRIVATE_URLS=true only on your own computer, to audit a site running on localhost
const allowPrivate = () => process.env.ALLOW_PRIVATE_URLS === 'true';

/** True for addresses on the public internet; false for private, loopback, link-local and reserved ones. */
function isPublicAddress(address) {
  return ipaddr.isValid(address) && ipaddr.process(address).range() === 'unicast';
}

/**
 * Resolves a hostname and refuses it if any of its addresses is not public.
 * @returns {Promise<string>} the IP address to connect to
 */
async function resolvePublicAddress(hostname) {
  const host = hostname.replace(/^\[|\]$/g, '');
  const addresses = net.isIP(host)
    ? [{ address: host, family: net.isIP(host) }]
    : await dns.lookup(host, { all: true });

  if (!allowPrivate() && !addresses.every(({ address }) => isPublicAddress(address))) {
    throw new AuditError('That address is on a private network, so it can’t be audited.', 400);
  }
  return (addresses.find(({ family }) => family === 4) || addresses[0]).address;
}

/** Checks the address the visitor typed, with a clear message when it can't be used. */
async function assertPublicUrl(url) {
  try {
    await resolvePublicAddress(new URL(url).hostname);
  } catch (error) {
    if (error instanceof AuditError) throw error;
    throw new AuditError('That website couldn’t be found. Check the address and try again.');
  }
}

/**
 * Starts a local proxy for one browser. Every request the browser makes goes through it, including
 * redirects, iframes and scripts, so a public page can't lead the browser to a private address.
 * It connects to the exact IP it checked, which also defeats DNS answers that change between calls.
 */
async function startGuardedProxy() {
  const lookups = new Map();
  const sockets = new Set();
  let bytesReceived = 0;

  const resolve = (hostname) => {
    if (!lookups.has(hostname)) lookups.set(hostname, resolvePublicAddress(hostname));
    return lookups.get(hostname);
  };
  const count = (chunk) => { bytesReceived += chunk.length; };
  const track = (socket) => {
    sockets.add(socket);
    socket.on('error', () => socket.destroy());
    socket.on('close', () => sockets.delete(socket));
  };

  // Plain http requests
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url);
      const address = await resolve(url.hostname);
      const { 'proxy-connection': _ignored, ...headers } = req.headers;
      const upstream = http.request(
        { host: address, port: url.port || 80, method: req.method, path: url.pathname + url.search, headers, setHost: false },
        (response) => {
          try {
            res.writeHead(response.statusCode, response.headers);
          } catch {
            res.destroy();
            return;
          }
          response.on('data', count);
          response.on('error', () => res.destroy());
          response.pipe(res);
        }
      );
      upstream.on('error', () => res.destroy());
      res.on('close', () => upstream.destroy());
      req.pipe(upstream);
    } catch {
      res.destroy();
    }
  });

  // https and websockets
  server.on('connect', async (req, client, head) => {
    try {
      const url = new URL(`http://${req.url}`);
      const upstream = net.connect(Number(url.port) || 80, await resolve(url.hostname));
      track(upstream);
      upstream.on('data', count);
      upstream.on('close', () => client.destroy());
      client.on('close', () => upstream.destroy());
      upstream.on('connect', () => {
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        upstream.write(head);
        upstream.pipe(client);
        client.pipe(upstream);
      });
    } catch {
      client.destroy();
    }
  });

  server.on('connection', track);
  await new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', done);
  });

  return {
    url: `http://127.0.0.1:${server.address().port}`,
    getBytesReceived: () => bytesReceived,
    close() {
      server.close();
      sockets.forEach((socket) => socket.destroy());
    }
  };
}

module.exports = { assertPublicUrl, isPublicAddress, resolvePublicAddress, startGuardedProxy };
