import { readFile } from "fs/promises";

const readTextFile= async (filepath: string)=> {
    try {
        const content= await readFile(filepath, "utf-8");
        return content;
    } catch (error) {
        console.log("Error reading ", filepath, ".\n", error);
    }
};

export {readTextFile};