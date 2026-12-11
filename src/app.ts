import express from 'express';
import tripRoutes from './routes/trip.route.js';

import ticketRoutes from './routes/ticket.route.js';
import luggageRoutes from './routes/luggage.route.js';
import { apiError, positiveId } from './routes/apiError.js';

const app = express();

app.use('/api', (req, res, next) => {
    const origin = req.get('Origin');
    res.vary('Origin');
    if (origin === 'http://localhost:5500' || origin === 'http://127.0.0.1:5500') {
        res.set('Access-Control-Allow-Origin', origin);
        res.set('Access-Control-Allow-Methods', 'POST, PATCH');
        res.set('Access-Control-Allow-Headers', 'Content-Type');
        if (req.method === 'OPTIONS') {
            res.sendStatus(204);
            return;
        }
    }
    next();
});

app.use(express.json());
for (const router of [tripRoutes, ticketRoutes, luggageRoutes]) {
    router.param('id', (req, res, next, id) => {
        if (!/^\d+$/.test(id) || !positiveId(Number(id))) {
            return res.status(400).json({ message: 'Provide a positive integer ID' });
        }
        next();
    });
    app.use('/api', router);
}
app.use(apiError);

export default app;
