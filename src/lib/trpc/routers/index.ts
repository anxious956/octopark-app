import { router } from "../trpc";
import { parkingRouter } from "./parking";
import { reservationRouter } from "./reservation";

export const appRouter = router({
  parking: parkingRouter,
  reservation: reservationRouter,
});

export type AppRouter = typeof appRouter;
