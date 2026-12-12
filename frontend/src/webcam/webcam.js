export async function setCameraStream(videoElement) {
  const mediaDevices = navigator.mediaDevices;
  if (!mediaDevices?.getUserMedia) {
    throw new Error("Camera access is not available in this browser.");
  }

  const stream = await mediaDevices.getUserMedia({ video: true });
  videoElement.srcObject = stream;
  return stream;
}

export function stopCameraStream(videoElement, stream = videoElement.srcObject) {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
  if (videoElement.srcObject === stream) {
    videoElement.srcObject = null;
  }
}
