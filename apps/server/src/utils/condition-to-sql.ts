export type ConditionOperator = 'equals' | 'between' | 'in' | 'contains' | 'gt' | 'lt';

export type Condition = {
  field: string;
  operator: ConditionOperator;
  value: any;
};

// Builds a parameterized SQL WHERE clause from conditions.
// Returns { sql: string, params: any[] }
export function buildSqlFromConditions(conditions: Condition[]) {
  const clauses: string[] = [];
  const params: any[] = [];

  conditions.forEach((c) => {
    const field = c.field; // assume field is a safe column name from UI mapping
    switch (c.operator) {
      case 'equals': {
        params.push(c.value);
        clauses.push(`${field} = $${params.length}`);
        break;
      }
      case 'gt': {
        params.push(c.value);
        clauses.push(`${field} > $${params.length}`);
        break;
      }
      case 'lt': {
        params.push(c.value);
        clauses.push(`${field} < $${params.length}`);
        break;
      }
      case 'between': {
        const [a, b] = c.value;
        params.push(a, b);
        clauses.push(`${field} BETWEEN $${params.length - 1} AND $${params.length}`);
        break;
      }
      case 'in': {
        const arr = Array.isArray(c.value) ? c.value : [c.value];
        if (arr.length === 0) {
          clauses.push('FALSE');
        } else {
          const placeholders = arr.map((v) => {
            params.push(v);
            return `$${params.length}`;
          });
          clauses.push(`${field} IN (${placeholders.join(',')})`);
        }
        break;
      }
      case 'contains': {
        params.push(`%${c.value}%`);
        clauses.push(`${field} LIKE $${params.length}`);
        break;
      }
      default:
        // unknown operator => ignore
        break;
    }
  });

  const sql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  return { sql, params };
}

export default buildSqlFromConditions;
