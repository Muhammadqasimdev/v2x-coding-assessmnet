const request = require('supertest');
const createApp = require('../src/app');
const { pool, initDb } = require('../src/db');

const app = createApp();

beforeAll(async () => {
  await initDb();
  await pool.query('TRUNCATE traffic_data RESTART IDENTITY');
});

afterAll(async () => {
  await pool.end();
});

beforeEach(async () => {
  await pool.query('TRUNCATE traffic_data RESTART IDENTITY');
  await pool.query(
    `INSERT INTO traffic_data (country, vehicle_type, count)
     VALUES ('USA', 'car', 100), ('Germany', 'truck', 50)`
  );
});

describe('GET /api/health', () => {
  it('returns ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/traffic', () => {
  it('returns all traffic records', async () => {
    const res = await request(app).get('/api/traffic');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/traffic/countries', () => {
  it('returns aggregated country totals', async () => {
    const res = await request(app).get('/api/traffic/countries');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ country: 'USA', total: 100 }),
        expect.objectContaining({ country: 'Germany', total: 50 }),
      ])
    );
  });
});

describe('GET /api/traffic/vehicle-types', () => {
  it('returns aggregated vehicle type totals', async () => {
    const res = await request(app).get('/api/traffic/vehicle-types');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ vehicle_type: 'car', total: 100 }),
        expect.objectContaining({ vehicle_type: 'truck', total: 50 }),
      ])
    );
  });
});

describe('POST /api/traffic', () => {
  it('creates a traffic record', async () => {
    const res = await request(app).post('/api/traffic').send({
      country: 'Japan',
      vehicle_type: 'bus',
      count: 75,
    });
    expect(res.status).toBe(201);
    expect(res.body.country).toBe('Japan');
    expect(res.body.vehicle_type).toBe('bus');
    expect(res.body.count).toBe(75);
  });

  it('rejects invalid payload', async () => {
    const res = await request(app).post('/api/traffic').send({
      country: '',
      vehicle_type: 'plane',
      count: -1,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

describe('PUT /api/traffic/:id', () => {
  it('updates an existing record', async () => {
    const list = await request(app).get('/api/traffic');
    const id = list.body[0].id;

    const res = await request(app).put(`/api/traffic/${id}`).send({ count: 200 });
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(200);
  });

  it('returns 404 for missing record', async () => {
    const res = await request(app).put('/api/traffic/99999').send({ count: 10 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/traffic/:id', () => {
  it('deletes an existing record', async () => {
    const list = await request(app).get('/api/traffic');
    const id = list.body[0].id;

    const res = await request(app).delete(`/api/traffic/${id}`);
    expect(res.status).toBe(204);

    const after = await request(app).get('/api/traffic');
    expect(after.body).toHaveLength(1);
  });

  it('returns 404 for missing record', async () => {
    const res = await request(app).delete('/api/traffic/99999');
    expect(res.status).toBe(404);
  });
});
