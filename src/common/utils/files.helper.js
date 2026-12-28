import { unlink } from "node:fs/promises";
import { resolve } from "node:path";

export const cleanupUploadedFiles = async (filesPaths = []) => {
    await Promise.allSettled(
        filesPaths.map(path =>
            unlink(resolve(process.cwd(), `.${path}`))
        )
    );
};

export const mergeHostToPath=(protocol,host,filesPaths=[])=>{
    if(filesPaths.length>1){
        return filesPaths?.map((path)=>`${protocol}://${host}${path}`)
    }
    return `${protocol}://${host}${filesPaths[0]}`
}