// Delar den byggda appen med andra enheter på samma nätverk (LOCAL, samma data som npm run dev).
// Kör npm run build först. Utvecklingsservern delas inte, eftersom den kan lämna ut källfiler.
import os from 'node:os';

const isVirtual = /vmware|vethernet|virtualbox|wsl|docker/i;
const address =
  process.env.LAN_HOST ??
  Object.entries(os.networkInterfaces())
    .filter(([name]) => !isVirtual.test(name))
    .flatMap(([, list]) => list ?? [])
    .find((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))?.address;
if (!address) throw new Error('Hittade ingen nätverksadress. Ange den med LAN_HOST.');
process.env.HOST = address;
process.env.PORT = process.env.LAN_PORT ?? '5280';
await import('../server/dist/index.js');
console.log(`Adress för andra enheter: http://${address}:${process.env.PORT}`);
