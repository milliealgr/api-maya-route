import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Ticket } from "./Ticket.js";
import { TripStop } from "./TripStop.js";

@Entity("ticket_change")
export class TicketChange {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTicket!: number;

    @Column({ type: "int" })
    idPreviousOriginStop!: number;

    @Column({ type: "int" })
    idPreviousDestinationStop!: number;

    @Column({ type: "int" })
    previousSeat!: number;

    @Column({ type: "datetime" })
    changedAt!: Date;

    @ManyToOne(() => Ticket, (row) => row.changes, { nullable: false })
    @JoinColumn({ name: "idTicket" })
    ticket!: Relation<Ticket>;

    @ManyToOne(() => TripStop, (row) => row.previousOriginChanges, { nullable: false })
    @JoinColumn({ name: "idPreviousOriginStop" })
    previousOriginStop!: Relation<TripStop>;

    @ManyToOne(() => TripStop, (row) => row.previousDestinationChanges, { nullable: false })
    @JoinColumn({ name: "idPreviousDestinationStop" })
    previousDestinationStop!: Relation<TripStop>;
}
