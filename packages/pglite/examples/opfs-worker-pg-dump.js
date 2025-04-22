import { PGlite } from "../dist/index.js";
import { worker } from "../dist/worker/index.js";
import { pgDump } from "./pglite-tools/pg_dump.js";


worker({
  async init() {

    const pg = new PGlite("opfs-ahp://my-test-db2");
    // If you want run any specific setup code for the worker process, you can do it here.
    try {
      console.log("Starting...");
      const start = performance.now();
      console.log("Waiting for ready...");
      await pg.waitReady;

      console.log("Ready! Took", performance.now() - start, "ms");

      console.log("Creating table...");
      await pg.exec(`
        CREATE TABLE IF NOT EXISTS test (
          id SERIAL PRIMARY KEY,
          name TEXT
        );
      `);

      console.log("Inserting data...");
      await pg.exec("INSERT INTO test (name) VALUES ('test');");

      console.log("Selecting data...");
      const res = await pg.exec(`
        SELECT * FROM test;
      `);

      console.log(res);

      // Transaction example:
      console.log("Transaction example...");
      await pg.transaction(async (tx) => {
        await tx.exec("INSERT INTO test (name) VALUES ('test2');");
        await tx.exec("INSERT INTO test (name) VALUES ('test3');");
      });

      console.log("Selecting data...");
      const res2 = await pg.exec(`
        SELECT * FROM test;
      `);

      console.log(res2);

      console.log('Dumping database...')
      const dump = await pgDump({ pg })
      console.log(dump)
    } catch (e) {
      console.error(e);
    }

    return pg;
  },
});

console.log("Worker process started");
