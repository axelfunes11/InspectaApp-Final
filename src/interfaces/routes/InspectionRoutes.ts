import { Router } from "express";
import { authMiddleware } from "../middlewares/AuthMiddleware";
import { InspectionServiceImpl } from "../../infrastructure/services/InspectionServiceImpl";
import { InspectionController } from "../controllers/InspectionController";
import { UserModel } from "../../infrastructure/models";
import { ApiError } from "../../domain/services/InspectionService";
const router = Router();
const controller = new InspectionController(new InspectionServiceImpl());
router.use(authMiddleware);
router.use(async (_req,res,next) => {
    try { if (!(await UserModel.findByPk(res.locals.userId, { attributes: ["id"] }))) throw new ApiError(401,"Usuario de sesión inexistente"); next(); }
    catch (error) { next(error); }
});
router.get("/perfil", controller.profile);
router.put("/perfil", controller.updateProfile);
router.get("/tipos-inspeccion", controller.types);
router.post("/inspecciones", controller.create);
router.get("/inspecciones", controller.list);
router.get("/inspecciones/:id", controller.detail);
router.delete("/inspecciones/:id", controller.remove);
router.get("/fotografias/:id", controller.photo);
export default router;
