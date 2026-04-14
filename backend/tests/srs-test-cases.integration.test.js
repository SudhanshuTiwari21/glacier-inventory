/**
 * Integration tests mapped to SRS / report test case IDs (TC-xx).
 * See root README section "Test case index (TC IDs)".
 *
 * Uses in-memory MongoDB; no Atlas or local mongod required for `npm test`.
 */
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server");

describe("Glacier API – SRS TC mapping (integration)", () => {
  let app;
  /** Replica set so Mongoose multi-document transactions (purchases/sales) work in tests */
  let mongoReplSet;
  let adminToken;
  let staffToken;

  beforeAll(async () => {
    mongoReplSet = await MongoMemoryReplSet.create({
      replSet: { count: 1, storageEngine: "wiredTiger" },
    });
    process.env.MONGO_URI = mongoReplSet.getUri();
    process.env.JWT_SECRET = "integration-test-jwt-secret-key-min-32-chars";
    process.env.JWT_EXPIRES_IN = "1h";

    // eslint-disable-next-line global-require
    app = require("../src/app");
    await mongoose.connect(process.env.MONGO_URI);

    await request(app).post("/api/auth/register").send({
      username: "adminuser",
      email: "admin@test.local",
      password: "password12345",
      role: "admin",
    });
    const adminLogin = await request(app).post("/api/auth/login").send({
      username: "adminuser",
      password: "password12345",
    });
    adminToken = adminLogin.body.token;

    await request(app).post("/api/auth/register").send({
      username: "staffuser",
      email: "staff@test.local",
      password: "password12345",
      role: "staff",
    });
    const staffLogin = await request(app).post("/api/auth/login").send({
      username: "staffuser",
      password: "password12345",
    });
    staffToken = staffLogin.body.token;
  });

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    if (mongoReplSet) await mongoReplSet.stop();
  });

  describe("TC-U01 FR-U01 Register user", () => {
    it("returns 201 for valid registration", async () => {
      const res = await request(app).post("/api/auth/register").send({
        username: "newuser",
        email: "newuser@test.local",
        password: "password12345",
      });
      expect(res.status).toBe(201);
      expect(res.body.username).toBe("newuser");
    });
  });

  describe("TC-U02 FR-U01 Duplicate email", () => {
    it("returns 400 when email already exists", async () => {
      const res = await request(app).post("/api/auth/register").send({
        username: "another",
        email: "admin@test.local",
        password: "password12345",
      });
      expect(res.status).toBe(400);
    });
  });

  describe("TC-U03 FR-U02 Valid login", () => {
    it("returns 200 and a JWT", async () => {
      const res = await request(app).post("/api/auth/login").send({
        username: "staffuser",
        password: "password12345",
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });
  });

  describe("TC-U04 FR-U02 Wrong password", () => {
    it("returns 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        username: "staffuser",
        password: "wrong-password",
      });
      expect(res.status).toBe(401);
    });
  });

  describe("TC-U06 FR-U05 No token", () => {
    it("returns 401 for GET /api/products without Authorization", async () => {
      const res = await request(app).get("/api/products");
      expect(res.status).toBe(401);
    });
  });

  describe("TC-P01 FR-P01 Add product", () => {
    it("returns 201 when POST /api/products with valid payload", async () => {
      const res = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "Test Product",
          sku: "SKU-TC-P01",
          category: "Test",
          unitPrice: 10,
          quantity: 5,
          lowStockThreshold: 3,
        });
      expect(res.status).toBe(201);
      expect(res.body.sku).toBe("SKU-TC-P01");
    });
  });

  describe("TC-P02 FR-P01 Duplicate SKU", () => {
    it("rejects duplicate SKU (duplicate key or validation error)", async () => {
      const res = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "Dup",
          sku: "SKU-TC-P01",
          category: "Test",
          unitPrice: 1,
          quantity: 0,
        });
      expect(res.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe("TC-P03 FR-P02 Edit product", () => {
    it("returns 200 on PUT /api/products/:id", async () => {
      const created = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "Editable",
          sku: "SKU-EDIT-1",
          unitPrice: 20,
          quantity: 1,
        });
      const id = created.body._id;
      const res = await request(app)
        .put(`/api/products/${id}`)
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ unitPrice: 25 });
      expect(res.status).toBe(200);
      expect(res.body.unitPrice).toBe(25);
    });
  });

  describe("TC-P04 FR-P03 Delete product", () => {
    it("returns 200 on DELETE /api/products/:id as admin", async () => {
      const created = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "ToDelete",
          sku: "SKU-DEL-1",
          unitPrice: 1,
          quantity: 0,
        });
      const res = await request(app)
        .delete(`/api/products/${created.body._id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe("TC-P06 FR-P05 Low stock threshold", () => {
    it("persists custom lowStockThreshold", async () => {
      const created = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "Threshold Product",
          sku: "SKU-TH-5",
          unitPrice: 1,
          quantity: 100,
          lowStockThreshold: 5,
        });
      expect(created.status).toBe(201);
      expect(created.body.lowStockThreshold).toBe(5);
    });
  });

  describe("TC-S01 FR-S01 Add supplier", () => {
    it("returns 201 for valid supplier", async () => {
      const res = await request(app)
        .post("/api/suppliers")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "ABC Corp",
          contact: "555-0000",
          email: "abc@example.com",
          address: "1 Main St",
        });
      expect(res.status).toBe(201);
    });
  });

  describe("TC-S02 FR-S01 Missing name", () => {
    it("returns an error status when name is missing", async () => {
      const res = await request(app)
        .post("/api/suppliers")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          contact: "555",
        });
      expect(res.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe("TC-PU01 FR-PU01 Record purchase", () => {
    it("returns 201 and totalCost = qty × unitCost", async () => {
      const supplier = await request(app)
        .post("/api/suppliers")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({ name: "PU Supplier", contact: "555", email: "pu@x.com", address: "A" });
      const product = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "PU Product",
          sku: "SKU-PU-01",
          unitPrice: 10,
          quantity: 0,
        });
      const res = await request(app)
        .post("/api/purchases")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          product: product.body._id,
          supplier: supplier.body._id,
          quantity: 50,
          unitCost: 10,
          purchaseDate: new Date().toISOString(),
        });
      expect(res.status).toBe(201);
      expect(res.body.totalCost).toBe(500);
    });
  });

  describe("TC-SA01 FR-SA01 Record sale", () => {
    it("returns 201 when stock is sufficient", async () => {
      const product = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "SA Product",
          sku: "SKU-SA-01",
          unitPrice: 10,
          quantity: 30,
        });
      const res = await request(app)
        .post("/api/sales")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          product: product.body._id,
          quantity: 5,
          unitPrice: 12,
          saleDate: new Date().toISOString(),
        });
      expect(res.status).toBe(201);
      expect(res.body.totalRevenue).toBe(60);
    });
  });

  describe("TC-SA02 FR-SA02 Insufficient stock", () => {
    it("returns 400 when quantity exceeds stock", async () => {
      const product = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          name: "Low Stock",
          sku: "SKU-SA-LOW",
          unitPrice: 1,
          quantity: 3,
        });
      const res = await request(app)
        .post("/api/sales")
        .set("Authorization", `Bearer ${staffToken}`)
        .send({
          product: product.body._id,
          quantity: 5,
          unitPrice: 1,
          saleDate: new Date().toISOString(),
        });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/insufficient/i);
    });
  });
});
