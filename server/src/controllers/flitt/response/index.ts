import { Request, Response } from "express";
import helpers from "../../../lib/helpers";
import config from "../../../lib/config";
import jwt from "jsonwebtoken";

const flittResponse = async (req: Request, res: Response) => {
  try {
    const token = req.query.token;

    if (typeof token !== "string" || !token) {
      return res.redirect(
        303,
        `${process.env.STORE_URL}/checkout/failed`
      );
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    return res.redirect(
      303,
      `${process.env.STORE_URL}/checkout/success?token=${encodeURIComponent(token)}`
    );

  } catch (error) {
    console.error("Flitt response error:", error);

    return res.redirect(
      303,
      `${process.env.STORE_URL}/checkout/failed`
    );
  }
};

export default flittResponse;