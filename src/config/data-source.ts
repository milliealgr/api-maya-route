import "reflect-metadata";
import { DataSource } from "typeorm";

export const AppDataSource = new DataSource({
    type: "mysql",
    host: "127.0.0.1",
    port: 3316,
    username: "root",
    password: "secret",
    database: "mayaroute_db",
    synchronize: false,
    entities: [],
});
