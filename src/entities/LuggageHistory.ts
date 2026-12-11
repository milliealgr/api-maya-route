import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Luggage } from "./Luggage.js";

@Entity("luggage_history")
export class LuggageHistory {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idLuggage!: number;

    @Column({ type: "varchar", length: 20 })
    previousStatus!: string;

    @Column({ type: "varchar", length: 20 })
    newStatus!: string;

    @Column({ type: "datetime" })
    changedAt!: Date;

    @ManyToOne(() => Luggage, (row) => row.history, { nullable: false })
    @JoinColumn({ name: "idLuggage" })
    luggage!: Relation<Luggage>;
}
