# Recommended approach — canonical AST + server compilation

Goal

- Let the UI express intent (filters, groupings, aggregations, window functions, case expressions, joins) in a structured, typed form. Send that canonical form to the server and have a trusted compiler produce safe, parameterized SQL.

Key ideas

- Send a typed AST (JSON) rather than ad-hoc key/value conditions. The AST supports node types like `Comparison`, `Logical`, `Function`, `Aggregate`, `Window`, `Case`, `Subquery`, etc.
- On the server: validate the AST against a schema, map UI fields to whitelisted DB columns with types, then compile the AST to parameterized SQL + params.
- Use or build an AST-based SQL generator (examples: `pgsql-ast-parser`, `node-sql-parser`, or a custom recursive compiler). Avoid string concatenation of identifiers/values.

Minimal example AST schema (illustrative)

```json
{
  "type": "Query",
  "select": [
    "customer_id",
    "amount",
    {
      "expr": {
        "type": "Function",
        "name": "rank",
        "args": [],
        "over": {
          "partitionBy": ["customer_id"],
          "orderBy": [{ "field": "amount", "dir": "desc" }]
        }
      },
      "as": "rank"
    }
  ],
  "from": "billing_events",
  "where": {
    "type": "Logical",
    "op": "AND",
    "children": [
      {
        "type": "Comparison",
        "op": "between",
        "field": "date",
        "value": ["2024-01-01", "2024-12-31"]
      },
      { "type": "Comparison", "op": "equals", "field": "source", "value": "s3" }
    ]
  }
}
```

Example: translate a rank-over-partition AST to SQL

- AST (conceptual): rank() OVER (PARTITION BY customer_id ORDER BY amount DESC) filtered by date/source
- Result SQL (parameterized):

```
SELECT customer_id, amount,
  rank() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rank
FROM billing_events
WHERE date BETWEEN $1 AND $2 AND source = $3
```

Why this is better

- Expressiveness: can represent arbitrarily complex SQL constructs (window functions, CASE, subqueries, nested logic).
- Safety: compiler can enforce whitelist of allowed functions, columns, and transform node-by-node into parameterized SQL.
- Testability: AST nodes are easy to unit-test and validate. You can add type checks (date vs number) before compiling.
- Reusability & caching: AST can be canonicalized and cached/compiled once then reused with different params.

Server implementation notes (short sketch)

- 1. Define a JSON Schema/TypeScript types for the AST nodes.
- 2. Validate received AST payload (AJV / zod) and ensure `from` / `select` / `field` values map to whitelisted columns.
- 3. Compile AST recursively:
  - Comparison -> produce `col OP $n` and push param
  - Logical -> combine child SQL with `AND`/`OR` and parentheses
  - Function/Aggregate -> render function name and args; for `OVER` include compiled `PARTITION BY` and `ORDER BY`
  - Subquery -> compile a nested AST and wrap in `(...)`
- 4. Return `sql` and `params` or execute via parameterized DB client.

Libraries & helpers to consider

- `pg` (node-postgres) for executing parameterized queries.
- `pgsql-ast-parser` / `node-sql-parser` to manipulate an AST directly.
- `knex` / `objection` / SQL builders if you prefer a fluent builder on server side (may be less expressive for complex window specs).

Security checklist

- Whitelist and map UI `field` keys to DB columns; never allow arbitrary identifiers.
- Whitelist allowed functions and operators.
- Validate argument types and coerce/format values consistently (dates -> ISO strings; numbers -> numbers).
- Apply RBAC/audit: limit what users can request (e.g., no arbitrary JOINs) and log compiled queries.

Operational notes

- For very complex or heavy queries, consider compiling to a materialized view or scheduled job rather than running ad-hoc.
- Provide a read-only SQL preview endpoint for debugging (returns the compiled SQL and params, same as the demo endpoint).

Next steps (practical)

1. Adopt a small AST node set that captures your billing domain needs (filters, time ranges, aggregates, window functions).
2. Implement server-side AST validator + compiler; add unit tests for mapping to SQL.
3. Gradually expand UI to emit AST nodes (start with simple logical groups and comparisons, then add aggregations/window builders).
