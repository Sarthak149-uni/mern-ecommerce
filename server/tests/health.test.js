const test = require("node:test");
const assert = require("node:assert/strict");
const { app } = require("../server");

test("health endpoint returns API and database status", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/health`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.status, "ok");
  assert.ok(["connected", "disconnected"].includes(payload.database));
});
