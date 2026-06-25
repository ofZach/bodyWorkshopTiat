let video;
let hands;
let camera;
let isModelLoaded = false;
let modelLoadedTime = 0;

// Reference for MediaPipe hand landmarks:
// 0: Wrist
// 1-4: Thumb (1 is closest to wrist, 4 is tip)
// 5-8: Index finger (5 is closest to wrist, 8 is tip)
// 9-12: Middle finger (9 is closest to wrist, 12 is tip)
// 13-16: Ring finger (13 is closest to wrist, 16 is tip)
// 17-20: Pinky finger (17 is closest to wrist, 20 is tip)

// Landmarks for palm calculation
const PALM_LANDMARKS = [0, 1, 5, 9, 13, 17]; // Wrist and base of each finger
const THUMB_TIP = 4;
const INDEX_TIP = 8;

function setup() {
    // Make the canvas as big as the window allows, keeping the video's 4:3 shape
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    createCanvas(640 * scaleFactor, 480 * scaleFactor);
    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();

    // Setup MediaPipe Hands
    hands = new Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
    });
    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    hands.onResults(onHandResults);

    // Use MediaPipe's Camera Utils to handle the video feed
    camera = new Camera(video.elt, {
        onFrame: async () => {
            await hands.send({ image: video.elt });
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

    // Draw hand landmarks and angle
    drawHandLandmarks();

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

let handResults = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
}

function calculatePalmCenter(landmarks) {
    let xSum = 0;
    let ySum = 0;
    let zSum = 0;
    
    // Calculate average of palm landmarks
    for (let i = 0; i < PALM_LANDMARKS.length; i++) {
        const idx = PALM_LANDMARKS[i];
        xSum += landmarks[idx].x;
        ySum += landmarks[idx].y;
        zSum += landmarks[idx].z;
    }
    
    return {
        x: xSum / PALM_LANDMARKS.length,
        y: ySum / PALM_LANDMARKS.length,
        z: zSum / PALM_LANDMARKS.length
    };
}

function calculateAngle(a, b, c) {
    // Calculate angle between three points (in degrees)
    // a = point 1, b = vertex point, c = point 3
    
    // Calculate vectors
    const v1 = {
        x: a.x - b.x,
        y: a.y - b.y
    };
    
    const v2 = {
        x: c.x - b.x,
        y: c.y - b.y
    };
    
    // Calculate dot product
    const dotProduct = v1.x * v2.x + v1.y * v2.y;
    
    // Calculate magnitudes
    const v1Mag = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const v2Mag = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
    
    // Calculate angle in radians
    const angle = Math.acos(dotProduct / (v1Mag * v2Mag));
    
    // Convert to degrees
    return angle * (180 / Math.PI);
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Calculate palm center
        const palmCenter = calculatePalmCenter(landmarks);
        const palmCenterX = palmCenter.x * width;
        const palmCenterY = palmCenter.y * height;
        
        // Get thumb tip coordinates
        const thumbTip = landmarks[THUMB_TIP];
        const thumbTipX = thumbTip.x * width;
        const thumbTipY = thumbTip.y * height;
        
        // Get index finger tip coordinates
        const indexTip = landmarks[INDEX_TIP];
        const indexTipX = indexTip.x * width;
        const indexTipY = indexTip.y * height;
        
        // Calculate angle between thumb tip, palm center, and index tip
        const angle = calculateAngle(
            { x: thumbTipX, y: thumbTipY },
            { x: palmCenterX, y: palmCenterY },
            { x: indexTipX, y: indexTipY }
        );
        
        // Draw lines connecting the points
        stroke(0, 255, 0); // Green lines
        strokeWeight(3);
        line(thumbTipX, thumbTipY, palmCenterX, palmCenterY);
        line(palmCenterX, palmCenterY, indexTipX, indexTipY);
        
        // Draw the three key points
        
        // 1. Palm center (red)
        fill(255, 0, 0); // Red
        stroke(0);
        strokeWeight(2);
        ellipse(palmCenterX, palmCenterY, 30, 30);
        
        // 2. Thumb tip (cyan)
        fill(0, 255, 255); // Cyan
        ellipse(thumbTipX, thumbTipY, 25, 25);
        
        // 3. Index tip (magenta)
        fill(255, 0, 255); // Magenta
        ellipse(indexTipX, indexTipY, 25, 25);
        
        // Draw angle text (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(255, 255, 0); // Yellow
        stroke(0);
        strokeWeight(3);
        textSize(32);
        textAlign(CENTER, CENTER);
        text(angle.toFixed(1) + "°", width - palmCenterX, palmCenterY - 50);
        pop();
        
        // Draw labels for each point (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(255);
        stroke(0);
        strokeWeight(2);
        textSize(16);
        textAlign(CENTER, CENTER);
        text("Palm", width - palmCenterX, palmCenterY + 40);
        text("Thumb", width - thumbTipX, thumbTipY + 30);
        text("Index", width - indexTipX, indexTipY + 30);
        pop();
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
