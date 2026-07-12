We DON'T need to hand-write types for database entities, Prisma creates these automatically.

Just import them like:
```
import type { User } from ".../app/generated/prisma/models.js";
```

This folder is still useful for types that AREN'T  a 1:1 mirror of a DB row e.g.:

- API request/response DTOs that add, omit, or nest fields differently than the DB row (e.g. a "create event" request body without `id`/`createdAt`, or a response that nests a related `User`)
- Shapes that don't correspond to any table at all (query params, computed/aggregated data, etc.)

Name files as `<type name>.type.ts` to distinguish them from regular typescript files.