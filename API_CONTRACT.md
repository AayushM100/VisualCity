# Visualcity — REST API Contract

Base URL (dev): `http://localhost:4000/api`  
Content-Type: `application/json`

## 1. Health Check
- **`GET /api/health`**
  - **200 OK:** `{ "ok": true, "db": "connected" }`

## 2. Topics
- **`GET /api/topics`**
  - **200 OK:** Array of all 11 topics with saved dry-run counts and most recent revision timestamp:
    ```json
    [
      {
        "slug": "stack-queues",
        "name": "Stack / Queues",
        "sortOrder": 11,
        "isCurrentFocus": true,
        "savedCount": 3,
        "lastRevisedAt": "2026-12-20T10:00:00.000Z"
      }
    ]
    ```

## 3. Generate Trace (Transient — Does Not Save)
- **`POST /api/trace`**
  - **Request Body:**
    ```json
    {
      "language": "python",
      "topicSlug": "stack-queues",
      "code": "def isValid(s):\n    ...",
      "input": { "s": "({[]})" }
    }
    ```
  - **200 OK:** `{ "bundle": TraceBundle }`
  - **400 Bad Request:** Validation error (`{ "error": "Unsupported language" }`)
  - **422 Unprocessable Entity:** User code syntax/runtime error (`{ "error": "SyntaxError on line 3: ..." }`)
  - **408 Request Timeout:** Tracer exceeded `3000ms` safety limit.

## 4. Saved Dry Runs (Revision Library)
- **`POST /api/dry-runs`**
  - Saves a finalized dry run (`title`, `topicSlug`, `difficulty`, `language`, `engine`, `sourceCode`, `inputPayload`, `traceBundle`, `keyInsight`, `commonMistakes`, `timeComplexity`, `spaceComplexity`).
  - **201 Created:** `{ "id": 12, "title": "Valid Parentheses" }`

- **`GET /api/dry-runs`**
  - Query params: `?topic=stack-queues&language=python&difficulty=Easy&search=paren&sort=recent|needs_revision`
  - **200 OK:** Metadata list (**excludes `traceBundle`**):
    ```json
    [
      {
        "id": 12,
        "title": "Valid Parentheses",
        "topicSlug": "stack-queues",
        "difficulty": "Easy",
        "language": "python",
        "engine": "deterministic",
        "keyInsight": "Match closing brackets against stack top immediately.",
        "timeComplexity": "O(n)",
        "spaceComplexity": "O(n)",
        "lastRevisedAt": null,
        "updatedAt": "2026-12-22T18:00:00.000Z"
      }
    ]
    ```

- **`GET /api/dry-runs/:id`**
  - **200 OK:** Full record including `sourceCode`, `inputPayload`, `traceBundle`, and `stepNotes[]`.
  - **404 Not Found:** `{ "error": "Dry run not found" }`

- **`PATCH /api/dry-runs/:id`**
  - Updates `title`, `keyInsight`, `commonMistakes`, `timeComplexity`, `spaceComplexity`, or `difficulty`.

- **`PATCH /api/dry-runs/:id/revise`**
  - Sets `last_revised_at = CURRENT_TIMESTAMP`.
  - **200 OK:** `{ "id": 12, "lastRevisedAt": "..." }`

- **`PUT /api/dry-runs/:id/notes`**
  - Body: `{ "stepIndex": 4, "note": "Stack becomes empty right here." }`
  - Upserts note for `(dry_run_id, step_index)`.

- **`DELETE /api/dry-runs/:id`**
  - **200 OK:** `{ "deleted": true }`