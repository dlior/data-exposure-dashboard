export type ConditionOperator = 'equals' | 'between' | 'in' | 'contains' | 'gt' | 'lt';

export type Condition = {
  field: string;
  operator: ConditionOperator;
  // value can be single value, array (for in/between), or tuple for between
  value: any;
};

// A simple builder-pattern class that accumulates conditions and builds a payload
export class ConditionBuilder {
  private conditions: Condition[] = [];

  add(field: string, operator: ConditionOperator, value: any) {
    this.conditions.push({ field, operator, value });
    return this;
  }

  remove(index: number) {
    if (index >= 0 && index < this.conditions.length) {
      this.conditions.splice(index, 1);
    }
    return this;
  }

  clear() {
    this.conditions = [];
    return this;
  }

  // Returns the raw conditions payload to send to the server
  build() {
    // Return a deep clone so callers can't mutate internal state
    return JSON.parse(JSON.stringify(this.conditions));
  }

  // Allow initializing the builder from a mocked UI payload
  static fromPayload(payload: Condition[] = []) {
    const b = new ConditionBuilder();
    payload.forEach((c) => b.add(c.field, c.operator, c.value));
    return b;
  }
}

export default ConditionBuilder;
