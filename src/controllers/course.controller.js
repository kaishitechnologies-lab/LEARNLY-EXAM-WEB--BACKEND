const courseService = require("../services/course.service");
// POST /api/courses
async function createCourse(req, res) {
  const course = await courseService.createCourse(
    req.body,
    req.user.id
  );
 res.status(201).json({
    success: true,
    message: "Course created successfully",
    data: { course },
  });
}

// PUT /api/courses/:id
async function updateCourse(req, res) {
  const course = await courseService.updateCourse(
    req.params.id,
    req.user.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Course updated successfully",
    data: { course },
  });
}

// DELETE /api/courses/:id
async function deleteCourse(req, res) {
  const result = await courseService.deleteCourse(
    req.params.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: result.message,
  });
}
// GET /api/courses
async function getAllCourses(req, res) {
  const query = req.validated?.query || {};

  const result = await courseService.getAllCourses(query);

  res.status(200).json({
    success: true,
    data: {
      courses: result.courses,
      pagination: result.pagination,
    },
  });
}

// GET /api/courses/tutor/:tutorId
async function getCoursesByTutor(req, res) {
  const query = req.validated?.query || {};

  const result = await courseService.getCoursesByTutor(
    req.params.tutorId,
    query
  );

  res.status(200).json({
    success: true,
    data: {
      courses: result.courses,
      pagination: result.pagination,
    },
  });
}

// GET /api/courses/:id
async function getCourseById(req, res) {
  const course = await courseService.getCourseById(req.params.id);

  res.status(200).json({
    success: true,
    data: { course },
  });
}

// POST /api/courses/:id/papers
async function addPaperToCourse(req, res) {
  const course = await courseService.addPaperToCourse(
    req.params.id,
    req.user.id,
    req.body.paperId
  );

  res.status(200).json({
    success: true,
    message: "Paper added to course successfully",
    data: { course },
  });
}

// DELETE /api/courses/:id/papers/:paperId
async function removePaperFromCourse(req, res) {
  const course = await courseService.removePaperFromCourse(
    req.params.id,
    req.user.id,
    req.params.paperId
  );

  res.status(200).json({
    success: true,
    message: "Paper removed from course successfully",
    data: { course },
  });
}

module.exports = {createCourse,updateCourse,deleteCourse,getAllCourses, getCourseById,getCoursesByTutor,addPaperToCourse,
  removePaperFromCourse,};
  
  
 
  
 
  

