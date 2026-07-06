from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import onnxruntime as ort
import numpy as np
from PIL import Image
import io
import os

app = FastAPI(title="Cassava Diagnostic API")

# Update this to your deployed Next.js URL after you host it (e.g., Vercel)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Models
try:
    triage_session = ort.InferenceSession("triage.onnx")
    specialist_session = ort.InferenceSession("specialist.onnx")
except Exception as e:
    print(f"Model Load Error: {e}")

IMG_SIZE = (300, 300)
CLASS_NAMES = ['Healthy', 'Mild CMD', 'Moderate CMD', 'Severe CMD']

def preprocess(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize(IMG_SIZE)
    return np.expand_dims(np.array(img).astype(np.float32), axis=0) / 255.0

@app.post("/predict")
async def predict_disease(file: UploadFile = File(...)):
    try:
        tensor_img = preprocess(await file.read())
        
        # Stage 1: Triage
        input_t = triage_session.get_inputs()[0].name
        is_sick = triage_session.run(None, {input_t: tensor_img})[0][0][0]

        if is_sick < 0.5:
            return {"grade": "Healthy", "confidence": float(1.0 - is_sick), "recommendation": "No intervention required."}

        # Stage 2: Specialist
        input_s = specialist_session.get_inputs()[0].name
        probs = specialist_session.run(None, {input_s: tensor_img})[0][0]
        idx = int(np.argmax(probs) + 1)
        
        return {
            "grade": CLASS_NAMES[idx],
            "confidence": float(np.max(probs)),
            "recommendation": "Prune affected leaves immediately." if idx < 3 else "Remove entire plant."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))