const paperService = require("../services/paper.service");

// GET /api/papers
async function getPublishedPapers(req, res) {
  const result = await paperService.getPublishedPapers(req.validated.query);

  res.status(200).json({
    success: true,
    data: result,
  });
}

// GET /api/papers/mine
async function getTutorPapers(req, res) {
  const result = await paperService.getTutorPapers(req.user.id, req.validated.query);

  res.status(200).json({
    success: true,
    data: result,
  });
}

// GET /api/papers/:id
async function getPaperById(req, res) {
  const paper = await paperService.getPaperById(
    req.validated.params.id,
    req.user || null
  );

  res.status(200).json({
    success: true,
    data: { paper },
  });
}

// POST /api/papers
async function createPaper(req, res) {
  const paper = await paperService.createPaper(req.user.id, req.body);

  res.status(201).json({
    success: true,
    message: "Paper created successfully",
    data: { paper },
  });
}

// PATCH /api/papers/:id
async function updatePaper(req, res) {
  const paper = await paperService.updatePaper(
    req.validated.params.id,
    req.user.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Paper updated successfully",
    data: { paper },
  });
}

// PATCH /api/papers/:id/publish
async function publishPaper(req, res) {
  const paper = await paperService.publishPaper(
    req.validated.params.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Paper published successfully",
    data: { paper },
  });
}

// PATCH /api/papers/:id/unpublish
async function unpublishPaper(req, res) {
  const paper = await paperService.unpublishPaper(
    req.validated.params.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Paper moved to draft",
    data: { paper },
  });
}

// DELETE /api/papers/:id
async function deletePaper(req, res) {
  await paperService.deletePaper(req.validated.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: "Paper deleted successfully",
    data: null,
  });
}

module.exports = {
  getPublishedPapers,
  getTutorPapers,
  getPaperById,
  createPaper,
  updatePaper,
  publishPaper,
  unpublishPaper,
  deletePaper,
};
