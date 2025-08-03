
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsPath = path.join(__dirname, 'portafolio_web', 'proyectos');
const outputPath = path.join(__dirname, 'portafolio_web', 'projects.json');

function generateProjectsData(directory) {
  const dirents = fs.readdirSync(directory, { withFileTypes: true });
  const projects = dirents.map(dirent => {
    const fullPath = path.join(directory, dirent.name);
    if (dirent.isDirectory()) {
      return {
        name: dirent.name,
        type: 'folder',
        files: generateProjectsData(fullPath) // Recursively get files in subdirectories
      };
    } else {
      return {
        name: dirent.name,
        type: 'file',
        path: path.relative(path.join(__dirname, 'portafolio_web'), fullPath).replace(/\\/g, '/')
      };
    }
  });
  return projects;
}

try {
  const projectsData = generateProjectsData(projectsPath);
  fs.writeFileSync(outputPath, JSON.stringify(projectsData, null, 2));
  console.log(`Successfully generated projects.json at ${outputPath}`);
} catch (error) {
  console.error('Error generating projects data:', error);
}
