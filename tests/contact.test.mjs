import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";

process.env.RESEND_API_KEY = "re_test";
const { POST } = await import("../src/app/api/contact/route.ts");

const VISITOR = {
  name: "Visitor Zyx",
  email: "zyx.visitor@example.com",
  message: "Private words qwv",
};

/** Sends one request; returns the answer, everything logged and what was mailed. */
async function send(body, mail) {
  const logged = [];
  const mailed = [];
  const real = { fetch: globalThis.fetch };
  for (const k of ["log", "info", "warn", "error", "debug"]) {
    real[k] = console[k];
    console[k] = (...a) =>
      logged.push(
        a.map((x) => (typeof x === "string" ? x : inspect(x))).join(" "),
      );
  }
  globalThis.fetch = async (url, init) => {
    mailed.push({ url: String(url), body: JSON.parse(init.body) });
    return mail();
  };
  try {
    const res = await POST({
      json: async () =>
        typeof body === "function" ? body() : structuredClone(body),
    });
    return { status: res.status, answer: await res.json(), logged, mailed };
  } finally {
    globalThis.fetch = real.fetch;
    for (const k of ["log", "info", "warn", "error", "debug"])
      console[k] = real[k];
  }
}
const quiet = (r) => {
  const all = r.logged.join("\n");
  for (const secret of ["Zyx", "zyx", "example.com", "qwv"])
    assert.ok(!all.includes(secret), `logged: ${all}`);
};
const ok = () => Response.json({ id: "1" });

test("contact form: the message is mailed as before and nothing is logged", async () => {
  const r = await send(VISITOR, ok);
  assert.equal(r.status, 200);
  assert.deepEqual(r.answer, { success: true });
  assert.equal(r.mailed.length, 1);
  assert.equal(r.mailed[0].body.to, "alangarcia2096@gmail.com");
  assert.equal(r.mailed[0].body.subject, "Portfolio message from Visitor Zyx");
  assert.match(r.mailed[0].body.text, /zyx\.visitor@example\.com[^]*qwv/);
  assert.deepEqual(r.logged, []);
});

test("contact form: a missing field is refused, not mailed and not logged", async () => {
  const r = await send({ ...VISITOR, message: "" }, ok);
  assert.equal(r.status, 400);
  assert.equal(r.mailed.length, 0);
  assert.deepEqual(r.logged, []);
});

test("contact form: an error that quotes the visitor is logged by kind only", async () => {
  const r = await send(() => {
    throw new SyntaxError(`Unexpected token in ${JSON.stringify(VISITOR)}`);
  }, ok);
  assert.equal(r.status, 500);
  assert.deepEqual(r.logged, ["Contact form: message not sent SyntaxError"]);
  quiet(r);
});

test("contact form: a refusal by the mail service is a failure, logged by kind only", async () => {
  for (const [status, name] of [
    [401, "validation_error"],
    [429, "rate_limit_exceeded"],
    [500, "application_error"],
  ]) {
    const r = await send(VISITOR, () =>
      Response.json(
        {
          statusCode: status,
          name,
          message: `refused: ${JSON.stringify(VISITOR)}`,
        },
        { status },
      ),
    );
    assert.equal(r.status, 502);
    assert.deepEqual(r.answer, { error: "Failed to send message" });
    assert.deepEqual(r.logged, [`Contact form: message not sent ${name}`]);
    quiet(r);
  }
});

test("contact form: a mail service that cannot be reached is a failure", async () => {
  const r = await send(VISITOR, () => {
    throw new TypeError("fetch failed");
  });
  assert.equal(r.status, 502);
  assert.deepEqual(r.answer, { error: "Failed to send message" });
  quiet(r);
});
