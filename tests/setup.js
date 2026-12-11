// Placeholder values so the app can load in tests. CI sets its own; real secrets are never needed here.
process.env.NODE_ENV ??= 'test';
process.env.JWT_SECRET ??= 'test-secret';
process.env.DATABASE_URL ??= 'postgres://user:pass@localhost:5432/testdb';
