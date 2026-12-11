import { AppDataSource } from "../config/data-source.js";
import { Ticket } from "../entities/Ticket.js";
import { TicketChange } from "../entities/TicketChange.js";
import { TicketPayment } from "../entities/TicketPayment.js";
import { ApiError } from "../routes/apiError.js";
import { getScheduledTrip } from "./TripRepository.js";

type Booking = Pick<Ticket, "idOriginStop" | "idDestinationStop" | "seatNumber">;
type Sale = Booking & Pick<Ticket, "idTrip" | "passenger" | "discount" | "finalPrice">;

export class TicketRepository {
    async sell(data: Sale) {
        return AppDataSource.transaction(async (manager) => {
            await getScheduledTrip(manager, data.idTrip);
            const ticket = await manager.save(Ticket, manager.create(Ticket, { ...data, status: "issued" }));
            await manager.save(TicketPayment, {
                idTicket: ticket.id, type: "payment", amount: ticket.finalPrice, recordedAt: new Date()
            });
            return ticket;
        });
    }

    async change(id: number, changes: Partial<Booking>) {
        return AppDataSource.transaction(async (manager) => {
            const ticket = await manager.findOne(Ticket, { where: { id }, lock: { mode: "pessimistic_write" } });
            if (!ticket) throw new ApiError(404, "Ticket not found");
            if (ticket.status === "canceled") throw new ApiError(409, "Ticket is canceled");
            if (Object.entries(changes).every(([key, value]) => ticket[key as keyof Booking] === value)) {
                return ticket;
            }
            await manager.save(TicketChange, {
                idTicket: id, previousSeat: ticket.seatNumber, idPreviousOriginStop: ticket.idOriginStop,
                idPreviousDestinationStop: ticket.idDestinationStop, changedAt: new Date()
            });
            Object.assign(ticket, changes);
            return manager.save(ticket);
        });
    }
}

export const ticketRepository = new TicketRepository();
