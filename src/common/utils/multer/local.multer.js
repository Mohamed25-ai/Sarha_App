import { randomUUID } from "crypto";
import { fileTypeFromBuffer } from "file-type";
import { unlink, mkdir, writeFile } from "fs/promises";
import multer from "multer";
import { resolve } from "path";
export const MULTER_VALIDATIONS={
    image:['image/png','image/jpeg','image/jpg']
}
const processFile = async ({
    file,
    customPath = "/general",
    validation = []
}) => {
    const result = await fileTypeFromBuffer(file.buffer);
    if (!result || !validation.includes(result.mime)) {
        throw new Error("Invalid file format");
    }
    await mkdir(resolve(`./assets/${customPath}`), {
        recursive: true
    });
    const uniquePath = `./assets${customPath}/${randomUUID()}.${result.ext}`;
    await writeFile(resolve(uniquePath), file.buffer);
    return uniquePath;
};

const processFiles = async ({ files, validation = [] }) => {
    const uploaded = [];
    try {
        for (const file of files) {
            const upload = await processFile({ file, validation });
            uploaded.push(upload);
        }
        return uploaded;
    } catch (error) {
        await Promise.all(
            uploaded.map(path => unlink(resolve(path)))
        );
        throw error;
    }
};

const processFields = async ({ fields = {}, validation = [] }) => {
    const assets = [];
    try {
        for (const field of Object.keys(fields)) {
            const files = await processFiles({
                files: fields[field],
                validation
            });
            assets.push({ field, files });
        }

        return assets;

    } catch (error) {
        await Promise.allSettled(
            assets.flatMap(({ files }) =>
                files.map(path => unlink(resolve(path)))
            )
        );

        throw error;
    }
};

export const localFileUpload=({validation=[],maxSize=5}={})=>{
    const storage=multer.memoryStorage();
    function fileFilter(req,file,cb){
        if(validation.includes(file.mimetype)){
            cb(null,true)
        }else{
            cb(new Error("invalid file format"),false)
        }
    }
    return multer({fileFilter,storage,limits:{maxSize:maxSize*1024*1024}})
}
export const processMulterUpload = ({ validation = [] } = {}) => {
    return async (req, res, next) => {
        try {
            if (req.file) {
                const finalPath = await processFile({
                    file: req.file,
                    validation
                });
                req.finalPath = finalPath;
            } else if (Array.isArray(req.files)) {
                const finalPath = await processFiles({
                    files: req.files,
                    validation
                });
                req.finalPath = finalPath;
            } else if (req.files && typeof req.files === "object") {
                const finalPath = await processFields({
                    fields: req.files,
                    validation
                });
                req.finalPath = finalPath;
            }

            return next();

        } catch (error) {
            return next(error);
        }
    };
};