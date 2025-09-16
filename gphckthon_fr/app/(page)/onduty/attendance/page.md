// 'use client'
// import React, { useRef, useState, useEffect } from 'react'
// import * as faceapi from 'face-api.js'

// interface AttendanceData {
//     faceMask: Float32Array | null
//     geolocation: {
//         latitude: number
//         longitude: number
//     } | null
//     livenessTest: boolean
//     timestamp: string
// }

// const FaceAttendance = () => {
//     const videoRef = useRef<HTMLVideoElement>(null)
//     const canvasRef = useRef<HTMLCanvasElement>(null)
//     const [isScanning, setIsScanning] = useState(false)
//     const [status, setStatus] = useState<string>('')
//     const [showResult, setShowResult] = useState<'pass' | 'fail' | null>(null)
//     const [blinkCount, setBlinkCount] = useState(0)
//     const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null)
//     const [modelsLoaded, setModelsLoaded] = useState(false)
//     const [isLoading, setIsLoading] = useState(false)
//     const [permissionsGranted, setPermissionsGranted] = useState(false)
//     const [cameraPermission, setCameraPermission] = useState<boolean | null>(null)
//     const [locationPermission, setLocationPermission] = useState<boolean | null>(null)

//   // Load face-api models
//     useEffect(() => {
//         const loadModels = async () => {
//         setIsLoading(true)
//         try {
//             await Promise.all([
//             faceapi.nets.tinyFaceDetector.loadFromUri('/models/tiny_face_detector'),
//             faceapi.nets.faceLandmark68Net.loadFromUri('/models/face_landmark_68'),
//             faceapi.nets.faceRecognitionNet.loadFromUri('/models/face_recognition'),
//             ])
//             setModelsLoaded(true)
//         } catch (error) {
//             console.error('Failed to load models:', error)
//             setStatus('Failed to load face detection models')
//         }
//         setIsLoading(false)
//         }
//         loadModels()
//     }, [])

//     const requestPermissions = async () => {
//         setStatus('Requesting permissions...')
        
//         // Request camera permission
//         try {
//         const stream = await navigator.mediaDevices.getUserMedia({ 
//             video: { facingMode: 'user' }, 
//             audio: false 
//         })
//         // Stop the stream immediately as we're just checking permission
//         stream.getTracks().forEach(track => track.stop())
//         setCameraPermission(true)
//         } catch (error) {
//         setCameraPermission(false)
//         setStatus('Camera permission denied')
//         return
//         }

//         // Request location permission
//         try {
//         await new Promise<GeolocationPosition>((resolve, reject) => {
//             navigator.geolocation.getCurrentPosition(resolve, reject)
//         })
//         setLocationPermission(true)
//         } catch (error) {
//         setLocationPermission(false)
//         setStatus('Location permission denied')
//         return
//         }

//         // Both permissions granted
//         setPermissionsGranted(true)
//         setStatus('All permissions granted')
//     }

//     const startAttendance = async () => {
//         if (!modelsLoaded) {
//         setStatus('Models still loading, please wait...')
//         return
//         }

//         if (!permissionsGranted) {
//         setStatus('Please grant permissions first')
//         return
//         }

//         try {
//         const [stream, position] = await Promise.all([
//             navigator.mediaDevices.getUserMedia({ 
//             video: { facingMode: 'user', width: 640, height: 480 }, 
//             audio: false 
//             }),
//             new Promise<GeolocationPosition>((resolve, reject) => {
//             navigator.geolocation.getCurrentPosition(resolve, reject)
//             })
//         ])

//         if (videoRef.current) {
//             videoRef.current.srcObject = stream
//             setIsScanning(true)
//             setStatus('Please blink your eyes slowly 3 times')
//             setBlinkCount(0)
            
//             // Wait for video to be ready
//             videoRef.current.onloadedmetadata = () => {
//             detectBlinks(position)
//             }
//         }
//         } catch (error) {
//         setShowResult('fail')
//         setStatus('Failed to access camera or location')
//         }
//     }

