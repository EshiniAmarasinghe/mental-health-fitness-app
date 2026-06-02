const express = require("express");
const {
  createMood,
  getMoods,
  updateMood,
  deleteMood,
} = require("../controllers/moodController");

const createMoodRouter = (authMiddleware) => {
  const router = express.Router();

  if (authMiddleware) {
    router.use(authMiddleware);
  }

  router.post("/", createMood);
  router.get("/", getMoods);
  router.put("/:id", updateMood);
  router.delete("/:id", deleteMood);

  return router;
};

module.exports = createMoodRouter;