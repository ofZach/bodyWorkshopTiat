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
    
    // Update and draw particles
    updateParticles();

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
let thumbAngle = 0;
let indexAngle = 0;
let anglesAligned = false;
let wasAligned = false;
let particles = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Calculate angles for index finger (8-6) and thumb (4-3)
        calculateFingerAngles(landmarks);
        
        // Draw all landmarks
        for (let i = 0; i < landmarks.length; i++) {
            const landmark = landmarks[i];
            let x = landmark.x * width;
            let y = landmark.y * height;
            
            // Highlight specific landmarks for angle calculation
            if (i === 3 || i === 4 || i === 6 || i === 8) {
                fill(255, 0, 0); // Red for key landmarks
                stroke(0);
                strokeWeight(2);
                ellipse(x, y, 25, 25);
            } else {
                fill(255);
                stroke(0);
                strokeWeight(1);
                ellipse(x, y, 20, 20);
            }
            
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
        
        // Draw angle lines
        drawAngleLines(landmarks);
        
        // Display angle information (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        fill(255);
        noStroke();
        textSize(16);
        textAlign(LEFT, TOP);
        text(`Index angle (8-6): ${thumbAngle.toFixed(1)}°`, 10, 60);
        text(`Thumb angle (4-3): ${indexAngle.toFixed(1)}°`, 10, 80);
        text(`Angle difference: ${abs(thumbAngle - indexAngle).toFixed(1)}°`, 10, 100);
        text(`Aligned: ${anglesAligned ? 'YES' : 'NO'}`, 10, 120);
        pop();
    }
}

function calculateFingerAngles(landmarks) {
    // Index finger angle (landmark 8 to 6)
    const index8 = landmarks[8];
    const index6 = landmarks[6];
    indexAngle = atan2(index8.y - index6.y, index8.x - index6.x) * 180 / PI;
    
    // Thumb angle (landmark 4 to 3)
    const thumb4 = landmarks[4];
    const thumb3 = landmarks[3];
    thumbAngle = atan2(thumb4.y - thumb3.y, thumb4.x - thumb3.x) * 180 / PI;
    
    // Check if angles are relatively aligned (within 45 degrees)
    const angleDifference = abs(thumbAngle - indexAngle);
    const normalizedDifference = min(angleDifference, 360 - angleDifference);
    anglesAligned = normalizedDifference < 45;
    
    // Trigger particle when alignment changes from false to true
    if (anglesAligned && !wasAligned) {
        shootParticle(landmarks);
    }
    wasAligned = anglesAligned;
}

function drawAngleLines(landmarks) {
    strokeWeight(3);
    
    // Draw index finger line (8-6) in blue
    const index8 = landmarks[8];
    const index6 = landmarks[6];
    stroke(0, 0, 255);
    line(index8.x * width, index8.y * height, index6.x * width, index6.y * height);
    
    // Draw thumb line (4-3) in green
    const thumb4 = landmarks[4];
    const thumb3 = landmarks[3];
    stroke(0, 255, 0);
    line(thumb4.x * width, thumb4.y * height, thumb3.x * width, thumb3.y * height);
}

function shootParticle(landmarks) {
    const index8 = landmarks[8];
    const startX = index8.x * width;
    const startY = index8.y * height;
    
    // Convert angle to radians for velocity calculation
    const angleRad = indexAngle * PI / 180;
    const speed = 5;
    
    particles.push({
        x: startX,
        y: startY,
        vx: cos(angleRad) * speed,
        vy: sin(angleRad) * speed,
        life: 255,
        maxLife: 255
    });
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        
        // Update position
        p.x += p.vx;
        p.y += p.vy;
        
        // Fade out
        p.life -= 3;
        
        // Draw particle
        let alpha = map(p.life, 0, p.maxLife, 0, 255);
        fill(255, 100, 100, alpha);
        noStroke();
        ellipse(p.x, p.y, 8, 8);
        
        // Remove dead particles
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