//     const detectBlinks = async (position: GeolocationPosition) => {
//         if (!videoRef.current) return

//         let localBlinkCount = 0
//         let lastEyeState = true // true = eyes open
//         let frameCount = 0
        
//         // ADJUSTABLE METRICS - Modify these values to fine-tune blink detection
//         const EYE_CLOSED_THRESHOLD = 0.20  // Lower value = more sensitive (default: 0.21)
//         const MIN_FRAMES_CLOSED = 1        // Minimum frames eyes must be closed (default: 3)
//         const MIN_FRAMES_OPEN = 3          // Minimum frames between blinks (default: 5)
//         const DETECTION_INTERVAL = 10     // Detection frequency in ms (default: 100)
//         const TIMEOUT_DURATION = 30000     // Total timeout in ms (default: 15000)
        
//         let closedFrames = 0
//         let openFrames = 0
        
//         const interval = setInterval(async () => {
//         if (!videoRef.current || !canvasRef.current) return
        
//         frameCount++
        
//         try {
//             const detections = await faceapi
//             .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
//             .withFaceLandmarks()

//             if (detections) {
//                 // Draw face detection box on canvas
//                 const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight }
//                 faceapi.matchDimensions(canvasRef.current, displaySize)
//                 const resizedDetections = faceapi.resizeResults(detections, displaySize)
//                 console.log('Face detected with landmarksi at frame', resizedDetections)
//                 const ctx = canvasRef.current.getContext('2d')
//                 if (ctx) {
//                     ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
//                     faceapi.draw.drawFaceLandmarks(canvasRef.current, resizedDetections)
//                 }

//                 const landmarks = detections.landmarks
//                 const leftEye = landmarks.getLeftEye()
//                 const rightEye = landmarks.getRightEye()
                
//                 // Calculate Eye Aspect Ratio (EAR) for blink detection
//                 const leftEAR = getEyeAspectRatio(leftEye)
//                 const rightEAR = getEyeAspectRatio(rightEye)
//                 const avgEAR = (leftEAR + rightEAR) / 2
//                 const displacement = Math.abs(leftEAR - rightEAR)
                
//                 console.log(`Frame ${frameCount}: EAR = ${avgEAR.toFixed(3)}`) // Debug output

//                 const isEyesClosed = avgEAR < EYE_CLOSED_THRESHOLD

//                 if (isEyesClosed) {
//                     closedFrames++
//                     openFrames = 0
//                 } else {
//                     openFrames++
                    
//                     // Detect a complete blink
//                     if (closedFrames >= MIN_FRAMES_CLOSED && lastEyeState === false) {
//                     localBlinkCount++
//                     setBlinkCount(localBlinkCount)
//                     console.log(`Blink detected! Count: ${localBlinkCount}`)
//                     closedFrames = 0
                    
//                     if (localBlinkCount >= 3) {
//                         clearInterval(interval)
//                         await captureAttendance(position)
//                     }
//                     }
                    
//                     if (openFrames >= MIN_FRAMES_OPEN) {
//                     closedFrames = 0
//                     }
//                 }
                
//                 lastEyeState = !isEyesClosed
//             } else {
//             setStatus('Face not detected - please center your face')
//             }
//         } catch (error) {
//             console.error('Detection error:', error)
//         }
//         }, DETECTION_INTERVAL)

//         // Timeout handler
//         setTimeout(() => {
//         clearInterval(interval)
//         if (localBlinkCount < 3) {
//             setShowResult('fail')
//             setStatus('Liveness test failed - please try again')
//             stopCamera()
//         }
//         }, TIMEOUT_DURATION)
//     }

//     const getEyeAspectRatio = (eye: faceapi.Point[]) => {
//         // Calculate vertical distances
//         const v1 = euclideanDistance(eye[1], eye[5])
//         const v2 = euclideanDistance(eye[2], eye[4])
//         // Calculate horizontal distance
//         const h = euclideanDistance(eye[0], eye[3])
//         // Eye Aspect Ratio formula
//         return (v1 + v2) / (2.0 * h)
//     }

