# Current approach (what you sketched)

Summary

- UI builds a list of simple conditions (field, operator, value) and sends them to the server as JSON. The server transforms this list into a parameterized WHERE clause and executes the query.

Where it exists in this repo (demo)

- Client builder: `apps/client/src/lib/condition-builder.ts`
- Example UI mock: `apps/client/src/data/condition-builder-mock.ts`
- Server converter: `apps/server/src/utils/condition-to-sql.ts`

Example payload (what UI sends):

```json
{
  "conditions": [
    {
      "field": "date",
      "operator": "between",
      "value": ["2024-01-01", "2024-12-31"]
    },
    { "field": "source", "operator": "equals", "value": "s3" }
  ]
}
```

Server behavior (demo):

- Convert each condition into a parameterized SQL fragment (e.g. `date BETWEEN $1 AND $2 AND source = $3`).
- Return or execute the assembled SQL with params.

Pros

- Simple to implement and understand.
- Good for straightforward filters (WHERE clauses).
- Easy to expose a simple UI builder that appends conditions.

Cons / Limitations

- Poor expressiveness for complex SQL: aggregates, GROUP BY, HAVING, JOINs, subqueries, window functions (RANK, PARTITION, OVER), CASE, nested logical groups with precedence, etc.
- Field names are treated as raw identifiers — must whitelist/translate to prevent SQL injection or invalid columns.
- Difficult to represent typed expressions (dates vs numbers vs enums) consistently; risk of runtime type errors.
- Hard to optimize or reuse compiled queries; logic lives mostly in free-form code.

Security notes

- Always parameterize values (this demo does). Do not interpolate UI values into SQL identifiers. Use a server-side whitelist mapping from UI `field` keys to safe column names.

When is this approach OK?

- Small internal tools with simple filtering needs and trusted users.
- Rapid prototyping, then migrate to a richer approach if complexity grows.
