let video;
let hands;
let camera;
let isModelLoaded = false;
let helveticaFont;
let currentWordIndex = 0;
let words = ["yes", "no", "maybe", "definitely", "never", "absolutely", "nope", "sure", "why not", "perhaps"];
let textBox = { x: 0, y: 0, w: 0, h: 0 };
let wasFingerInBox = false;

function preload() {
    helveticaFont = loadFont('assets/helvetica.otf');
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
    
    // Start camera and set model as loaded after a short delay (simulating load time)
    camera.start();
    setTimeout(() => {
        isModelLoaded = true;
    }, 2000); // Wait 2 seconds to simulate model loading
}

function draw() {
    // Mirror the entire canvas
    push();
    translate(width, 0);
    scale(-1, 1);

    // Draw the mirrored video feed
    image(video, 0, 0, width, height);

    // Draw fingertips
    drawFingertips();

    pop();
    
    // Draw the text (not mirrored)
    drawInteractiveText();
    
    // Display loading status
    if (!isModelLoaded) {
        fill(255);
        noStroke();
        textSize(18);
        textAlign(LEFT, TOP);
        text("Model loading...", 10, 10);
    }
}

let handResults = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
}

function drawFingertips() {
    let isFingerInBox = false;
    
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0];
        
        // Fingertip landmark indices: thumb(4), index(8), middle(12), ring(16), pinky(20)
        const fingertipIndices = [4, 8, 12, 16, 20];
        
        for (let i of fingertipIndices) {
            const landmark = landmarks[i];
            let x = landmark.x * width;
            let y = landmark.y * height;
            
            // Check collision with text box (convert to non-mirrored coordinates)
            let nonMirroredX = width - x;
            if (nonMirroredX > textBox.x && nonMirroredX < textBox.x + textBox.w && 
                y > textBox.y && y < textBox.y + textBox.h) {
                isFingerInBox = true;
            }
            
            // Draw fingertip
            fill(255, 100, 100);
            stroke(255);
            strokeWeight(2);
            ellipse(x, y, 15, 15);
        }
    }
    
    // Handle state transition
    if (isFingerInBox && !wasFingerInBox) {
        currentWordIndex = (currentWordIndex + 1) % words.length;
    }
    wasFingerInBox = isFingerInBox;
}

function drawInteractiveText() {
    if (helveticaFont) {
        textFont(helveticaFont);
        textSize(120);
        textAlign(CENTER, CENTER);
        
        let currentWord = words[currentWordIndex];
        let textW = textWidth(currentWord);
        let textH = textAscent() + textDescent();
        
        // Update text box bounds
        textBox.x = width/2 - textW/2;
        textBox.y = height/2 - textH/2;
        textBox.w = textW;
        textBox.h = textH;
        
        // Draw text box (for debugging)
        stroke(100);
        strokeWeight(1);
        noFill();
        rect(textBox.x, textBox.y, textBox.w, textBox.h);
        
        // Draw text
        fill(255);
        noStroke();
        text(currentWord, width/2, height/2);
    }
}


function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
