# Recommended UI-focused approach (pragmatic AST)

Short answer to your question

- Let the UI build a constrained, typed AST focused on filters, logical groups (children), selected fields, basic aggregation and grouping, and optionally simple `having` rules. Avoid exposing raw window-function builders, arbitrary JOINs, or free-form SQL in the general UI. Provide server-side templates or an advanced SQL editor for power users.

Why this makes sense for UI

- Most end users expect to "filter and group" data (date ranges, equality, ranges, lists, contains), optionally pick aggregations (sum, count, avg) and group-by fields. These are easily represented with a small AST and a clean UI.
- Window functions, complex CASE logic, and multi-join subqueries are powerful but rare and hard to make discoverable. They belong either in a curated template library or in an advanced SQL mode for power users.

UI primitives to support (recommended)

- Comparison nodes: `Comparison { field, op, value }` (equals, between, in, contains, gt, lt)
- Logical nodes: `Logical { op: 'AND'|'OR'|'NOT', children: Node[] }` (children = nested clauses)
- Select node: `Select { fields: [Field | Expr] }` (field references or computed expressions)
- Aggregate node: `Aggregate { func: 'count'|'sum'|'avg'|'min'|'max', arg: Field|Expr, as?: string }`
- GroupBy node: `GroupBy { fields: [Field] }`
- Having node: like `Comparison` but applied post-aggregation (optional, limited ops)
- Computed fields (optional): `Expression { type:'arithmetic'|'concat'|'case', args: [...] }` but keep the expression set small and typed.

How "children" maps to UI

- Children are simply nested logical clauses. In the UI, show them as grouped rule blocks (cards) users can expand/collapse:

  - Top-level group (AND)
    - Rule: `date BETWEEN x AND y`
    - Group (OR)
      - Rule: `source = s3`
      - Rule: `source = gs`

- This corresponds to an AST: `Logical(AND, [Comparison(date between ...), Logical(OR, [Comparison(source eq s3), Comparison(source eq gs)])])`

Where to handle complexity (server-side patterns)

- Window functions, advanced `CASE` logic, and multi-table JOINs should be implemented as:
  - Server-provided templated nodes (e.g., `PrebuiltWindow { name: 'rank_by_customer' }`) that the UI can include as a single, safe node; OR
  - Exposed only in an advanced "SQL editor" or "advanced query builder" view with role-based access.

Payload example UI would emit (simple filter + group + aggregate + having):

```json
{
  "select": [
    "customer_id",
    { "aggregate": { "func": "sum", "arg": "amount", "as": "total" } }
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
        "value": ["2024-01-01", "2024-01-31"]
      },
      { "type": "Comparison", "op": "equals", "field": "source", "value": "s3" }
    ]
  },
  "groupBy": ["customer_id"],
  "having": { "type": "Comparison", "op": "gt", "field": "total", "value": 100 }
}
```

Server responsibilities (concise)

- Validate AST against a schema (zod/AJV) and coerce types.
- Map UI field keys to whitelisted DB columns and types. Reject unknown fields.
- Compile AST to parameterized SQL (or use a safe SQL AST library). For heavy constructs (window templates), expand server-side into safe SQL blocks.
- Execute via parameterized DB client and return results; also offer a `preview` endpoint that returns compiled SQL + params for debugging.

UX recommendations

- Start simple in the UI: filters + groups + group-by + a small set of aggregates.
- Show a SQL preview toggle for power users and for validating compiled SQL.
- Offer prebuilt "advanced" tiles (rank, partitioned percentiles, cohort windows) implemented server-side and exposed as single nodes in the UI.
- Provide a saved-queries library so analysts can reuse complex patterns instead of rebuilding them each time.

Security & governance

- Whitelist columns, types, and allowed functions.
- Provide role-based access to templates and advanced SQL editor.
- Log compiled SQL for auditing.

My recommendation (practical rollout)

1. Implement the constrained AST (filters, logical groups, select, groupBy, aggregates, having).
2. Add server-side validator + compiler; provide SQL preview endpoint.
3. Add a small set of prebuilt server-side templates for common complex needs (rank, windowed sums).
4. Only after those are stable, consider exposing an "advanced" UI allowing limited window-expression construction, gated by role.

Code snippets

