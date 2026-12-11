import { positiveId } from "../routes/apiError.js";
import { Request, Response } from "express";
import { tripRepository } from "../repositories/TripRepository.js";

export const scheduleTrip = async (req: Request, res: Response) => {
    const { idRoute, departureTime, service } = req.body ?? {};

    if (!Number.isInteger(idRoute) || idRoute < 1) {
        return res.status(400).json({ message: "Provide a valid route ID" });
    }
    if (typeof departureTime !== "string" || Number.isNaN(Date.parse(departureTime))) {
        return res.status(400).json({ message: "Provide a valid departure time" });
    }
    if (!["economy", "firstClass", "executive"].includes(service)) {
        return res.status(400).json({ message: "Choose economy, firstClass or executive service" });
    }

    const trip = await tripRepository.schedule({ idRoute, departureTime: new Date(departureTime), service });
    if (!trip) {
        return res.status(404).json({ message: "No route with at least two stops found for this ID" });
    }

    return res.status(201).json({ message: "Trip scheduled", status: 201, data: trip });
};

export const cancelTrip = async (req: Request, res: Response) => {
    const data = await tripRepository.cancel(Number(req.params.id));
    return res.json({ message: "Trip canceled", status: 200, data });
};

export const assignDriver = async (req: Request, res: Response) => {
    const { idDriver, role } = req.body ?? {};
    if (!positiveId(idDriver) || !["primary", "relief"].includes(role)) {
        return res.status(400).json({ message: "Provide a driver ID and a primary or relief role" });
    }
    const data = await tripRepository.assignDriver(Number(req.params.id), idDriver, role);
    return res.status(201).json({ message: "Driver assigned", status: 201, data });
};

export const assignPlatform = async (req: Request, res: Response) => {
    const { idPlatform, idTripStop, scheduledStart, scheduledEnd } = req.body ?? {};
    if (!positiveId(idPlatform) || !positiveId(idTripStop)) {
        return res.status(400).json({ message: "Provide a platform ID and a trip stop ID" });
    }
    if (typeof scheduledStart !== "string" || typeof scheduledEnd !== "string" ||
        !(Date.parse(scheduledEnd) > Date.parse(scheduledStart))) {
        return res.status(400).json({ message: "Provide a valid reservation start and end time" });
    }
    const data = await tripRepository.assignPlatform(Number(req.params.id), {
        idPlatform, idTripStop, scheduledStart: new Date(scheduledStart), scheduledEnd: new Date(scheduledEnd)
    });
    return res.status(201).json({ message: "Platform assigned", status: 201, data });
};
