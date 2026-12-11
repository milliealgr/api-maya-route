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
