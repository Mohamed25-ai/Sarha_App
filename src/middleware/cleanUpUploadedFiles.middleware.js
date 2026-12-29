import { cleanupUploadedFiles } from "../common/utils/files.helper.js";

export const cleanupFilesOnError = async (err, req, res, next) => {
    if (req.finalPaths?.length) {
        await cleanupUploadedFiles(req.finalPath);
        req.finalPaths = [];
    }
    if (req.finalPath) {
        await cleanupUploadedFiles(req.finalPath);
        req.finalPath = undefined
    }
    next(err);
};