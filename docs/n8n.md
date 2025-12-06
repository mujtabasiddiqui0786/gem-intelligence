# n8n Integration Examples

## Tender Ingestion
- HTTP Node: `POST https://your-backend/api/v1/admin/tenders/ingest`
- Headers: `x-service-token: <SERVICE_TOKEN>`
- Body (JSON):
```json
[
  {
    "source": "GeM",
    "externalId": "GEM-123",
    "title": "IT Hardware",
    "description": "Supply of laptops",
    "categoryCode": "4321",
    "estimatedValue": 2500000,
    "location": "Delhi",
    "publishDate": "2024-01-01T00:00:00.000Z"
  }
]
```

## Daily Digest (stub)
- HTTP Node: `GET https://your-backend/api/v1/admin/internal/digest/{{orgId}}`
- Headers: `x-service-token: <SERVICE_TOKEN>`
- Use n8n email node to send digest payload to stakeholders.

## Upload Parser Trigger
- HTTP Node (poll): `GET https://your-backend/api/v1/uploads?status=UPLOADED` *(stub list may be empty in sample app)*
- HTTP Node (post results): `POST https://your-backend/api/v1/admin/internal/uploads/{{uploadId}}/parsed`
- Headers: `x-service-token: <SERVICE_TOKEN>`
- Body: `{ "message": "parsed", "items": [...] }` (the backend marks upload as PROCESSED)

## Notification Dispatch
- Create Notification rows with `status=PENDING` and enqueue a `NOTIFICATION_DISPATCH` job to deliver via EMAIL/WHATSAPP/IN_APP.

## AI Analysis / Scoring
- Enqueue jobs:
  - Queue `TENDER_AI_ANALYSIS` payload: `{ "tenderId": "<id>" }`
  - Queue `ORG_TENDER_SCORING` payload: `{ "orgId": "<orgId>", "tenderId": "<id>" }`

