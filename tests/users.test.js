import request from 'supertest';
import app from '#src/app.js';
import { jwttoken } from '#utils/jwt.js';

// These hit the auth middleware only, so no database is needed.
const userToken = jwttoken.sign({ id: 1, email: 'user@example.com', role: 'user' });

describe('Users routes are protected', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('returns 401 with an invalid token', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('returns 403 when a regular user lists all users', async () => {
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it("returns 403 when a regular user reads someone else's record", async () => {
    const res = await request(app).get('/api/users/2').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 403 when a regular user tries to delete a user', async () => {
    const res = await request(app)
      .delete('/api/users/1')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('works with the token in a cookie too', async () => {
    const res = await request(app).get('/api/users').set('Cookie', `token=${userToken}`);
    expect(res.status).toBe(403);
  });
});
