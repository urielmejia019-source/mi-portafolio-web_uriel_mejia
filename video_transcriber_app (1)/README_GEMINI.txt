# INSTRUCCIONES PARA GEMINI CLI

Este proyecto crea una WebApp en Flask para:

1. Subir un video (hasta 15 minutos)
2. Extraer el audio (ffmpeg)
3. Transcribirlo (Whisper)
4. Generar una voz IA tipo "Adam" (ElevenLabs)
5. Descargar el texto y el audio

## ¿Cómo usarlo?

1. Instala dependencias:
   pip install -r requirements.txt

2. Coloca tu API Key de ElevenLabs en app.py:
   ELEVENLABS_API_KEY = "TU_API_KEY_AQUÍ"

3. Ejecuta la app:
   python app.py

4. Abre en el navegador:
   http://localhost:5000

## ¿Qué puedes pedirle a Gemini CLI?

Ejemplo de prompt para crear funciones similares:

gemini run "Crea una función en Python con Flask que permita subir un video, extraer el audio con ffmpeg, transcribirlo con Whisper y convertirlo en audio MP3 con ElevenLabs"