```ts
// Example TypeScript AST types (simplified)
type ComparisonOp = 'equals' | 'between' | 'in' | 'contains' | 'gt' | 'lt';

type Node =
  | LogicalNode
  | ComparisonNode
  | SelectNode
  | AggregateNode
  | GroupByNode
  | HavingNode;

type LogicalNode = {
  type: 'Logical';
  op: 'AND' | 'OR' | 'NOT';
  children: Node[];
};
type ComparisonNode = {
  type: 'Comparison';
  op: ComparisonOp;
  field: string;
  value: any;
};
type SelectNode = {
  type: 'Select';
  fields: (string | { expr: any; as?: string })[];
};
type AggregateNode = {
  type: 'Aggregate';
  func: 'count' | 'sum' | 'avg' | 'min' | 'max';
  arg: string;
  as?: string;
};
type GroupByNode = { type: 'GroupBy'; fields: string[] };
type HavingNode = ComparisonNode; // reuse
```

```ts
// Example zod validator sketch (use `zod` package)
import { z } from 'zod';

const Comparison = z.object({
  type: z.literal('Comparison'),
  op: z.string(),
  field: z.string(),
  value: z.any(),
});
const Logical = z.object({
  type: z.literal('Logical'),
  op: z.enum(['AND', 'OR', 'NOT']),
  children: z.array(z.any()),
});
const Select = z.object({
  type: z.literal('Select'),
  fields: z.array(
    z.union([
      z.string(),
      z.object({ expr: z.any(), as: z.string().optional() }),
    ]),
  ),
});

// Compose full schema as needed and call `schema.parse(payload)` on server
```

```ts
// Simplified compiler: compile where AST to SQL (parametrized)
function compileWhere(
  node: Node,
  ctx: { params: any[]; mapField: (f: string) => string },
): string {
  if (node.type === 'Logical') {
    const parts = node.children.map((c) => compileWhere(c, ctx));
    return node.op === 'NOT'
      ? `NOT (${parts.join(' AND ')})`
      : `(${parts.join(` ${node.op} `)})`;
  }
  if (node.type === 'Comparison') {
    const col = ctx.mapField(node.field);
    switch (node.op) {
      case 'equals':
        ctx.params.push(node.value);
        return `${col} = $${ctx.params.length}`;
      case 'gt':
        ctx.params.push(node.value);
        return `${col} > $${ctx.params.length}`;
      case 'between':
        ctx.params.push(node.value[0], node.value[1]);
        return `${col} BETWEEN $${ctx.params.length - 1} AND $${
          ctx.params.length
        }`;
      case 'in': {
        const arr = Array.isArray(node.value) ? node.value : [node.value];
        const ph = arr
          .map((v) => {
            ctx.params.push(v);
            return `$${ctx.params.length}`;
          })
          .join(',');
        return `${col} IN (${ph})`;
      }
      case 'contains':
        ctx.params.push(`%${node.value}%`);
        return `${col} LIKE $${ctx.params.length}`;
      default:
        throw new Error('Unsupported op');
    }
  }
  throw new Error('Unsupported node in where');
}

// Top-level compile (select/group/having)
function compileQuery(ast: any, mapField: (f: string) => string) {
  const params: any[] = [];
  const where = ast.where ? compileWhere(ast.where, { params, mapField }) : '';
  const select = (ast.select || ['*'])
    .map((s: any) =>
      typeof s === 'string' ? mapField(s) : `${s.expr} AS ${s.as}`,
    )
    .join(', ');
  const groupBy = ast.groupBy
    ? `GROUP BY ${ast.groupBy.map(mapField).join(', ')}`
    : '';
  const having = ast.having
    ? `HAVING ${compileWhere(ast.having, { params, mapField })}`
    : '';
  const sql = `SELECT ${select} FROM ${ast.from} ${
    where ? 'WHERE ' + where : ''
  } ${groupBy} ${having}`;
  return { sql, params };
}
```

```ts
// Example field mapping and template expansion
const fieldMap: Record<string, string> = {
  customer_id: 'billing.customer_id',
  amount: 'billing.amount',
  date: 'billing.date',
  source: 'billing.source',
};
function mapField(f: string) {
  if (!fieldMap[f]) throw new Error('Unknown field');
  return fieldMap[f];
}

// Server-side prebuilt template example (rank by customer)
const templates = {
  rank_by_customer: `rank() OVER (PARTITION BY ${mapField(
    'customer_id',
  )} ORDER BY ${mapField('amount')} DESC) as rank`,
};

// UI can include `{ type: 'Template', name: 'rank_by_customer' }` and server expands it safely
```
