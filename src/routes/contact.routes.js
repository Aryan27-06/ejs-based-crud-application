const express = require("express");

const contactController = require("../controllers/contact.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const asyncHandler = require("../utils/async-handler");

const router = express.Router();

router.use(requireAuth);

router.get("/", asyncHandler(contactController.listContacts));
router.get("/new", contactController.showCreateForm);
router.post("/", asyncHandler(contactController.createContact));
router.get("/:id", asyncHandler(contactController.showContact));
router.get("/:id/edit", asyncHandler(contactController.showEditForm));
router.put("/:id", asyncHandler(contactController.updateContact));
router.delete("/:id", asyncHandler(contactController.deleteContact));
router.post("/:id/notes", asyncHandler(contactController.addNote));
router.delete("/:id/notes/:noteId", asyncHandler(contactController.deleteNote));

module.exports = router;
