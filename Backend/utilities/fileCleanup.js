import fs from 'fs/promises';

export const cleanupUploadedFiles = async (files = []) => {

    //deletes files after a transaction fails to avoid unnecessary storage
    for (const file of files) {

        try {

            await fs.unlink(file.path);

        } catch (err) {

            //ignore missing file errors
            console.error(
                `Failed to delete file: ${file.path}`
            );
        }
    }
};

export const cleanupFilePaths = async (filePaths = []) => {

    //deletes old file paths after updating
    for (const path of filePaths) {

        try {

            //remove the leading slash
            const normalizedPath =
                path.replace(/^\//, '');

            await fs.unlink(normalizedPath);

        } catch (err) {

            console.error(
                `Failed to delete ${path}`
            );
        }
    }
};