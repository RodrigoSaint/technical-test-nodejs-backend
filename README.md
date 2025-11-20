## Decisions
1. I decided to use `drizzle` to have type safe entities as I have more experience than with `typeorm`.  Since `drizzle` already provides migrations I moved the `init_db.sql` to it and its migration runs automatically when running `docker compose`
2. I split the DB config with `drizzle` in another package to allow me to run the migrations without having to carry the whole database (eg. when adding this to a CI/CD pipeline) as well as to be able to reuse it if needed (eg. to have the same config on jobs).
3. I created a small decorator to help registering the tools called `RegisterTool` as I didn't want to have another layer just to redefine the tools. It could be improved, but I decided to keep it simple on this iteration.
4. I am using `zod` to validate the entities both for the endpoints and for tools. The schemas could also be extracted to another package and reused if necessary.

## Caveats

1. When I asked for "How many orders did Alice Wonderland do?" the LLM was able to find the information, however when asking only for `Alice` it didn't as it was using a `name='Alice'` instead of trying a `like`
2. The model seems to have some problems with the table structure. Sometimes it search for `Customers` instead of `Customer` or `customerId` instead of `custumer_id`. It tries a couple of times before it gets it right.
3. I implemented tools to fetch the data related to users through code instead of allowing the LLM to generate the query. However the model `meta-llama/Llama-3.3-70B-Instruct` wasn't smart enough to handle these tools (both by missing arguments or not knowing how to chain). Using a gpt 4+ model worked without any issues.

## Running the project
1. Install the dependencies with `npm install`
2. Set the environment variables on `apps/server/.env` (check the example on `apps/server/.env.example`)
3. Run `docker compose up -d` to setup the database. The migration will run automatically.
4. Run `npm run dev` and the application should start. If there is a .env 
5. The `API_KEY` secret is compared against `X-API-Key` as instructed.
6. To test it you can either send requests via `Postman` using the examples on `examples` folder or use the CLI tool available when running `npm run dev` (use the arrows to change to it and press i to interact)

## Improvements
- Add tests to check the LLM behaves
- Fix some types that were a bit complicated to handle (eg. CompiledStateGraph)
- Document API with swagger
