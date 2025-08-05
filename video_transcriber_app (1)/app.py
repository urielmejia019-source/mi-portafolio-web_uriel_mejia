from flask import Flask, render_template, request, send_from_directory
import os
import subprocess
import whisper
import requests

app = Flask(__name__)
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'static'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

ELEVENLABS_API_KEY = "sk_daf9bbfb80acba96bf0afa2e3dcf4c523768d2da511045ce"
VOICE_ID = "EXAVITQu4vr4xnSDxMaL"  # Adam (por defecto)

@app.route('/', methods=['GET', 'POST'])
def index():
    transcript = ""
    audio_file = ""
    if request.method == 'POST':
        video = request.files['video']
        if video:
            filename = video.filename
            path_video = os.path.join(UPLOAD_FOLDER, filename)
            video.save(path_video)

            audio_path = os.path.join(OUTPUT_FOLDER, 'audio.wav')
            subprocess.call(['ffmpeg', '-i', path_video, '-ar', '16000', '-ac', '1', audio_path, '-y'])

            model = whisper.load_model("base")
            result = model.transcribe(audio_path)
            transcript = result['text']

            transcript_path = os.path.join(OUTPUT_FOLDER, 'transcript.txt')
            with open(transcript_path, 'w') as f:
                f.write(transcript)

            voice_output_path = os.path.join(OUTPUT_FOLDER, 'voice.mp3')
            headers = {
                "xi-api-key": ELEVENLABS_API_KEY,
                "Content-Type": "application/json"
            }
            payload = {
                "text": transcript,
                "voice_settings": {
                    "stability": 0.5,
                    "similarity_boost": 0.75
                }
            }
            response = requests.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}",
                headers=headers,
                json=payload
            )
            with open(voice_output_path, 'wb') as out:
                out.write(response.content)

            audio_file = 'voice.mp3'

    return render_template('index.html', transcript=transcript, audio_file=audio_file)


@app.route('/download/<filename>')
def download(filename):
    return send_from_directory(OUTPUT_FOLDER, filename, as_attachment=True)


if __name__ == '__main__':
    app.run(debug=True)
