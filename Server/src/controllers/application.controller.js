import { createApplication, updateApplication } from "../services/application.service.js";

export const applyLoan = async (req, res, next) => {
  try {
    console.log("📥 Incoming Data:", req.body);

    const result = await createApplication(req.body);

    console.log(result);

    res.status(200).json({
      success: true,
      message: "Application submitted",
      data: result,
    });

  } catch (err) {
    next(err);
  }
};

export const updateApp = async (req, res, next) => {
  try {
    const { id, ...data } = req.body;
    await updateApplication(id, data);
    res.status(200).json({
      success: true,
      message: "Application updated",
    });
  } catch (err) {
    next(err);
  }
};