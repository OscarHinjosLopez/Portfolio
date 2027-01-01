import { startStaticServer } from './static-server.mjs';

const port = 4173;
const server = await startStaticServer(port);
console.log('Portfolio · http://127.0.0.1:' + port);
process.on('SIGINT', () => server.close());
