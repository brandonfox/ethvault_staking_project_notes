const { randomUUID } = require("crypto");
const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");
const { notes } = require("../data/notes.js");
// Assessment specifically asked for an in-memory data structure
// Mongoose not required here

exports.newNote = asyncErrorHandler(async (req, res, next) => {
  const { title, note } = req.body;

  if (!title) {
    return next(new ErrorHandler("Title is required", 400));
  }
  if (!note) {
    return next(new ErrorHandler("Note is required", 400));
  }

  const noteId = randomUUID();
  notes[noteId] = {
    id: noteId,
    title,
    note,
    created: Date.now(),
    updated: Date.now(),
  };
  return res.status(201).json({
    success: true,
    note: notes[noteId],
  });
});

exports.allNotes = asyncErrorHandler(async (req, res, next) => {

  const targetPages = Object.values(notes)
    .sort((a, b) => a.created - b.created)

  return res.status(200).json({
    notes: targetPages,
  });
});

exports.getNote = asyncErrorHandler(async (req, res, next) => {
  const noteId = req.params.id;

  if (notes[noteId]) {
    return res.status(200).json({
      note: notes[noteId],
    });
  }
  return next(new ErrorHandler("Note Not Found", 404));
});

exports.putNote = asyncErrorHandler(async (req, res, next) => {
  const noteId = req.params.id;
  const { title, note } = req.body;

  if (notes[noteId]) {
    if (title) notes[noteId].title = title;

    if (note) notes[noteId].note = note;

    notes[noteId].updated = Date.now();

    return res.status(200).json({
      note: notes[noteId],
    });
  }
  return next(new ErrorHandler("Note Not Found", 404));
});

exports.deleteNote = asyncErrorHandler(async (req, res, next) => {
  const noteId = req.params.id;

  if (notes[noteId]) {

    delete notes[noteId];

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully",
    });
  }
  return next(new ErrorHandler("Note Not Found", 404));
});
