import { InternalServerError } from "../utils/classes/Errors";
import { ErrorCodes } from "../utils/errorCodes";

export const validateEnv = () => {
  const required = ["PORT", "CHESSCOM_LOGINID", "CHESSCOM_LOGINPASSWORD"];

  required.forEach((key) => {
    if (!process.env[key]) {
      throw new InternalServerError(ErrorCodes.ERR_011);
    }
  });

  return {
    CHESSCOM_LOGINID: process.env.CHESSCOM_LOGINID as string,
    CHESSCOM_LOGINPASSWORD: process.env.CHESSCOM_LOGINPASSWORD as string,
  };
};
