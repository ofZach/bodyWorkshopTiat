let video;
let hands;
let camera;
let isModelLoaded = false;
let debugMode = false;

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
        maxNumHands: 2,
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
    } else {
        fill(255);
        noStroke();
        textSize(18);
        textAlign(CENTER, CENTER);
        text("Press 'd' to toggle debug mode", width/2, 30);
    }
    
    // Debug info
    if (debugMode && handResults && handResults.length > 0) {
        fill(255);
        noStroke();
        textSize(14);
        textAlign(LEFT, TOP);
        text("Hands detected: " + handResults.length, 10, 50);
        if (handResults.length === 2) {
            let distance = dist(
                handResults[0][0].x * width, handResults[0][0].y * height,
                handResults[1][0].x * width, handResults[1][0].y * height
            );
            text("Distance: " + Math.round(distance), 10, 70);
        }
    }
}

let handResults = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        let handCenters = [];
        
        // Draw landmarks for each detected hand
        for (let handIndex = 0; handIndex < handResults.length; handIndex++) {
            const landmarks = handResults[handIndex];
            let sumX = 0, sumY = 0;
            
            // Draw all landmarks for this hand (only in debug mode)
            for (let i = 0; i < landmarks.length; i++) {
                const landmark = landmarks[i];
                let x = landmark.x * width;
                let y = landmark.y * height;
                
                sumX += x;
                sumY += y;
                
                if (debugMode) {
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
            
            // Calculate average position for this hand
            let avgX = sumX / landmarks.length;
            let avgY = sumY / landmarks.length;
            handCenters.push({x: avgX, y: avgY});
            
            if (debugMode) {
                // Draw a larger circle at the center of each hand
                fill(255, 0, 0);
                stroke(255);
                strokeWeight(2);
                ellipse(avgX, avgY, 30, 30);
            }
        }
        
        // If we have two hands, draw a line between their centers and "love" text
        if (handCenters.length === 2) {
            if (debugMode) {
                stroke(0, 255, 0);
                strokeWeight(4);
                line(handCenters[0].x, handCenters[0].y, handCenters[1].x, handCenters[1].y);
            }
            
            // Draw "love" with scaling "o"s based on distance
            drawLoveText(handCenters[0], handCenters[1]);
        }
    }
}

function drawLoveText(hand1, hand2) {
    // Calculate distance between hands
    let distance = dist(hand1.x, hand1.y, hand2.x, hand2.y);
    
    // Set text size first so textWidth works correctly
    textSize(48);
    
    // Scale number of "o"s based on distance to match line length
    // Calculate how many "o"s fit to make the text width match the distance
    let baseWidth = textWidth("l") + textWidth("ve"); // width of "l" and "ve"
    let oWidth = textWidth("o");
    let availableWidth = distance - baseWidth;
    let numOs = Math.max(1, Math.floor(availableWidth / oWidth));
    
    // Create the love string
    let loveText = "l" + "o".repeat(numOs) + "ve";
    
    // Position text along the line between hands
    let midX = (hand1.x + hand2.x) / 2;
    let midY = (hand1.y + hand2.y) / 2;
    
    // Calculate angle of line between hands (no flip needed, text mirrors with canvas)
    let angle = atan2(hand2.y - hand1.y, hand2.x - hand1.x);
    
    // Position and rotate text
    push();
    translate(midX, midY);
    rotate(angle);
    
    // Check if text would be upside down and flip it
    if (angle > PI/2 || angle < -PI/2) {
        rotate(PI);
        scale(-1, 1); // Flip horizontally to counteract the mirror
    } else {
        scale(-1, 1); // Always flip horizontally to counteract the mirror
    }
    
    fill(255);
    noStroke();
    textSize(48);
    textAlign(CENTER, CENTER);
    text(loveText, 0, -30);
    pop();
}

function keyPressed() {
    if (key === 'd' || key === 'D') {
        debugMode = !debugMode;
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
