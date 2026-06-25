let video;
let pose;
let camera;
let isModelLoaded = false;
let modelLoadedTime = 0;

function setup() {
    // Make the canvas as big as the window allows, keeping the video's 4:3 shape
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    createCanvas(640 * scaleFactor, 480 * scaleFactor);
    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();

    // Setup MediaPipe Pose
    pose = new Pose({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        }
    });
    pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    pose.onResults(onPoseResults);

    // Use MediaPipe's Camera Utils to handle the video feed
    camera = new Camera(video.elt, {
        onFrame: async () => {
            await pose.send({ image: video.elt });
        },
        width: 640,
        height: 480
    });
    
    // Start camera and set model as loaded after a short delay (simulating load time)
    camera.start();
    setTimeout(() => {
        isModelLoaded = true;
        modelLoadedTime = millis();
    }, 2000); // Wait 2 seconds to simulate model loading
}

function draw() {
    // Mirror the entire canvas
    push(); // Save the current drawing state
    translate(width, 0); // Move the entire canvas to the right by its width
    scale(-1, 1); // Flip the canvas horizontally

    // Draw the mirrored video feed
    image(video, 0, 0, width, height);

    // Draw pose landmarks
    drawPoseLandmarks();

    pop(); // Restore the original drawing state
    
    // Display loading text (not mirrored)
    if (!isModelLoaded) {
        fill(255);
        noStroke();
        textSize(24);
        textAlign(CENTER, CENTER);
        text("Model loading...", width/2, 30);
    } else if (millis() - modelLoadedTime < 3000) {
        fill(255);
        noStroke();
        textSize(18);
        textAlign(CENTER, CENTER);
        text("Model loaded", width/2, 30);
    }
}

let poseResults = null;

function onPoseResults(results) {
    poseResults = results.poseLandmarks;
}

function drawPoseLandmarks() {
    if (poseResults && poseResults.length > 0) {
        // Draw skeleton connections first
        drawSkeleton();
        
        // Draw all pose landmarks
        for (let i = 0; i < poseResults.length; i++) {
            const landmark = poseResults[i];
            let x = landmark.x * width;
            let y = landmark.y * height;
            
            // Only draw visible landmarks (visibility > 0.5)
            if (landmark.visibility > 0.5) {
                // Draw a filled circle at each landmark (30% bigger)
                fill(255);
                stroke(0);
                strokeWeight(1);
                ellipse(x, y, 19.5, 19.5); // 15 * 1.3 = 19.5
                
                // Draw the landmark number (not mirrored) in black on top of the circle (30% bigger)
                push();
                translate(width, 0);
                scale(-1, 1);
                fill(0);
                noStroke();
                textSize(13); // 10 * 1.3 = 13
                textAlign(CENTER, CENTER);
                text(i.toString(), width - x, y);
                pop();
            }
        }
    }
}

function drawSkeleton() {
    // Define pose connections (MediaPipe pose landmark indices)
    const connections = [
        // Face
        [0, 1], [1, 2], [2, 3], [3, 7],
        [0, 4], [4, 5], [5, 6], [6, 8],
        
        // Torso
        [9, 10],
        
        // Left arm
        [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
        
        // Right arm  
        [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
        
        // Torso connections
        [11, 12], [11, 23], [12, 24], [23, 24],
        
        // Left leg
        [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
        
        // Right leg
        [24, 26], [26, 28], [28, 30], [28, 32], [30, 32]
    ];
    
    stroke(255);
    strokeWeight(2);
    
    for (let connection of connections) {
        const [start, end] = connection;
        if (start < poseResults.length && end < poseResults.length) {
            const startLandmark = poseResults[start];
            const endLandmark = poseResults[end];
            
            // Only draw if both landmarks are visible
            if (startLandmark.visibility > 0.5 && endLandmark.visibility > 0.5) {
                let x1 = startLandmark.x * width;
                let y1 = startLandmark.y * height;
                let x2 = endLandmark.x * width;
                let y2 = endLandmark.y * height;
                
                line(x1, y1, x2, y2);
            }
        }
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
