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
    const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null)
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)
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
    const [isMobile, setIsMobile] = useState(false)

    // Detect mobile device
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth <= 768)
        }
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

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

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (detectionIntervalRef.current) {
                clearInterval(detectionIntervalRef.current)
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
            stopCamera()
        }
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
            const constraints = {
                video: { 
                    facingMode: 'user',
                    width: isMobile ? { ideal: 320 } : { ideal: 640 },
                    height: isMobile ? { ideal: 240 } : { ideal: 480 }
                }, 
                audio: false 
            }

            const [stream, position] = await Promise.all([
                navigator.mediaDevices.getUserMedia(constraints),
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
        let hasCompleted = false
        
        detectionIntervalRef.current = setInterval(async () => {
            if (!videoRef.current || !canvasRef.current || hasCompleted) return
            
            try {
                const detections = await faceapi
                    .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                    .withFaceLandmarks()
                    .withFaceExpressions()

                if (detections && detections.detection.score > DETECTION_CONFIG.MIN_FACE_CONFIDENCE) {
                    consecutiveNoFaceFrames = 0
                    setFaceDetected(true)
                    
                    // Draw face detection box on canvas
                    const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight }
                    faceapi.matchDimensions(canvasRef.current, displaySize)

                    // Draw face detection on canvas
                    // const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight }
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
                        
                        // Draw "DETECTED" label with responsive font size
                        ctx.fillStyle = '#00ff00'
                        ctx.font = `bold ${isMobile ? '12px' : '16px'} Arial`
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
                        
                        if (elapsedTime >= DETECTION_CONFIG.SMILE_DURATION_MS && !hasCompleted) {
                            hasCompleted = true
                            if (detectionIntervalRef.current) {
                                clearInterval(detectionIntervalRef.current)
                                detectionIntervalRef.current = null
                            }
                            if (timeoutRef.current) {
                                clearTimeout(timeoutRef.current)
                                timeoutRef.current = null
                            }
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
        timeoutRef.current = setTimeout(() => {
            if (!hasCompleted) {
                if (detectionIntervalRef.current) {
                    clearInterval(detectionIntervalRef.current)
                    detectionIntervalRef.current = null
                }
                if (smileProgress < 100) {
                    setShowResult('fail')
                    setStatus('Liveness test failed - please try again')
                    stopCamera()
                }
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
        if (detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current)
            detectionIntervalRef.current = null
        }
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
            timeoutRef.current = null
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
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 px-4 py-6">
            {/* Header */}
            <div className="mb-6 md:mb-8 text-center">
                <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">Biometric Attendance System</h1>
                <p className="text-sm md:text-base text-slate-400">Secure face recognition with liveness detection</p>
            </div>

            {/* Permission Status */}
            {(cameraPermission !== null || locationPermission !== null) && !permissionsGranted && (
                <div className="mb-4 md:mb-6 p-3 md:p-4 bg-slate-800 rounded-lg border border-slate-700 w-full max-w-sm">
                    <div className="flex items-center justify-center space-x-4 md:space-x-6">
                        <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${cameraPermission === true ? 'bg-green-500' : cameraPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                            <span className="text-slate-400 text-xs md:text-sm">Camera</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${locationPermission === true ? 'bg-green-500' : locationPermission === false ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                            <span className="text-slate-400 text-xs md:text-sm">Location</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Scanner Container */}
            <div className="relative w-full max-w-[480px]">
                <div className={`relative ${isMobile ? 'w-full aspect-[4/3]' : 'w-[480px] h-[360px]'} bg-slate-950 rounded-xl md:rounded-2xl overflow-hidden shadow-2xl border border-slate-700`}>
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
                        <div className="flex flex-col items-center justify-center h-full p-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
                                <svg className="w-16 h-16 md:w-24 md:h-24 text-slate-600 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </div>
                            <p className="text-slate-400 mt-4 md:mt-6 text-base md:text-lg">Ready for biometric scan</p>
                            <div className="mt-3 md:mt-4 space-y-2">
                                {modelsLoaded && (
                                    <div className="flex items-center">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                                        <span className="text-green-400 text-xs md:text-sm">AI Models ready</span>
                                    </div>
                                )}
                                {permissionsGranted && (
                                    <div className="flex items-center">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                                        <span className="text-green-400 text-xs md:text-sm">Permissions granted</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-slate-400 mt-4 text-sm md:text-base">Loading AI models...</p>
                        </div>
                    )}
                    
                    {isScanning && (
                        <div className="absolute inset-0 pointer-events-none">
                            {/* Scanning overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent"></div>
                            
                            {/* Face detection frame */}
                            <svg className="absolute inset-0 w-full h-full">
                                <rect
                                    x="20%"
                                    y="15%"
                                    width="60%"
                                    height="60%"
                                    fill="none"
                                    stroke={faceDetected ? "rgba(34, 197, 94, 0.5)" : "rgba(59, 130, 246, 0.5)"}
                                    strokeWidth="2"
                                    strokeDasharray={faceDetected ? "0" : "10 5"}
                                    className="animate-pulse"
                                />
                            </svg>
                            
                            {/* Status display */}
                            <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-slate-900/90 to-transparent">
                                <p className="text-white text-center font-medium text-sm md:text-base mb-2">{status}</p>
                                
                                {/* Face detection indicator */}
                                <div className="flex justify-center mb-2 md:mb-3">
                                    <div className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold ${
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
                                        <div className={`text-xl md:text-2xl transition-all duration-200 ${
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
                <div className="absolute top-0 left-0 w-12 h-12 md:w-16 md:h-16 border-t-2 border-l-2 border-blue-500 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-12 h-12 md:w-16 md:h-16 border-t-2 border-r-2 border-blue-500 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-12 h-12 md:w-16 md:h-16 border-b-2 border-l-2 border-blue-500 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-12 h-12 md:w-16 md:h-16 border-b-2 border-r-2 border-blue-500 rounded-br-xl"></div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 md:mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 w-full max-w-sm justify-center">
                {/* Permission Button */}
                {!permissionsGranted && modelsLoaded && !isScanning && !showResult && (
                    <button 
                        onClick={requestPermissions}
                        className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-amber-500/25 flex items-center justify-center space-x-2 text-sm md:text-base"
                    >
                        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Grant Permissions</span>
                    </button>
                )}

                {/* Start Verification Button */}
                {permissionsGranted && !isScanning && !showResult && modelsLoaded && (
                    <button 
                        onClick={startAttendance} 
                        className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25 flex items-center justify-center space-x-2 text-sm md:text-base"
                    >
                        <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>Start Verification</span>
                    </button>
                )}
            </div>

            {/* Result Modal */}
            {showResult && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4">
                    <div className="bg-slate-900 border border-slate-700 p-6 md:p-8 rounded-xl md:rounded-2xl text-center transform transition-all duration-300 shadow-2xl max-w-md w-full">
                        <div className={`inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full mb-4 ${
                            showResult === 'pass' ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                            <svg className={`w-8 h-8 md:w-10 md:h-10 ${showResult === 'pass' ? 'text-green-500' : 'text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {showResult === 'pass' ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                )}
                            </svg>
                        </div>
                        
                        <h2 className={`text-xl md:text-2xl font-bold mb-2 ${
                            showResult === 'pass' ? 'text-green-500' : 'text-red-500'
                        }`}>
                            Verification {showResult === 'pass' ? 'Successful' : 'Failed'}
                        </h2>
                        
                        <p className="text-slate-400 mb-4 md:mb-6 text-sm md:text-base">{status}</p>
                        
                        {attendanceData && showResult === 'pass' && (
                            <div className="text-left bg-slate-800/50 rounded-lg p-3 md:p-4 mb-4 md:mb-6 text-xs md:text-sm">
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
                            className="w-full px-6 py-2.5 md:py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors duration-200 border border-slate-600 text-sm md:text-base"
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