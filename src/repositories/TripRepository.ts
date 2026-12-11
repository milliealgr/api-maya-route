import { AppDataSource } from "../config/data-source.js";
import { RouteStop } from "../entities/RouteStop.js";
import { Trip } from "../entities/Trip.js";
import { TripStop } from "../entities/TripStop.js";

export class TripRepository {
    async schedule(data: Pick<Trip, "idRoute" | "departureTime" | "service">): Promise<Trip | null> {
        return AppDataSource.transaction(async (manager) => {
            const routeStops = await manager.find(RouteStop, {
                where: { idRoute: data.idRoute },
                order: { stopNumber: "ASC" }
            });
            const lastStop = routeStops.at(-1);
            if (!lastStop || routeStops.length < 2) {
                return null;
            }

            const timeAt = (minutes: number) => new Date(data.departureTime.getTime() + minutes * 60000);
            const trip = manager.create(Trip, {
                ...data,
                arrivalTime: timeAt(lastStop.arrivalMinutes),
                status: "scheduled"
            });
            await manager.save(trip);

            const stops = routeStops.map((stop) => manager.create(TripStop, {
                idTrip: trip.id,
                idRouteStop: stop.id,
                scheduledArrival: timeAt(stop.arrivalMinutes),
                scheduledDeparture: timeAt(stop.departureMinutes),
                actualArrival: null,
                actualDeparture: null
            }));
            trip.stops = await manager.save(stops);
            return trip;
        });
    }
}

export const tripRepository = new TripRepository();
