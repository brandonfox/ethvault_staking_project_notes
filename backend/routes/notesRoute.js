const express = require("express");
const {
  newNote,
  allNotes,
  getNote,
  putNote,
  deleteNote,
} = require("../controllers/notesController");

const router = express.Router();

router.route("/").post(newNote).get(allNotes);
router.route("/:id").get(getNote).put(putNote).delete(deleteNote);

module.exports = router;
