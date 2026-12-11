import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { LuggageHistory } from "./LuggageHistory.js";
import { Ticket } from "./Ticket.js";

@Entity("luggage")
export class Luggage {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTicket!: number;

    @Column({ type: "varchar", length: 255 })
    description!: string;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    weight!: string;

    @Column({ type: "varchar", length: 20 })
    status!: "checkedIn" | "inTransit" | "unloaded" | "delivered" | "returnPending";

    @Column({ type: "int", nullable: true })
    presentedId!: number | null;

    @Column({ type: "datetime", nullable: true })
    deliveredAt!: Date | null;

    @ManyToOne(() => Ticket, (row) => row.luggage, { nullable: false })
    @JoinColumn({ name: "idTicket" })
    ticket!: Relation<Ticket>;

    @OneToMany(() => LuggageHistory, (row) => row.luggage)
    history!: Relation<LuggageHistory[]>;
}
