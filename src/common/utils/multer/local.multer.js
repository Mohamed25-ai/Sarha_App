import { randomUUID } from "crypto";
import { fileTypeFromBuffer } from "file-type";
import { unlink, mkdir, writeFile } from "fs/promises";
import multer from "multer";
import { resolve } from "path";
export const MULTER_VALIDATIONS = {
    image: ['image/png', 'image/jpeg', 'image/jpg']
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
    const uniquePath = `assets${customPath}/${randomUUID()}.${result.ext}`;
    await writeFile(resolve(process.cwd(),`${uniquePath}`), file.buffer);
    return "/"+uniquePath;
};

const processFiles = async ({ files, validation = [],customPath }) => {
    const uploaded = [];
    try {
        for (const file of files) {
            const upload = await processFile({ file, validation,customPath });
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

const processFields = async ({ fields = {},customPath, validation = [] }) => {
    const assets = [];
    try {
        for (const field of Object.keys(fields)) {
            const files = await processFiles({
                files: fields[field],
                validation,
                customPath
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


export const processMulterUpload =async ({ req,customPath,validation=[] } = {}) => {
    try {
        if (req.file) {
            const finalPath = await processFile({
                file: req.file,
                validation,
                customPath
            });
            req.finalPath = finalPath;
        } else if (Array.isArray(req.files)) {
            const finalPath = await processFiles({
                files: req.files,
                validation,
                customPath
            });
            req.finalPaths = finalPath;
        } else if (req.files && typeof req.files === "object") {
            const finalPath = await processFields({
                fields: req.files,
                validation,
                customPath
            });
            req.finalPaths = finalPath;
        }
    } catch (error) {
        throw new Error(error.message,{cause:{status:400}});
    }
};