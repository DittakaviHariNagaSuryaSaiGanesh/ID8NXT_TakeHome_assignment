import express from 'express';
import { createServer } from 'node:http';
import { httpServerHandler } from 'cloudflare:node';
import api from './api.js';

const app = express();
app.use('/api', api);
const server = createServer(app);
server.listen(3001);
export default httpServerHandler({ port: 3001 });
