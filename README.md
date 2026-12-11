# Stock Manager

A simple stock manager made of three Docker services: a PostgreSQL database, an Express backend, and a static HTML frontend served by nginx.

Products are identified by their barcode.

## Prerequisites

- Docker and Docker Compose
- A `.env` file in the project root. Copy `.env.example` and adjust the values if needed.

The variables used by the stack are:

```dotenv
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=stockmanager
POSTGRES_HOST_PORT=5432
POSTGRES_CONTAINER_PORT=5432

DATABASE_URL=postgres://postgres:postgres@postgres:5432/stockmanager

BACKEND_CONTAINER_PORT=3001
BACKEND_HOST_PORT=3001
API_URL=http://localhost:3001

FRONTEND_CONTAINER_PORT=3000
FRONTEND_HOST_PORT=3000
```

## Development

### Setup

Build and start the stack from `compose.yaml`:

```bash
docker compose up --build
```

The backend creates the `products` table and inserts sample products on startup, so no extra step is needed.

### Usage

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

Stop the stack with `Ctrl+C`, or run `docker compose down` to remove the containers. Add `-v` to also delete the database volume.

### Applying code changes

- **Backend:** changes to the backend code take effect without restarting the container. Restart it only if you change environment variables.
- **Backend dependencies:** to add or update a package in `package.json`, run:

  ```bash
  docker compose run --rm --no-deps backend npm install <package>
  ```

- **Frontend:** changes to the frontend files require rebuilding the frontend:

  ```bash
  docker compose up --build frontend
  ```

## Production

Production runs the images published in a GitHub Release. Nothing is built locally.

1. From the release page of the version you want (for example `v0.1.0`), download `compose.release.yaml`.
2. Create a `.env` file next to it, with the variables listed in Prerequisites.
3. Start the stack:

   ```bash
   docker compose -f compose.release.yaml up -d
   ```

4. Check that it works:

   ```bash
   curl http://localhost:3001/health
   curl http://localhost:3001/health/db
   ```

5. Open http://localhost:3000.

The images are pinned by digest, so the same release always runs the same code. The `image:` lines in `compose.release.yaml` match the `digests.txt` file attached to the release.

To go back to a previous version, stop the stack and start the previous release's `compose.release.yaml`. See [RELEASING.md](RELEASING.md) for the rules about database changes.

## API reference

The backend listens on port `3001`. All request and response bodies are JSON.

### Health

| Method | Path | Description | Responses |
| --- | --- | --- | --- |
| GET | `/health` | Checks that the backend is running | `200` |
| GET | `/health/db` | Checks the database connection | `200`, `500` if the database is unreachable |

### Products

| Method | Path | Description | Responses |
| --- | --- | --- | --- |
| GET | `/items` | Lists all products with their barcode, name and quantity | `200` |
| POST | `/items` | Creates a product. Body: `{ "barcode", "name", "quantity"? }` | `201`, `400` if a field is missing, `409` if the barcode exists |
| POST | `/items/adjust` | Changes the quantity of a product. Body: `{ "item": "<barcode>", "amount": <integer> }`. A negative amount removes stock | `200`, `404` if the barcode is unknown, `409` if there is not enough stock |
| POST | `/items/:barcode/add` | Increases a product's quantity by 1 | see `/items/adjust` |
| POST | `/items/:barcode/subtract` | Decreases a product's quantity by 1, never below 0 | see `/items/adjust` |

### Database maintenance (development only)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/bd-init` | Creates the `products` table if it is missing and inserts the sample products |
| POST | `/bd-reset` | **Drops the `products` table and deletes all data.** Do not call it against a database with real data |

### Examples

Replace the barcodes with ones that exist in your database.

```bash
# List products
curl http://localhost:3001/items

# Create a product
curl -X POST http://localhost:3001/items \
  -H "Content-Type: application/json" \
  -d '{"barcode":"9999999999999","name":"Pears","quantity":4}'

# Set the quantity of a product by a given amount
curl -X POST http://localhost:3001/items/adjust \
  -H "Content-Type: application/json" \
  -d '{"item":"1000000000001","amount":3}'

# Increase or decrease a product by 1
curl -X POST http://localhost:3001/items/1000000000001/add
curl -X POST http://localhost:3001/items/1000000000001/subtract

# Reset the database (development only)
curl -X POST http://localhost:3001/bd-reset
```

## Postman

A ready-made Postman collection with all the endpoints is in `postman/Stock-Manager-API.postman_collection.json`.

To import it, open Postman, click **Import**, and select that file. Then set these collection variables:

- `port`: `3001`
- `host`: `localhost`
- `baseUrl`: `http://{{host}}:{{port}}`