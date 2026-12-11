import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { BusAssignment } from "./BusAssignment.js";

@Entity("bus")
export class Bus {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    seatCount!: number;

    @Column({ type: "varchar", length: 20 })
    seatLayout!: string;

    @Column({ type: "varchar", length: 20 })
    requiredLicenseType!: string;

    @Column({ type: "varchar", length: 20 })
    status!: "available" | "maintenance";

    @OneToMany(() => BusAssignment, (row) => row.bus)
    assignments!: Relation<BusAssignment[]>;
}
