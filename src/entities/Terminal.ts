import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Platform } from "./Platform.js";
import { RouteStop } from "./RouteStop.js";

@Entity("terminal")
export class Terminal {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 255, unique: true })
    name!: string;

    @OneToMany(() => RouteStop, (row) => row.terminal)
    routeStops!: Relation<RouteStop[]>;

    @OneToMany(() => Platform, (row) => row.terminal)
    platforms!: Relation<Platform[]>;
}
