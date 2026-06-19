# Purakam Backend Postman Guide

## API Route: Get Service Categories

- Method: `GET`
- URL: `https://purakam-backend.onrender.com/api/services`
- Description: Retrieve the list of service categories available in the Purakam backend.

### Request Details

#### Headers

- `Accept: application/json`
- `Content-Type: application/json`

#### Body

- Not required for this `GET` request.

### Postman Setup

1. Open Postman.
2. Create a new request.
3. Set the method to `GET`.
4. Paste the URL: `https://purakam-backend.onrender.com/api/services`.
5. Under the `Headers` tab, add:
   - `Accept`: `application/json`
   - `Content-Type`: `application/json`
6. Leave the `Body` tab empty.
7. Send the request.

### Expected Response

The endpoint returns a JSON array of service categories. Each category object includes:

- `id`: integer
- `name`: string
- `icon_key`: string
- `description`: string
- `base_price`: float

#### Example Response

```json
[
  {
    "id": 1,
    "name": "Electrician",
    "icon_key": "electrician",
    "description": "Home wiring, repairs, and electrical maintenance.",
    "base_price": 300.0
  },
  {
    "id": 2,
    "name": "Plumber",
    "icon_key": "plumber",
    "description": "Pipe repair, drainage, and water system services.",
    "base_price": 250.0
  }
]
```

### Notes

- There is no request body for this route.
- If the backend requires authentication for other routes, add the relevant `Authorization` header when needed.
- For local testing, replace the base URL with your local backend host if applicable.