//     const euclideanDistance = (p1: faceapi.Point, p2: faceapi.Point) => {
//         return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2))
//     }

//     const captureAttendance = async (position: GeolocationPosition) => {
//         if (!videoRef.current) return

//         setStatus('Capturing biometric data...')
        
//         try {
//         const detection = await faceapi
//             .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
//             .withFaceLandmarks()
//             .withFaceDescriptor()

//         if (detection) {
//             const data: AttendanceData = {
//             faceMask: detection.descriptor as Float32Array, // Real 128-dimensional face descriptor
//             geolocation: {
//                 latitude: position.coords.latitude,
//                 longitude: position.coords.longitude
//             },
//             livenessTest: true,
//             timestamp: new Date().toISOString()
//             }
            
//             setAttendanceData(data)
//             setShowResult('pass')
//             setStatus('Attendance recorded successfully')
            
//             // Log the actual face descriptor
//             console.log('Face descriptor (128-dimensional):', detection.descriptor)
//             console.log('Geolocation:', data.geolocation)
//             console.log('Liveness test:', data.livenessTest)
//             console.log('Timestamp:', data.timestamp)
            
//             stopCamera()
//         } else {
//             setShowResult('fail')
//             setStatus('Failed to capture face data')
//             stopCamera()
//         }
//         } catch (error) {
//         console.error('Capture error:', error)
//         setShowResult('fail')
//         setStatus('Error capturing attendance')
//         stopCamera()
//         }
//     }

//     const stopCamera = () => {
//         if (videoRef.current?.srcObject) {
//         const stream = videoRef.current.srcObject as MediaStream
//         stream.getTracks().forEach(track => track.stop())
//         videoRef.current.srcObject = null
//         }
//         if (canvasRef.current) {
//         const ctx = canvasRef.current.getContext('2d')
//         ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
//         }
//         setIsScanning(false)
//     }

//     const resetAttendance = () => {
//         setShowResult(null)
//         setStatus('')
//         setBlinkCount(0)
//         setAttendanceData(null)
//     }

//     return (
//         <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
//         {/* Header */}
//         <div className="mb-8 text-center">
//             <h1 className="text-4xl font-bold text-white mb-2">Biometric Attendance System</h1>
//             <p className="text-slate-400">Secure face recognition with liveness detection</p>
//         </div>

//         {/* Permission Status */}
//         {(cameraPermission !== null || locationPermission !== null) && !permissionsGranted && (
//             <div className="mb-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
//             <div className="flex items-center space-x-6">
//                 <div className="flex items-center space-x-2">
//                 <div className={`w-3 h-3 rounded-full ${cameraPermission === true ? 'bg-green-500' : cameraPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
//                 <span className="text-slate-400 text-sm">Camera</span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                 <div className={`w-3 h-3 rounded-full ${locationPermission === true ? 'bg-green-500' : locationPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
//                 <span className="text-slate-400 text-sm">Location</span>
//                 </div>
//             </div>
//             </div>
//         )}

//         {/* Main Scanner Container */}
//         <div className="relative">
//             <div className="relative w-[480px] h-[360px] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
//             <video 
//                 ref={videoRef} 
//                 autoPlay 
//                 muted 
//                 playsInline
//                 className={`w-full h-full object-cover ${isScanning ? 'block' : 'hidden'}`}
//             />
//             <canvas
//                 ref={canvasRef}
//                 className="absolute top-0 left-0 w-full h-full pointer-events-none"
//             />
            
