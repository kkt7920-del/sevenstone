# 얼굴 특징점 찾기 (사진과 3D 화면 양쪽)
import numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
_d=None
def find(rgb):
    global _d
    if _d is None: _d=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path='/tmp/mpm/face_landmarker.task'),num_faces=1,min_face_detection_confidence=.2,min_face_presence_confidence=.2))
    r=_d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(rgb.astype(np.uint8)))); 
    if not r.face_landmarks: return None
    H,W=rgb.shape[:2]; return np.array([(p.x*W,p.y*H) for p in r.face_landmarks[0]])
