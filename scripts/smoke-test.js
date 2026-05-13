require("dotenv").config();

const mongoose = require("mongoose");
const app = require("../src/app");
const User = require("../src/models/user.model");
const Contact = require("../src/models/contact.model");

const toForm = (payload) => new URLSearchParams(payload);

const startApp = () =>
  new Promise((resolve) => {
    const server = app.listen(0, () => {
      resolve(server);
    });
  });

const closeServer = (server) =>
  new Promise((resolve) => {
    server.close(resolve);
  });

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const stamp = Date.now();
  const userEmail = `smoke${stamp}@example.com`;
  const contactEmail = `client${stamp}@example.com`;
  const server = await startApp();
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    let response = await fetch(`${baseUrl}/register`, {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
      },
      body: toForm({
        name: "Smoke User",
        email: userEmail,
        password: "password123",
      }),
    });

    const setCookie = response.headers.get("set-cookie");
    const cookie = setCookie && setCookie.split(";")[0];

    if (response.status !== 302 || !cookie) {
      throw new Error(`Register failed with status ${response.status}`);
    }

    response = await fetch(`${baseUrl}/contacts`, {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie,
      },
      body: toForm({
        name: "Smoke Client",
        email: contactEmail,
        phone: "9999999999",
        company: "Smoke Co",
        status: "customer",
        city: "Noida",
        country: "India",
      }),
    });

    if (response.status !== 302) {
      throw new Error(`Create contact failed with status ${response.status}`);
    }

    const location = response.headers.get("location");

    response = await fetch(`${baseUrl}${location}`, {
      headers: { cookie },
    });
    const detailHtml = await response.text();

    if (response.status !== 200 || !detailHtml.includes("Smoke Client")) {
      throw new Error(`Read contact failed with status ${response.status}`);
    }

    response = await fetch(`${baseUrl}${location}/notes`, {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie,
      },
      body: toForm({
        body: "Follow up completed",
      }),
    });

    if (response.status !== 302) {
      throw new Error(`Add note failed with status ${response.status}`);
    }

    response = await fetch(`${baseUrl}${location}?_method=DELETE`, {
      method: "POST",
      redirect: "manual",
      headers: { cookie },
    });

    if (response.status !== 302) {
      throw new Error(`Delete contact failed with status ${response.status}`);
    }

    console.log("Smoke test passed: auth, protected CRUD, and embedded notes work.");
  } finally {
    await Contact.deleteMany({ email: contactEmail });
    await User.deleteMany({ email: userEmail });
    await closeServer(server);
    await mongoose.disconnect();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
