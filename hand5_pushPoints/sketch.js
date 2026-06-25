let video;
let hands;
let camera;
let isModelLoaded = false;
let modelLoadedTime = 0;
let fontPoints = [];
let fontContours = [];
let fingerTips = [];
let targetChar = 'A';
let font;

function preload() {
    font = loadFont('assets/helvetica.otf');
}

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
    
    // Font is loaded in preload(), ready to use
    
    // Start camera and set model as loaded after a short delay (simulating load time)
    camera.start();
    setTimeout(() => {
        isModelLoaded = true;
        modelLoadedTime = millis();
        generateFontPoints();
    }, 2000); // Wait 2 seconds to simulate model loading
}

function draw() {
    // Mirror the entire canvas
    push(); // Save the current drawing state
    translate(width, 0); // Move the entire canvas to the right by its width
    scale(-1, 1); // Flip the canvas horizontally

    // Draw the mirrored video feed
    image(video, 0, 0, width, height);

    // Draw hand landmarks and get finger tips
    drawHandLandmarks();
    
    // Draw font points
    drawFontPoints();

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

function drawHandLandmarks() {
    fingerTips = [];
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0];
        
        // Get finger tip positions (indices 4, 8, 12, 16, 20)
        const tipIndices = [4, 8, 12, 16, 20];
        for (let tipIndex of tipIndices) {
            if (landmarks[tipIndex]) {
                fingerTips.push({
                    x: landmarks[tipIndex].x * width,
                    y: landmarks[tipIndex].y * height
                });
            }
        }
        
        // Draw finger tips
        for (let tip of fingerTips) {
            fill(255, 100, 100);
            stroke(255);
            strokeWeight(2);
            ellipse(tip.x, tip.y, 25, 25);
        }
    }
}

function generateFontPoints() {
    fontPoints = [];
    
    if (font && font.textToPoints) {
        // Get font points using original font data with more sampling
        const allPoints = font.textToPoints(targetChar, width/2 - 100, height/2 + 50, 200, {
            sampleFactor: 0.5,
            simplifyThreshold: 0
        });
        
        if (allPoints && allPoints.length > 0) {
            // Convert all points to our format
            for (let pt of allPoints) {
                const point = {
                    x: pt.x,
                    y: pt.y,
                    originalX: pt.x,
                    originalY: pt.y,
                    targetX: pt.x,
                    targetY: pt.y
                };
                fontPoints.push(point);
            }
            
            console.log("Generated", fontPoints.length, "font points");
        }
    }
}

function drawFontPoints() {
    // Update point positions
    for (let point of fontPoints) {
        // Start with original position as target
        point.targetX = point.originalX;
        point.targetY = point.originalY;
        
        // Calculate displacement from finger tips
        for (let tip of fingerTips) {
            const dx = point.originalX - tip.x;
            const dy = point.originalY - tip.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 150 && distance > 0) {
                // Displacement inversely proportional to distance
                const displacement = (150 - distance) / distance * 30;
                const dirX = dx / distance;
                const dirY = dy / distance;
                
                point.targetX += dirX * displacement;
                point.targetY += dirY * displacement;
            }
        }
        
        // Smoothly interpolate to target position
        point.x = lerp(point.x, point.targetX, 0.15);
        point.y = lerp(point.y, point.targetY, 0.15);
    }
    
    // Draw filled letter using distance-based contour detection
    if (fontPoints.length > 0) {
        fill(255);
        noStroke();
        
        beginShape();
        let drawingContour = false;

        for (let i = 0; i < fontPoints.length; i++) {
            let pt = fontPoints[i];

            if (i > 0) {
                let prevPt = fontPoints[i - 1];
                let ptDistance = dist(pt.originalX, pt.originalY, prevPt.originalX, prevPt.originalY);

                if (ptDistance > 20) {
                    if (drawingContour) {
                        endContour();
                        beginContour();
                    } else {
                        beginContour();
                    }
                    
                    drawingContour = true;
                }
            }

            vertex(pt.x, pt.y);
        }
        
        if (drawingContour) {
            endContour();
        }
        endShape();
        
        // Also draw points as dots
        fill(50, 150, 255);
        for (let point of fontPoints) {
            ellipse(point.x, point.y, 4, 4);
        }
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
    // Rebuild the letter so it stays centered for the new canvas size
    if (isModelLoaded) {
        generateFontPoints();
    }
}
