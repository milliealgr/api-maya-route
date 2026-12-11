import { EntityManager, IsNull } from "typeorm";
import { DriverAssignment } from "../entities/DriverAssignment.js";
import { PlatformAssignment } from "../entities/PlatformAssignment.js";
import { Platform } from "../entities/Platform.js";
import { ApiError } from "../routes/apiError.js";
import { AppDataSource } from "../config/data-source.js";
import { RouteStop } from "../entities/RouteStop.js";
import { Trip } from "../entities/Trip.js";
import { TripStop } from "../entities/TripStop.js";

export async function getTrip(manager: EntityManager, id: number) {
    const trip = await manager.findOne(Trip, { where: { id }, lock: { mode: "pessimistic_write" } });
    if (!trip) throw new ApiError(404, "Trip not found");
    return trip;
}

export async function getScheduledTrip(manager: EntityManager, id: number) {
    const trip = await getTrip(manager, id);
    if (trip.status === "canceled") throw new ApiError(409, "Trip is canceled");
    return trip;
}

export class TripRepository {
    async cancel(id: number) {
        return AppDataSource.transaction(async (manager) => {
            const trip = await getTrip(manager, id);
            trip.status = "canceled";
            return manager.save(trip);
        });
    }

    async assignDriver(idTrip: number, idDriver: number, role: DriverAssignment["role"]) {
        return AppDataSource.transaction(async (manager) => {
            await getScheduledTrip(manager, idTrip);
            const existing = await manager.findOneBy(DriverAssignment, { idTrip, role, releasedAt: IsNull() });
            if (existing) throw new ApiError(409, "This driver role is already assigned");
            return manager.save(DriverAssignment, { idTrip, idDriver, role, assignedAt: new Date() });
        });
    }

    async assignPlatform(idTrip: number, data: Pick<PlatformAssignment, "idPlatform" | "idTripStop" | "scheduledStart" | "scheduledEnd">) {
        return AppDataSource.transaction(async (manager) => {
            await getScheduledTrip(manager, idTrip);
            const stop = await manager.findOne(TripStop, {
                where: { id: data.idTripStop, idTrip }, relations: { routeStop: true }
            });
            if (!stop) throw new ApiError(404, "Stop not found on this trip");
            const platform = await manager.findOneBy(Platform, { id: data.idPlatform });
            if (!platform) throw new ApiError(404, "Platform not found");
            if (platform.idTerminal !== stop.routeStop.idTerminal) {
                throw new ApiError(400, "Platform and stop must belong to the same terminal");
            }
            return manager.save(PlatformAssignment, { ...data, status: "scheduled" });
        });
    }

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
