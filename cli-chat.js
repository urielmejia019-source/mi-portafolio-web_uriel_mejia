import dotenv from 'dotenv';
import fetch from 'node-fetch';
import readline from 'readline';
import fs from 'fs';
import { format } from 'date-fns';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const logFile = 'chat_historial.txt';

function guardarHistorial(usuario, respuesta) {
  const timestamp = format(new Date(), "yyyy-MM-dd HH:mm:ss");
  const entrada = `${timestamp} - Tú: ${usuario}\n${timestamp} - ChatGPT: ${respuesta}\n\n`;
  fs.appendFileSync(logFile, entrada, 'utf8');
}

async function preguntar() {
  rl.question('Tú: ', async (mensaje) => {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: mensaje }]
        })
      });

      const data = await response.json();
      const respuesta = data.choices[0].message.content;
      console.log("ChatGPT:", respuesta);
      guardarHistorial(mensaje, respuesta);
    } catch (error) {
      console.error("Error al conectar con la API:", error.message);
    }

    preguntar(); // vuelve a preguntar
  });
}

preguntar();
