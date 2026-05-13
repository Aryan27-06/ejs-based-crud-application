const mongoose = require("mongoose");

const Contact = require("../models/contact.model");

const statusOptions = ["lead", "customer", "partner", "archived"];

const emptyContactForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "lead",
  city: "",
  country: "",
};

const getContactForm = (body) => ({
  name: (body.name || "").trim(),
  email: (body.email || "").trim().toLowerCase(),
  phone: (body.phone || "").trim(),
  company: (body.company || "").trim(),
  status: statusOptions.includes(body.status) ? body.status : "lead",
  city: (body.city || "").trim(),
  country: (body.country || "").trim(),
});

const renderContactForm = (res, view, statusCode, payload) =>
  res.status(statusCode).render(view, {
    statusOptions,
    ...payload,
  });

const validateContactForm = (form) => {
  if (!form.name || !form.email || !form.phone) {
    return "Name, email, and phone are required.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    return "Please enter a valid email address.";
  }

  return null;
};

const buildContactPayload = (form, ownerId) => ({
  owner: ownerId,
  name: form.name,
  email: form.email,
  phone: form.phone,
  company: form.company,
  status: form.status,
  address: {
    city: form.city,
    country: form.country,
  },
});

const findOwnedContact = async (contactId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(contactId)) {
    return null;
  }

  return Contact.findOne({
    _id: contactId,
    owner: ownerId,
  });
};

const listContacts = async (req, res) => {
  const { status = "", q = "" } = req.query;
  const query = { owner: req.user.id };

  if (statusOptions.includes(status)) {
    query.status = status;
  }

  if (q.trim()) {
    query.$or = [
      { name: new RegExp(q.trim(), "i") },
      { email: new RegExp(q.trim(), "i") },
      { company: new RegExp(q.trim(), "i") },
    ];
  }

  const [contacts, counts] = await Promise.all([
    Contact.find(query).sort({ updatedAt: -1 }),
    Contact.aggregate([
      { $match: { owner: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: "$status", total: { $sum: 1 } } },
    ]),
  ]);

  const stats = statusOptions.reduce((acc, option) => {
    acc[option] = 0;
    return acc;
  }, {});

  counts.forEach((item) => {
    stats[item._id] = item.total;
  });

  return res.render("contacts/index", {
    title: "Contacts",
    contacts,
    statusOptions,
    selectedStatus: status,
    searchQuery: q,
    stats,
  });
};

const showCreateForm = (req, res) => {
  renderContactForm(res, "contacts/new", 200, {
    title: "New Contact",
    error: null,
    form: emptyContactForm,
  });
};

const createContact = async (req, res) => {
  const form = getContactForm(req.body);
  const error = validateContactForm(form);

  if (error) {
    return renderContactForm(res, "contacts/new", 400, {
      title: "New Contact",
      error,
      form,
    });
  }

  try {
    const contact = await Contact.create(buildContactPayload(form, req.user.id));
    return res.redirect(`/contacts/${contact._id}`);
  } catch (error) {
    if (error.code === 11000) {
      return renderContactForm(res, "contacts/new", 409, {
        title: "New Contact",
        error: "A contact with this email already exists in your workspace.",
        form,
      });
    }

    throw error;
  }
};

const showContact = async (req, res) => {
  const contact = await findOwnedContact(req.params.id, req.user.id);

  if (!contact) {
    return res.status(404).render("errors/404", {
      title: "Contact Not Found",
    });
  }

  return res.render("contacts/show", {
    title: contact.name,
    contact,
    error: null,
  });
};

const showEditForm = async (req, res) => {
  const contact = await findOwnedContact(req.params.id, req.user.id);

  if (!contact) {
    return res.status(404).render("errors/404", {
      title: "Contact Not Found",
    });
  }

  renderContactForm(res, "contacts/edit", 200, {
    title: `Edit ${contact.name}`,
    error: null,
    contact,
    form: {
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      company: contact.company || "",
      status: contact.status,
      city: contact.address?.city || "",
      country: contact.address?.country || "",
    },
  });
};

const updateContact = async (req, res) => {
  const contact = await findOwnedContact(req.params.id, req.user.id);

  if (!contact) {
    return res.status(404).render("errors/404", {
      title: "Contact Not Found",
    });
  }

  const form = getContactForm(req.body);
  const error = validateContactForm(form);

  if (error) {
    return renderContactForm(res, "contacts/edit", 400, {
      title: `Edit ${contact.name}`,
      error,
      contact,
      form,
    });
  }

  Object.assign(contact, buildContactPayload(form, req.user.id));

  try {
    await contact.save();
    return res.redirect(`/contacts/${contact._id}`);
  } catch (error) {
    if (error.code === 11000) {
      return renderContactForm(res, "contacts/edit", 409, {
        title: `Edit ${contact.name}`,
        error: "A contact with this email already exists in your workspace.",
        contact,
        form,
      });
    }

    throw error;
  }
};

const deleteContact = async (req, res) => {
  await Contact.deleteOne({
    _id: req.params.id,
    owner: req.user.id,
  });

  return res.redirect("/contacts");
};

const addNote = async (req, res) => {
  const contact = await findOwnedContact(req.params.id, req.user.id);

  if (!contact) {
    return res.status(404).render("errors/404", {
      title: "Contact Not Found",
    });
  }

  const body = (req.body.body || "").trim();

  if (!body) {
    return res.status(400).render("contacts/show", {
      title: contact.name,
      contact,
      error: "Note cannot be empty.",
    });
  }

  contact.notes.push({ body });
  await contact.save();

  return res.redirect(`/contacts/${contact._id}`);
};

const deleteNote = async (req, res) => {
  const contact = await findOwnedContact(req.params.id, req.user.id);

  if (!contact) {
    return res.status(404).render("errors/404", {
      title: "Contact Not Found",
    });
  }

  contact.notes.pull({ _id: req.params.noteId });
  await contact.save();

  return res.redirect(`/contacts/${contact._id}`);
};

module.exports = {
  listContacts,
  showCreateForm,
  createContact,
  showContact,
  showEditForm,
  updateContact,
  deleteContact,
  addNote,
  deleteNote,
};
