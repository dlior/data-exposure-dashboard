import ConditionBuilder from '../lib/condition-builder';

// This file shows how the UI would interact with the builder. For now we mock
// UI actions and demonstrate the payload sent to the server.

async function runMock() {
  const builder = new ConditionBuilder()
    .add('date', 'between', ['2024-01-01', '2024-12-31'])
    .add('source', 'equals', 's3')
    .add('size', 'gt', 1024)
    .add('path', 'contains', '/exports/')
    .add('tag', 'in', ['prod', 'staging']);

  const payload = builder.build();
  console.log('Conditions payload:', JSON.stringify(payload, null, 2));

  // Example of sending to server
  try {
    const res = await fetch('/api/query-from-conditions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conditions: payload }),
    });
    const json = await res.json();
    console.log('Server returned:', json);
  } catch (e) {
    console.error('Request failed', e);
  }
}

// Run the mock when imported in dev/test environment.
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  runMock();
}

export {};
