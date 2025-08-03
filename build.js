
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsPath = path.join(__dirname, 'docs', 'proyectos');
const outputPath = path.join(__dirname, 'docs', 'projects.json');

const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

function generateProjectsData(directory) {
    const dirents = fs.readdirSync(directory, { withFileTypes: true });
    const filesData = {};

    // First pass: map all files and find potential thumbnails
    for (const dirent of dirents) {
        const ext = path.extname(dirent.name).toLowerCase();
        const baseName = dirent.name.substring(0, dirent.name.length - ext.length);

        if (!filesData[baseName]) {
            filesData[baseName] = {};
        }

        if (imageExtensions.includes(ext)) {
            filesData[baseName].thumbnail = dirent.name;
        } else {
            filesData[baseName].file = dirent.name;
        }
        filesData[baseName].isDirectory = dirent.isDirectory();
    }

    const projects = [];
    for (const baseName in filesData) {
        const data = filesData[baseName];
        const direntName = data.file || data.thumbnail;
        if (!direntName) continue;

        const fullPath = path.join(directory, direntName);
        const relativePath = path.relative(path.join(__dirname, 'docs'), fullPath);
        const urlFriendlyPath = relativePath.replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/');

        if (data.isDirectory) {
            projects.push({
                name: direntName,
                type: 'folder',
                files: generateProjectsData(fullPath)
            });
        } else if (data.file) { // It's a non-image file
            let thumbnailUrl = null;
            if (data.thumbnail) {
                const thumbFullPath = path.join(directory, data.thumbnail);
                const thumbRelativePath = path.relative(path.join(__dirname, 'docs'), thumbFullPath);
                thumbnailUrl = thumbRelativePath.replace(/\\/g, '/').split('/').map(encodeURIComponent).join('/');
            }
            projects.push({
                name: data.file,
                type: 'file',
                path: urlFriendlyPath,
                thumbnailUrl: thumbnailUrl
            });
        }
        // We implicitly exclude thumbnail files from being listed on their own
    }

    return projects;
}

try {
    const projectsData = generateProjectsData(projectsPath);
    fs.writeFileSync(outputPath, JSON.stringify(projectsData, null, 2));
    console.log(`Successfully generated projects.json with thumbnail data at ${outputPath}`);
} catch (error) {
    console.error('Error generating projects data:', error);
}
