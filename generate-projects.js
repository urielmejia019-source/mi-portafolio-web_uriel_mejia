import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsPath = path.join(__dirname, 'portafolio-showcase');
const outputPath = path.join(__dirname, 'docs', 'index.html');

let htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Proyectos</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>
    <header>
        <h1>Mis Proyectos</h1>
        <nav>
            <a href="index.html">Inicio</a>
            <a href="sobre-mi.html">Sobre Mí</a>
            <a href="proyectos.html">Proyectos</a>
            <a href="contacto.html">Contacto</a>
        </nav>
    </header>
    <main>
`;

fs.readdirSync(projectsPath).forEach(project => {
    const projectDir = path.join(projectsPath, project);
    if (fs.statSync(projectDir).isDirectory()) {
        htmlContent += `
        <section class="proyecto">
            <h2>${project.replace(/_/g, ' ')}</h2>
        `;

        fs.readdirSync(projectDir).forEach(file => {
            // Corregir la ruta para que sea relativa a la carpeta 'public'
            const relativeFilePath = path.join('..', 'portafolio-showcase', project, file).replace(/\\/g, '/');
            
            if (/".(jpg|jpeg|png|gif)$/i.test(file)) {
                htmlContent += `<img src="${relativeFilePath}" alt="${file}" style="max-width: 100%; height: auto;">
`;
            } else if (/".(mp4|webm|ogg)$/i.test(file)) {
                htmlContent += `<video controls src="${relativeFilePath}" style="max-width: 100%; height: auto;"></video>
`;
            } else if (/".(pdf)$/i.test(file)) {
                htmlContent += `<a href="${relativeFilePath}" target="_blank">Ver PDF: ${file}</a>
`;
            }
        });

        htmlContent += `</section>
`;
    }
});

htmlContent += `
    </main>
    <footer>
        <p>&copy; 2023 Tu Nombre</p>
    </footer>
</body>
</html>`;

fs.writeFileSync(outputPath, htmlContent);

console.log('La página de proyectos ha sido generada exitosamente en public/proyectos.html');