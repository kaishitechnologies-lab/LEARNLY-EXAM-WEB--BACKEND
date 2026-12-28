const express = require("express");
const authenticate = require("../middleware/authenticate");
const optionalAuthenticate = require("../middleware/optionalAuthenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const paperController = require("../controllers/paper.controller");
const {
  createPaperSchema,
  updatePaperSchema,
  listPapersQuerySchema,
  listTutorPapersQuerySchema,
  paperIdParamSchema,
} = require("../validators/paper.validator");

const router = express.Router();

// Public - List published papers
router.get(
  "/",
  validate(listPapersQuerySchema, "query"),
  paperController.getPublishedPapers
);

// Draft , Published -(Tutor)
router.get(
  "/mine",
  authenticate,
  authorize("tutor"),
  validate(listTutorPapersQuerySchema, "query"),
  paperController.getTutorPapers
);

// Get single paper 
router.get(
  "/:id",
  optionalAuthenticate,
  validate(paperIdParamSchema, "params"),
  paperController.getPaperById
);

// Create paper (Tutor)
router.post(
  "/",
  authenticate,
  authorize("tutor"),
  validate(createPaperSchema),
  paperController.createPaper
);

// Update paper -(Tutor)
router.patch(
  "/:id",
  authenticate,
  authorize("tutor"),
  validate(paperIdParamSchema, "params"),
  validate(updatePaperSchema),
  paperController.updatePaper
);

// Publish / unpublish paper -(Tutor)
router.patch(
  "/:id/publish",
  authenticate,
  authorize("tutor"),
  validate(paperIdParamSchema, "params"),
  paperController.publishPaper
);

router.patch(
  "/:id/unpublish",
  authenticate,
  authorize("tutor"),
  validate(paperIdParamSchema, "params"),
  paperController.unpublishPaper
);

// Delete paper -(Tutor)
router.delete(
  "/:id",
  authenticate,
  authorize("tutor"),
  validate(paperIdParamSchema, "params"),
  paperController.deletePaper
);

module.exports = router;
