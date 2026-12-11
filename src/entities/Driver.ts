import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { DriverAssignment } from "./DriverAssignment.js";

@Entity("driver")
export class Driver {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 255 })
    name!: string;

    @Column({ type: "varchar", length: 20 })
    licenseType!: string;

    @Column({ type: "date" })
    licenseExpiration!: string;

    @OneToMany(() => DriverAssignment, (row) => row.driver)
    assignments!: Relation<DriverAssignment[]>;
}
