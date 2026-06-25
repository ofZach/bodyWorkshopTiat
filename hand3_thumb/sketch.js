let video;
let hands;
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

    // Draw hand landmarks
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
    
    // Display thumb direction emoji (not mirrored)
    if (thumbDirection) {
        textSize(100);
        textAlign(CENTER, CENTER);
        text(thumbDirection, width/2, height/2);
    }
}

let handResults = [];
let thumbDirection = "";

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
    detectThumbDirection();
}

function detectThumbDirection() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0];
        
        // MediaPipe hand landmarks:
        // 4: thumb tip
        // 3: thumb IP joint
        // 2: thumb PIP joint
        // 0: wrist
        // Palm points (MCP joints at base of each finger):
        // 5: index finger MCP, 9: middle finger MCP, 13: ring finger MCP, 17: pinky MCP
        
        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const thumbPIP = landmarks[2];
        const wrist = landmarks[0];
        
        // Use all palm points for more stable reference
        const indexMCP = landmarks[5];
        const middleMCP = landmarks[9];
        const ringMCP = landmarks[13];
        const pinkyMCP = landmarks[17];
        
        // Calculate palm center Y (average of all palm points including wrist)
        const handCenterY = (wrist.y + indexMCP.y + middleMCP.y + ringMCP.y + pinkyMCP.y) / 5;
        
        // Check if thumb is extended (tip further from wrist than IP joint)
        const thumbExtended = Math.abs(thumbTip.y - wrist.y) > Math.abs(thumbIP.y - wrist.y);
        
        if (thumbExtended) {
            // Thumb up: tip is significantly above hand center
            if (thumbTip.y < handCenterY - 0.08) {
                thumbDirection = "👍";
            }
            // Thumb down: tip is significantly below hand center
            else if (thumbTip.y > handCenterY + 0.08) {
                thumbDirection = "👎";
            }
            else {
                thumbDirection = "";
            }
        } else {
            thumbDirection = "";
        }
    } else {
        thumbDirection = "";
    }
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Draw all landmarks
        for (let i = 0; i < landmarks.length; i++) {
            const landmark = landmarks[i];
            let x = landmark.x * width;
            let y = landmark.y * height;
            
            // Draw a filled circle at each landmark
            fill(255);
            stroke(0);
            strokeWeight(1);
            ellipse(x, y, 20, 20);
            
            // Draw the landmark number (not mirrored) in black on top of the circle
            push();
            translate(width, 0);
            scale(-1, 1);
            fill(0);
            noStroke();
            textSize(12);
            textAlign(CENTER, CENTER);
            text(i.toString(), width - x, y);
            pop();
        }
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
