import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { PlatformAssignment } from "./PlatformAssignment.js";
import { Terminal } from "./Terminal.js";

@Entity("platform")
export class Platform {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTerminal!: number;

    @Column({ type: "varchar", length: 255 })
    name!: string;

    @Column({ type: "varchar", length: 20 })
    operation!: "boarding" | "arrival" | "stopover";

    @Column({ type: "int" })
    capacity!: number;

    @ManyToOne(() => Terminal, (row) => row.platforms, { nullable: false })
    @JoinColumn({ name: "idTerminal" })
    terminal!: Relation<Terminal>;

    @OneToMany(() => PlatformAssignment, (row) => row.platform)
    assignments!: Relation<PlatformAssignment[]>;
}
