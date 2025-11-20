import logger from "@/utils/logger";
import { SqlDatabase } from "@langchain/classic/sql_db";
import { RegisterTool } from "@/utils/register-tool";
import z from "zod";

const runSqlSchema = z.object({ query: z.string() });

export class SqlService {
    @RegisterTool({
        description: "Execute a SQL query and return the result. Use this tool for all queries",
        schema: runSqlSchema,
    })
    async runSql({ query }: { query: string }) {
        const database = await SqlDatabase.fromOptionsParams({
            appDataSourceOptions: {
                type: "postgres",
                host: process.env.DB_HOST,
                port: parseInt(process.env.DB_PORT!),
                database: process.env.DB_NAME,
                username: process.env.DB_USER,
                password: process.env.DB_PASS,
                ssl: false,
            },
        });

        const result = await database.run(query);
        logger.info(`Response ${JSON.stringify(result, null, 2).substring(0, 50)}`);
        return JSON.stringify(result, null, 2);
    }
}
