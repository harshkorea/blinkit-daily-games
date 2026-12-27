# Daily Games

Independent portfolio concept by Harsh Chaurasiya. Seven browser activities. Progress stays in browser storage. Balloon Blast processes camera and microphone input locally after opt-in. Touch mode needs neither.

Use Node 22+ and run npm ci followed by npm run build. Serve dist over HTTPS or localhost and open the path in link.json with a trailing slash. The unlisted path is a bearer link. Keep this repository private. Anyone with the URL can access the games. Do not include dist, credentials or .vercel in commits.

Hand tracking uses MediaPipe Tasks Vision and Google's [float16 Hand Landmarker bundle](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). The build copies the package license and notices into the vision directory.