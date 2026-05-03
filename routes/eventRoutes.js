import express from "express";
import { auth } from "../middlewares/auth.js";
import { getEvents, createEvent, bookEvent, deleteEvent } from "../controllers/eventController.js";

const router = express.Router();

router.get("/", getEvents);
router.post("/", auth, createEvent);
router.patch("/:id/book", auth, bookEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
