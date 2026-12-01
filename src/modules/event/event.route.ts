import { Router } from "express";
import { authRoute } from "../auth/auth.route";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import {  USER_ROLE } from "../../types";

const router = Router();

router.post("/", auth(USER_ROLE.organizer), eventController.createEvents);


router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

router.patch("/:id", auth(USER_ROLE.organizer), eventController.updateEvent);

router.delete("/:id", auth(USER_ROLE.organizer), eventController.deleteEvent);


export const eventRoute = router;