//             {!isScanning && !showResult && !isLoading && (
//                 <div className="flex flex-col items-center justify-center h-full">
//                 <div className="relative">
//                     <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
//                     <svg className="w-24 h-24 text-slate-600 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
//                     </svg>
//                 </div>
//                 <p className="text-slate-400 mt-6 text-lg">Ready for biometric scan</p>
//                 <div className="mt-4 space-y-2">
//                     {modelsLoaded && (
//                     <div className="flex items-center">
//                         <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
//                         <span className="text-green-400 text-sm">AI Models ready</span>
//                     </div>
//                     )}
//                     {permissionsGranted && (
//                     <div className="flex items-center">
//                         <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
//                         <span className="text-green-400 text-sm">Permissions granted</span>
//                     </div>
//                     )}
//                 </div>
//                 </div>
//             )}

//             {isLoading && (
//                 <div className="flex flex-col items-center justify-center h-full">
//                 <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//                 <p className="text-slate-400 mt-4">Loading AI models...</p>
//                 </div>
//             )}
            
//             {isScanning && (
//                 <div className="absolute inset-0 pointer-events-none">
//                 {/* Scanning overlay */}
//                 <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent"></div>
                
//                 {/* Face detection frame */}
//                 <svg className="absolute inset-0 w-full h-full">
//                     <rect
//                     x="25%"
//                     y="15%"
//                     width="50%"
//                     height="60%"
//                     fill="none"
//                     stroke="rgba(59, 130, 246, 0.5)"
//                     strokeWidth="2"
//                     strokeDasharray="10 5"
//                     className="animate-pulse"
//                     />
//                 </svg>
                
//                 {/* Status display */}
//                 <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900/90 to-transparent">
//                     <p className="text-white text-center font-medium">{status}</p>
//                     {blinkCount > 0 && (
//                     <div className="flex justify-center mt-2 space-x-2">
//                         {[1, 2, 3].map((i) => (
//                         <div
//                             key={i}
//                             className={`w-3 h-3 rounded-full transition-all duration-300 ${
//                             i <= blinkCount ? 'bg-green-500 scale-110' : 'bg-slate-600'
//                             }`}
//                         />
//                         ))}
//                     </div>
//                     )}
//                 </div>
//                 </div>
//             )}
//             </div>

//             {/* Scanner corners */}
//             <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-blue-500 rounded-tl-xl"></div>
//             <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-blue-500 rounded-tr-xl"></div>
//             <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-blue-500 rounded-bl-xl"></div>
//             <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-blue-500 rounded-br-xl"></div>
//         </div>

//         {/* Action Buttons */}
//         <div className="mt-8 flex space-x-4">
//             {/* Permission Button */}
//             {!permissionsGranted && modelsLoaded && !isScanning && !showResult && (
//             <button 
//                 onClick={requestPermissions}
//                 className="px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-amber-500/25 flex items-center space-x-2"
//             >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//                 <span>Grant Permissions</span>
//             </button>
//             )}

//             {/* Start Verification Button */}
//             {permissionsGranted && !isScanning && !showResult && modelsLoaded && (
//             <button 
//                 onClick={startAttendance} 
//                 className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25 flex items-center space-x-2"
//             >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
//                 </svg>
//                 <span>Start Verification</span>
//             </button>
//             )}
//         </div>

//         {/* Result Modal */}
//         {showResult && (
//             <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
//             <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl text-center transform transition-all duration-300 shadow-2xl max-w-md w-full mx-4">
//                 <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
//                 showResult === 'pass' ? 'bg-green-500/20' : 'bg-red-500/20'
//                 }`}>
//                 <svg className={`w-10 h-10 ${showResult === 'pass' ? 'text-green-500' : 'text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     {showResult === 'pass' ? (
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                     ) : (
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                     )}
//                 </svg>
//                 </div>
                
//                 <h2 className={`text-2xl font-bold mb-2 ${
//                 showResult === 'pass' ? 'text-green-500' : 'text-red-500'
//                 }`}>
//                 Verification {showResult === 'pass' ? 'Successful' : 'Failed'}
//                 </h2>
                
//                 <p className="text-slate-400 mb-6">{status}</p>
                
