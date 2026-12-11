// Ispisuje adrese na kojima mobitel (u istoj Wi-Fi mrezi) moze otvoriti aplikaciju.
import os from 'node:os';

const port = 4000;
const skip = /vethernet|virtualbox|vmware|hyper-v|wsl|docker|loopback|bluetooth|tailscale|zerotier|vpn/i;
const found = [];
for (const [name, list] of Object.entries(os.networkInterfaces())) {
  for (const a of list || []) {
    const fam = typeof a.family === 'string' ? a.family : `IPv${a.family}`;
    if (fam !== 'IPv4' || a.internal || a.address.startsWith('169.254.')) continue;
    found.push({ name, address: a.address, wifi: /wi-?fi|wlan|wireless|be.i.n/i.test(name), virt: skip.test(name) });
  }
}
// Prvo Wi-Fi, zatim ostale prave mreze, virtualne na kraju
found.sort((a, b) => (b.wifi - a.wifi) || (a.virt - b.virt));
const real = found.filter((f) => !f.virt);
const list = real.length ? real : found;
if (!list.length) {
  console.log('            (nije pronadena mrezna adresa - je li laptop spojen na Wi-Fi?)');
} else {
  for (const f of list) console.log(`            http://${f.address}:${port}   (${f.name})`);
}
