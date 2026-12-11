import express from 'express';
import tripRoutes from './routes/trip.route.js';

import ticketRoutes from './routes/ticket.route.js';
import luggageRoutes from './routes/luggage.route.js';
import { apiError, positiveId } from './routes/apiError.js';

const app = express();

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