//                 {attendanceData && showResult === 'pass' && (
//                 <div className="text-left bg-slate-800/50 rounded-lg p-4 mb-6 text-sm">
//                     <div className="flex justify-between py-1">
//                     <span className="text-slate-500">Location:</span>
//                     <span className="text-slate-300">
//                         {attendanceData.geolocation?.latitude.toFixed(4)}, {attendanceData.geolocation?.longitude.toFixed(4)}
//                     </span>
//                     </div>
//                     <div className="flex justify-between py-1">
//                     <span className="text-slate-500">Time:</span>
//                     <span className="text-slate-300">
//                         {new Date(attendanceData.timestamp).toLocaleTimeString()}
//                     </span>
//                     </div>
//                     <div className="flex justify-between py-1">
//                     <span className="text-slate-500">Liveness:</span>
//                     <span className="text-green-400">Verified</span>
//                     </div>
//                 </div>
//                 )}
                
//                 <button 
//                 onClick={resetAttendance} 
//                 className="w-full px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors duration-200 border border-slate-600"
//                 >
//                 Close
//                 </button>
//             </div>
//             </div>
//         )}
//         </div>
//     )
// }

// export default FaceAttendance

'use client'
import React, { useRef, useState, useEffect } from 'react'
import * as faceapi from 'face-api.js'

// ADJUSTABLE PARAMETERS - Modify these values to fine-tune detection
const DETECTION_CONFIG = {
    SMILE_THRESHOLD: 0.5,           // Higher = bigger smile required (0-1)
    SMILE_DURATION_MS: 5000,        // Time to hold smile in milliseconds
    DETECTION_INTERVAL_MS: 100,     // How often to check for smile
    TIMEOUT_DURATION_MS: 30000,     // Total timeout before failure
    MIN_FACE_CONFIDENCE: 0.5,       // Minimum confidence for face detection
}

interface AttendanceData {
    faceMask: Float32Array | null
    geolocation: {
        latitude: number
        longitude: number
    } | null
    livenessTest: boolean
    timestamp: string
}

