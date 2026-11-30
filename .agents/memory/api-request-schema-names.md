---
name: API request schema names
description: Why complex OpenAPI request bodies should use named component references in this workspace.
---

Use named component schemas and references for complex OpenAPI request bodies rather than inline object bodies.

**Why:** The current Orval client/Zod generation emits colliding inferred body type names through the shared generated barrel when a complex request body is inline. TypeScript fails even though the API schema itself validates. A named body component avoids the collision without removing shared exports.

**How to apply:** Define the request object under components/schemas, reference it from requestBody and regenerate. Do not hand-edit generated files to hide the duplicate.
