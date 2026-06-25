let video;
let hands;
let camera;
let isModelLoaded = false;
let modelLoadedTime = 0;

// Lorem ipsum text
let loremText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.";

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

    // Draw the mirrored video feed with tint
    tint(255, 178); // 70% opacity (255 * 0.7 = 178)
    image(video, 0, 0, width, height);
    noTint(); // Reset tint for other elements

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
}

let handResults = [];
let handedness = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
    handedness = results.multiHandedness;
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Get landmarks 4 (thumb tip) and 8 (index finger tip)
        const landmark4 = landmarks[4]; // Thumb tip
        const landmark8 = landmarks[8]; // Index finger tip
        
        let x4 = landmark4.x * width;
        let y4 = landmark4.y * height;
        let x8 = landmark8.x * width;
        let y8 = landmark8.y * height;
        
        // Draw line between landmarks 4 and 8
        stroke(255, 0, 0);
        strokeWeight(3);
        line(x4, y4, x8, y8);
        
        // Draw landmarks 4 and 8
        fill(255);
        stroke(0);
        strokeWeight(1);
        ellipse(x4, y4, 20, 20);
        ellipse(x8, y8, 20, 20);
        
        // Draw the landmark numbers (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(0);
        noStroke();
        textSize(12);
        textAlign(CENTER, CENTER);
        text("4", width - x4, y4);
        text("8", width - x8, y8);
        pop();
        
        // Calculate angle and normalized value
        let angle;
        let isRightHand = handedness && handedness[0] && handedness[0].label === 'Left'; // MediaPipe labels are flipped due to mirroring
        
        if (isRightHand) {
            angle = atan2(y4 - y8, x4 - x8); // Flip for right hand
        } else {
            angle = atan2(y8 - y4, x8 - x4); // Normal for left hand
        }
        
        let normalized = map(angle, -1.6, 1.6, 1, 0);
        normalized = constrain(normalized, 0, 1);
        
        // Display angle, normalized value, and handedness (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(255);
        noStroke();
        textSize(16);
        textAlign(LEFT, TOP);
        text(`Hand: ${isRightHand ? 'Right' : 'Left'}`, 10, 60);
        text(`Angle: ${angle.toFixed(2)}`, 10, 80);
        text(`Normalized: ${normalized.toFixed(3)}`, 10, 100);
        pop();
        
        // Display text based on normalized value (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(255);
        noStroke();
        textSize(14);
        textAlign(LEFT, TOP);
        
        // Calculate how much text to show
        let textLength = Math.floor(normalized * loremText.length);
        let displayText = loremText.substring(0, textLength);
        
        // Wrap text in a box
        let textWidth = 200;
        let textX = 10;
        let textY = 130;
        
        // Split text into words and wrap
        let words = displayText.split(' ');
        let lines = [];
        let currentLine = '';
        
        for (let word of words) {
            let testLine = currentLine + (currentLine ? ' ' : '') + word;
            if (textWidth <= 200 && testLine.length * 8 > textWidth) {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) lines.push(currentLine);
        
        // Draw wrapped text
        for (let i = 0; i < lines.length && i < 20; i++) {
            text(lines[i], textX, textY + i * 18);
        }
        pop();
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
