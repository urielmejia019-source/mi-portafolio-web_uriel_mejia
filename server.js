import 'dotenv/config';
import express from 'express';
import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Servir archivos estáticos desde el directorio 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint de la API para obtener la lista de proyectos
app.get('/api/projects', (req, res) => {
  const projectsPath = path.join(__dirname, 'public', 'proyectos');

  fs.readdir(projectsPath, { withFileTypes: true }, (err, dirents) => {
    if (err) {
      console.error('Error al leer el directorio de proyectos:', err);
      return res.status(500).json({ error: 'Error al leer el directorio de proyectos' });
    }

    const projects = dirents.map(dirent => {
      const projectPath = path.join(projectsPath, dirent.name);
      if (dirent.isDirectory()) {
        try {
          const files = fs.readdirSync(projectPath).map(file => {
            return {
              name: file,
              path: `proyectos/${dirent.name}/${file}`
            };
          });
          return {
            name: dirent.name,
            type: 'folder',
            files: files
          };
        } catch (e) {
          console.error(`No se pudo leer el directorio: ${projectPath}`, e);
          return { name: dirent.name, type: 'folder', files: [] };
        }
      } else {
        return {
          name: dirent.name,
          type: 'file',
          path: `proyectos/${dirent.name}`
        };
      }
    });
    res.json(projects);
  });
});

// API de chatbot existente - se mantiene por compatibilidad
app.post('/api/chat', async (req, res) => {
  const userMessage = req.body.message;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: userMessage }]
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Error de la API de OpenAI:', response.status, errorBody);
      throw new Error(`Error de la API de OpenAI: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
      res.json({ reply: data.choices[0].message.content });
    } else {
      res.json({ reply: "No se recibió respuesta de la IA." });
    }
  } catch (error) {
    console.error('Error al llamar a la API de OpenAI:', error);
    res.status(500).json({ error: 'No se pudo obtener respuesta de la IA' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Tu portafolio está disponible en http://localhost:${PORT}/index.html`);
});
