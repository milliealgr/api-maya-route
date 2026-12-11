import { AppDataSource } from "../config/data-source.js";
import { Luggage } from "../entities/Luggage.js";
import { Ticket } from "../entities/Ticket.js";
import { ApiError } from "../routes/apiError.js";

export class LuggageRepository {
    async checkIn(idTicket: number, description: string, weight: string) {
        return AppDataSource.transaction(async (manager) => {
            const ticket = await manager.findOne(Ticket, { where: { id: idTicket }, lock: { mode: "pessimistic_write" } });
            if (!ticket) throw new ApiError(404, "Ticket not found");
            if (ticket.status === "canceled") throw new ApiError(409, "Ticket is canceled");
            return manager.save(Luggage, { idTicket, description, weight, status: "checkedIn" });
        });
    }

    async updateStatus(id: number, status: Luggage["status"], presentedId?: number, deliveredAt?: Date) {
        return AppDataSource.transaction(async (manager) => {
            const luggage = await manager.findOne(Luggage, { where: { id }, lock: { mode: "pessimistic_write" } });
            if (!luggage) throw new ApiError(404, "Luggage not found");
            luggage.status = status;
            if (status === "delivered") {
                luggage.presentedId = presentedId ?? null;
                luggage.deliveredAt = deliveredAt ?? null;
            }
            return manager.save(luggage);
        });
    }
}

export const luggageRepository = new LuggageRepository();
