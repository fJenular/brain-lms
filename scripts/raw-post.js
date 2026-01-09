const http = require('http');
const url = process.argv[2] || 'http://127.0.0.1:3005/api/auth/login';
const body = JSON.stringify({ email: 'admin@brain.lms', password: process.env.PASS || 'bad' });

const u = new URL(url);
const opts = {
  hostname: u.hostname,
  port: u.port,
  path: u.pathname + u.search,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  },
};

const req = http.request(opts, (res) => {
  console.log('STATUS', res.statusCode);
  console.log('CONTENT-TYPE', res.headers['content-type']);
  let data = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('BODY START');
    console.log(data.slice(0, 2000));
    console.log('BODY END');
  });
});
req.on('error', (e) => { console.error('REQUEST ERROR', e); });
req.write(body);
req.end();