const FaceAttendance = () => {
    const videoRef = useRef<HTMLVideoElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isScanning, setIsScanning] = useState(false)
    const [status, setStatus] = useState<string>('')
    const [showResult, setShowResult] = useState<'pass' | 'fail' | null>(null)
    const [smileProgress, setSmileProgress] = useState(0)
    const [isSmiling, setIsSmiling] = useState(false)
    const [faceDetected, setFaceDetected] = useState(false)
    const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null)
    const [modelsLoaded, setModelsLoaded] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [permissionsGranted, setPermissionsGranted] = useState(false)
    const [cameraPermission, setCameraPermission] = useState<boolean | null>(null)
    const [locationPermission, setLocationPermission] = useState<boolean | null>(null)

    // Load face-api models
    useEffect(() => {
        const loadModels = async () => {
            setIsLoading(true)
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models/tiny_face_detector'),
                    faceapi.nets.faceLandmark68Net.loadFromUri('/models/face_landmark_68'),
                    faceapi.nets.faceRecognitionNet.loadFromUri('/models/face_recognition'),
                    faceapi.nets.faceExpressionNet.loadFromUri('/models/face_expression'),
                ])
                setModelsLoaded(true)
            } catch (error) {
                console.error('Failed to load models:', error)
                setStatus('Failed to load face detection models')
            }
            setIsLoading(false)
        }
        loadModels()
    }, [])

    const requestPermissions = async () => {
        setStatus('Requesting permissions...')
        
        // Request camera permission
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user' }, 
                audio: false 
            })
            // Stop the stream immediately as we're just checking permission
            stream.getTracks().forEach(track => track.stop())
            setCameraPermission(true)
        } catch (error) {
            setCameraPermission(false)
            setStatus('Camera permission denied')
            return
        }

        // Request location permission
        try {
            await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject)
            })
            setLocationPermission(true)
        } catch (error) {
            setLocationPermission(false)
            setStatus('Location permission denied')
            return
        }

        // Both permissions granted
        setPermissionsGranted(true)
        setStatus('All permissions granted')
    }

    const startAttendance = async () => {
        if (!modelsLoaded) {
            setStatus('Models still loading, please wait...')
            return
        }

        if (!permissionsGranted) {
            setStatus('Please grant permissions first')
            return
        }

        try {
            const [stream, position] = await Promise.all([
                navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'user', width: 640, height: 480 }, 
                    audio: false 
                }),
                new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject)
                })
            ])

            if (videoRef.current) {
                videoRef.current.srcObject = stream
                setIsScanning(true)
                setStatus('Please smile for 5 seconds')
                setSmileProgress(0)
                setIsSmiling(false)
                setFaceDetected(false)
                
                // Wait for video to be ready
                videoRef.current.onloadedmetadata = () => {
                    detectSmile(position)
                }
            }
        } catch (error) {
            setShowResult('fail')
            setStatus('Failed to access camera or location')
        }
    }

    const detectSmile = async (position: GeolocationPosition) => {
        if (!videoRef.current) return

        let smileStartTime: number | null = null
        let consecutiveNoFaceFrames = 0
        
        const interval = setInterval(async () => {
            if (!videoRef.current || !canvasRef.current) return
            
            try {
                const detections = await faceapi
                    .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                    .withFaceLandmarks()
                    .withFaceExpressions()

                if (detections && detections.detection.score > DETECTION_CONFIG.MIN_FACE_CONFIDENCE) {
                    consecutiveNoFaceFrames = 0
                    setFaceDetected(true)
                    
                    const video = videoRef.current
                    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
                        return // wait until dimensions are ready
                    }

                    // Draw face detection on canvas
                    const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight }
                    faceapi.matchDimensions(canvasRef.current, displaySize)
                    const resizedDetections = faceapi.resizeResults(detections, displaySize)
                    
                    const ctx = canvasRef.current.getContext('2d')
                    if (ctx) {
                        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
                        
                        // Draw face landmarks
                        faceapi.draw.drawFaceLandmarks(canvasRef.current, resizedDetections)
                        
                        // Draw detection box with "DETECTED" label
                        const box = resizedDetections.detection.box
                        ctx.strokeStyle = '#00ff00'
                        ctx.lineWidth = 2
                        ctx.strokeRect(box.x, box.y, box.width, box.height)
                        
                        // Draw "DETECTED" label
                        ctx.fillStyle = '#00ff00'
                        ctx.font = 'bold 16px Arial'
                        ctx.fillText('DETECTED', box.x, box.y - 5)
                    }
                    
                    // Check for smile
                    const expressions = detections.expressions
                    const smileScore = expressions.happy
                    
                    console.log(`Smile score: ${smileScore.toFixed(3)}`)
                    
                    if (smileScore >= DETECTION_CONFIG.SMILE_THRESHOLD) {
                        setIsSmiling(true)
                        
                        if (!smileStartTime) {
                            smileStartTime = Date.now()
                            setStatus('Keep smiling! Hold for 5 seconds...')
                        }
                        
                        const elapsedTime = Date.now() - smileStartTime
                        const progress = Math.min((elapsedTime / DETECTION_CONFIG.SMILE_DURATION_MS) * 100, 100)
                        setSmileProgress(progress)
                        
                        const remainingSeconds = Math.ceil((DETECTION_CONFIG.SMILE_DURATION_MS - elapsedTime) / 1000)
                        if (remainingSeconds > 0) {
                            setStatus(`Keep smiling! ${remainingSeconds} seconds remaining...`)
                        }
                        
                        if (elapsedTime >= DETECTION_CONFIG.SMILE_DURATION_MS) {
                            clearInterval(interval)
                            await captureAttendance(position)
                        }
                    } else {
                        setIsSmiling(false)
                        if (smileStartTime) {
                            // Reset if stopped smiling
                            smileStartTime = null
                            setSmileProgress(0)
                            setStatus('Please smile for 5 seconds (timer reset)')
                        } else {
                            setStatus('Please smile for 5 seconds')
                        }
                    }
                } else {
                    consecutiveNoFaceFrames++
                    
                    // Clear canvas when no face detected
                    const ctx = canvasRef.current?.getContext('2d')
                    if (ctx) {
                        ctx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height)
                    }
                    
                    if (consecutiveNoFaceFrames > 5) {
                        setFaceDetected(false)
                        setIsSmiling(false)
                        setSmileProgress(0)
                        smileStartTime = null
                        setStatus('Face not detected - please center your face')
                    }
                }
            } catch (error) {
                console.error('Detection error:', error)
            }
        }, DETECTION_CONFIG.DETECTION_INTERVAL_MS)

        // Timeout handler
        setTimeout(() => {
            clearInterval(interval)
            if (smileProgress < 100) {
                setShowResult('fail')
                setStatus('Liveness test failed - please try again')
                stopCamera()
            }
        }, DETECTION_CONFIG.TIMEOUT_DURATION_MS)
    }

    const captureAttendance = async (position: GeolocationPosition) => {
        if (!videoRef.current) return

        setStatus('Capturing biometric data...')
        
        try {
            const detection = await faceapi
                .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor()

            if (detection) {
                const data: AttendanceData = {
                    faceMask: detection.descriptor as Float32Array,
                    geolocation: {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    },
                    livenessTest: true,
                    timestamp: new Date().toISOString()
                }
                
                setAttendanceData(data)
                setShowResult('pass')
                setStatus('Attendance recorded successfully')
                
                console.log('Face descriptor:', detection.descriptor)
                console.log('Geolocation:', data.geolocation)
                console.log('Liveness test:', data.livenessTest)
                console.log('Timestamp:', data.timestamp)
                
                stopCamera()
            } else {
                setShowResult('fail')
                setStatus('Failed to capture face data')
                stopCamera()
            }
        } catch (error) {
            console.error('Capture error:', error)
            setShowResult('fail')
            setStatus('Error capturing attendance')
            stopCamera()
        }
    }

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream
            stream.getTracks().forEach(track => track.stop())
            videoRef.current.srcObject = null
        }
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d')
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
        }
        setIsScanning(false)
        setFaceDetected(false)
        setIsSmiling(false)
    }

    const resetAttendance = () => {
        setShowResult(null)
        setStatus('')
        setSmileProgress(0)
        setAttendanceData(null)
        setFaceDetected(false)
        setIsSmiling(false)
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
            {/* Header */}
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold text-white mb-2">Biometric Attendance System</h1>
                <p className="text-slate-400">Secure face recognition with liveness detection</p>
            </div>

            {/* Permission Status */}
            {(cameraPermission !== null || locationPermission !== null) && !permissionsGranted && (
                <div className="mb-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${cameraPermission === true ? 'bg-green-500' : cameraPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                            <span className="text-slate-400 text-sm">Camera</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${locationPermission === true ? 'bg-green-500' : locationPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                            <span className="text-slate-400 text-sm">Location</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Scanner Container */}
            <div className="relative">
                <div className="relative w-[480px] h-[360px] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        playsInline
                        className={`w-full h-full object-cover ${isScanning ? 'block' : 'hidden'}`}
                    />
                    <canvas
                        ref={canvasRef}
                        className="absolute top-0 left-0 w-full h-full pointer-events-none"
                    />
                    
                    {!isScanning && !showResult && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <div className="relative">
                                <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
                                <svg className="w-24 h-24 text-slate-600 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </div>
                            <p className="text-slate-400 mt-6 text-lg">Ready for biometric scan</p>
                            <div className="mt-4 space-y-2">
                                {modelsLoaded && (
                                    <div className="flex items-center">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                                        <span className="text-green-400 text-sm">AI Models ready</span>
                                    </div>
                                )}
                                {permissionsGranted && (
                                    <div className="flex items-center">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                                        <span className="text-green-400 text-sm">Permissions granted</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-slate-400 mt-4">Loading AI models...</p>
                        </div>
                    )}
                    
                    {isScanning && (
                        <div className="absolute inset-0 pointer-events-none">
                            {/* Scanning overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent"></div>
                            
                            {/* Face detection frame */}
                            <svg className="absolute inset-0 w-full h-full">
                                <rect
                                    x="25%"
                                    y="15%"
                                    width="50%"
                                    height="60%"
                                    fill="none"
                                    stroke={faceDetected ? "rgba(34, 197, 94, 0.5)" : "rgba(59, 130, 246, 0.5)"}
                                    strokeWidth="2"
                                    strokeDasharray={faceDetected ? "0" : "10 5"}
                                    className="animate-pulse"
                                />
                            </svg>
                            
                            {/* Status display */}
                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900/90 to-transparent">
                                <p className="text-white text-center font-medium mb-2">{status}</p>
                                
                                {/* Face detection indicator */}
                                <div className="flex justify-center mb-3">
                                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        faceDetected ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                        {faceDetected ? '✓ Face Detected' : '⚠ Position your face'}
                                    </div>
                                </div>
                                
                                {/* Smile progress bar */}
                                {faceDetected && (
                                    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                                        <div 
                                            className={`h-full transition-all duration-300 ${
                                                isSmiling ? 'bg-green-500' : 'bg-slate-600'
                                            }`}
                                            style={{ width: `${smileProgress}%` }}
                                        />
                                    </div>
                                )}
                                
                                {/* Smile indicator */}
                                {faceDetected && (
                                    <div className="flex justify-center mt-2">
                                        <div className={`text-2xl transition-all duration-200 ${
                                            isSmiling ? 'scale-110' : 'scale-100 grayscale'
                                        }`}>
                                            😊
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Scanner corners */}
                <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-blue-500 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-blue-500 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-blue-500 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-blue-500 rounded-br-xl"></div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex space-x-4">
                {/* Permission Button */}
                {!permissionsGranted && modelsLoaded && !isScanning && !showResult && (
                    <button 
                        onClick={requestPermissions}
                        className="px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-amber-500/25 flex items-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Grant Permissions</span>
                    </button>
                )}

                {/* Start Verification Button */}
                {permissionsGranted && !isScanning && !showResult && modelsLoaded && (
                    <button 
                        onClick={startAttendance} 
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25 flex items-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>Start Verification</span>
                    </button>
                )}
            </div>

            {/* Result Modal */}
            {showResult && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
                    <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl text-center transform transition-all duration-300 shadow-2xl max-w-md w-full mx-4">
                        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
                            showResult === 'pass' ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                            <svg className={`w-10 h-10 ${showResult === 'pass' ? 'text-green-500' : 'text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {showResult === 'pass' ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                )}
                            </svg>
                        </div>
                        
                        <h2 className={`text-2xl font-bold mb-2 ${
                            showResult === 'pass' ? 'text-green-500' : 'text-red-500'
                        }`}>
                            Verification {showResult === 'pass' ? 'Successful' : 'Failed'}
                        </h2>
                        
                        <p className="text-slate-400 mb-6">{status}</p>
                        
                        {attendanceData && showResult === 'pass' && (
                            <div className="text-left bg-slate-800/50 rounded-lg p-4 mb-6 text-sm">
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-500">Location:</span>
                                    <span className="text-slate-300">
                                        {attendanceData.geolocation?.latitude.toFixed(4)}, {attendanceData.geolocation?.longitude.toFixed(4)}
                                    </span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-500">Time:</span>
                                    <span className="text-slate-300">
                                        {new Date(attendanceData.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-500">Liveness:</span>
                                    <span className="text-green-400">Verified (Smile)</span>
                                </div>
                            </div>
                        )}
                        
                        <button 
                            onClick={resetAttendance} 
                            className="w-full px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors duration-200 border border-slate-600"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default FaceAttendance