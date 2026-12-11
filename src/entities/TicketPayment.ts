import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Ticket } from "./Ticket.js";

@Entity("ticket_payment")
export class TicketPayment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTicket!: number;

    @Column({ type: "varchar", length: 20 })
    type!: "payment" | "refund";

    @Column({ type: "decimal", precision: 10, scale: 2 })
    amount!: string;

    @Column({ type: "datetime" })
    recordedAt!: Date;

    @ManyToOne(() => Ticket, (row) => row.payments, { nullable: false })
    @JoinColumn({ name: "idTicket" })
    ticket!: Relation<Ticket>;
}
