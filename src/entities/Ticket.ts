import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Luggage } from "./Luggage.js";
import { TicketChange } from "./TicketChange.js";
import { TicketPayment } from "./TicketPayment.js";
import { Trip } from "./Trip.js";
import { TripStop } from "./TripStop.js";

@Entity("ticket")
export class Ticket {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTrip!: number;

    @Column({ type: "int" })
    idOriginStop!: number;

    @Column({ type: "int" })
    idDestinationStop!: number;

    @Column({ type: "varchar", length: 255 })
    passenger!: string;

    @Column({ type: "int" })
    seatNumber!: number;

    @Column({ type: "varchar", length: 20 })
    discount!: "none" | "student" | "inapam" | "minor" | "roundTrip";

    @Column({ type: "decimal", precision: 10, scale: 2 })
    finalPrice!: string;

    @Column({ type: "varchar", length: 20 })
    status!: "issued" | "confirmed" | "canceled";

    @Column({ type: "datetime", nullable: true })
    canceledAt!: Date | null;

    @ManyToOne(() => Trip, (row) => row.tickets, { nullable: false })
    @JoinColumn({ name: "idTrip" })
    trip!: Relation<Trip>;

    @ManyToOne(() => TripStop, (row) => row.boardingTickets, { nullable: false })
    @JoinColumn({ name: "idOriginStop" })
    originStop!: Relation<TripStop>;

    @ManyToOne(() => TripStop, (row) => row.arrivingTickets, { nullable: false })
    @JoinColumn({ name: "idDestinationStop" })
    destinationStop!: Relation<TripStop>;

    @OneToMany(() => TicketPayment, (row) => row.ticket)
    payments!: Relation<TicketPayment[]>;

    @OneToMany(() => TicketChange, (row) => row.ticket)
    changes!: Relation<TicketChange[]>;

    @OneToMany(() => Luggage, (row) => row.ticket)
    luggage!: Relation<Luggage[]>;
}
