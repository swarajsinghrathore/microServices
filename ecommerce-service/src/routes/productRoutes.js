const express = require("express");
const ctrl = require("../controllers/productController");
const { validateCreate, validateUpdate } = require("../validators/productValidator");

const router = express.Router();

router.get("/", ctrl.list);
router.get("/search", ctrl.search);
router.get("/:id", ctrl.getById);

router.post("/", validateCreate, ctrl.create);
router.put("/:id", validateUpdate, ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
