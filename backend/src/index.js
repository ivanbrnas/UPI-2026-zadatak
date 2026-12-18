import 'dotenv/config';
import os from 'node:os';
import { createApp } from './app.js';

if (!process.env.JWT_SECRET) {
  console.error('Nedostaje JWT_SECRET u .env datoteci (kopiraj .env.example u .env).');
  process.exit(1);
}

const port = process.env.PORT || 4000;
// 0.0.0.0 = slusa na svim mreznim sucelima, pa je dostupno i mobitelu u istoj Wi-Fi mrezi
createApp().listen(port, '0.0.0.0', () => {
  console.log(`API radi na http://localhost:${port}`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) console.log(`U istoj Wi-Fi mrezi: http://${a.address}:${port}`);
    }
  }
});
