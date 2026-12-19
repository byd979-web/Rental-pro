@mediapipe/tasks-vision 1.4.0 (Apache-2.0) and selfie_segmenter.tflite (float16).
Used only to cut the background out of driver photos on the user's own device.
Changed on purpose: the usage log sender (flush) does nothing, so no data leaves the device.

deeplab_v3.tflite (float32, Apache-2.0, MediaPipe model zoo): used only on the device to cut the background out of car photos (classes car and bus).
