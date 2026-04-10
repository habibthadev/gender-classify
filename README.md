# Gender Classify

Backend API for name-based gender prediction using [Genderize](https://genderize.io/).

## Endpoint

`GET /api/classify?name=<name>`

## Success response

```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-01T12:00:00.000Z"
  }
}
```

## Processing rules

- Extracts `gender`, `probability`, and `count` from Genderize.
- Renames `count` to `sample_size`.
- Computes `is_confident` as:
  - `probability >= 0.7` **and**
  - `sample_size >= 100`
- Sets `processed_at` dynamically per request using UTC ISO 8601 (`Date#toISOString()`).

## Validation and error behavior

- Missing/empty `name` -> `400`
- Non-string `name` input pattern (`?name=a&name=b`, `?name[]=a`) -> `422`
- No prediction (`gender: null` or `count: 0`) -> `422`
- Upstream/service failures -> `502`
- Unexpected server errors -> `500`

All errors use:

```json
{ "status": "error", "message": "<error message>" }
```

## CORS

`Access-Control-Allow-Origin: *` is enabled globally.

## Run locally

```bash
pnpm install
pnpm dev
```

Default port: `3000`

## Production

```bash
pnpm build
pnpm start
```

