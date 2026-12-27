# Daily Games

Independent portfolio concept by Harsh Chaurasiya. Seven browser activities. Progress stays in browser storage. Balloon Blast processes camera video locally after opt-in. Point with one index finger to pop balloons or sweep an open palm to wipe. Touch mode needs no camera.

Use Node 22+ and run npm ci followed by npm run build. Serve dist over HTTPS or localhost and open the path in link.json with a trailing slash. GitHub Pages serves the contents of that folder at the public project URL. Do not include dist, credentials or .vercel in commits.

Hand tracking uses MediaPipe Tasks Vision and Google's [float16 Hand Landmarker bundle](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). The build copies the package license and notices into the vision directory.
Optional fingertip mode uses local camera tracking. Pinch to select, hold to drag and double pinch cards or Sudoku cells and digits. Drawing audio uses the supplied Freesound Community recording Writing with Pencil Energetic (71546).
