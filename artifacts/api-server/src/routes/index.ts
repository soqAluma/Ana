import { Router, type IRouter } from "express";
import healthRouter from "./health";
import merchantsRouter from "./merchants";
import paymentsRouter from "./payments";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/merchants", merchantsRouter);
router.use("/payments", paymentsRouter);
router.use("/admin", adminRouter);

export default router;
