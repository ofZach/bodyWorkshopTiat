let video;
let hands;
let camera;
let isModelLoaded = false;
let trainingData = { A: [], B: [], C: [] };
let currentLandmarks;
let counts = { A: 0, B: 0, C: 0 };

function setup() {
    let canvas = createCanvas(640, 480);
    canvas.parent('canvas-container');
    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();

    // Training data will be stored in trainingData object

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
        setupButtons();
    }, 2000); // Wait 2 seconds to simulate model loading
}

function draw() {
    // Mirror the entire canvas
    push(); // Save the current drawing state
    translate(width, 0); // Move the entire canvas to the right by its width
    scale(-1, 1); // Flip the canvas horizontally

    // Draw the mirrored video feed
    image(video, 0, 0);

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
    }
    
    // Classify pose if we have landmarks and training data exists
    if (currentLandmarks && isModelLoaded && hasTrainingData()) {
        classifyPose();
    }
}

let handResults = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
    if (handResults && handResults.length > 0) {
        currentLandmarks = extractFeatures(handResults[0]);
    } else {
        currentLandmarks = null;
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
            ellipse(x, y, 10, 10);
            
            // Draw the landmark number (not mirrored) in black on top of the circle
            push();
            translate(width, 0);
            scale(-1, 1);
            fill(0);
            noStroke();
            textSize(8);
            textAlign(CENTER, CENTER);
            text(i.toString(), width - x, y);
            pop();
        }
    }
}

function extractFeatures(landmarks) {
    let features = [];
    
    // Normalize landmarks relative to wrist (landmark 0)
    const wrist = landmarks[0];
    
    for (let i = 0; i < landmarks.length; i++) {
        features.push(landmarks[i].x - wrist.x);
        features.push(landmarks[i].y - wrist.y);
    }
    
    return features;
}

function setupButtons() {
    document.getElementById('learnA').addEventListener('click', () => addExample('A'));
    document.getElementById('learnB').addEventListener('click', () => addExample('B'));
    document.getElementById('learnC').addEventListener('click', () => addExample('C'));
    document.getElementById('clear').addEventListener('click', clearAll);
}

function addExample(label) {
    if (currentLandmarks) {
        trainingData[label].push([...currentLandmarks]);
        counts[label]++;
        updateCounts();
        console.log(`Added example for pose ${label}`);
    } else {
        console.log('No hand detected!');
    }
}

function updateCounts() {
    document.getElementById('countA').textContent = `Examples: ${counts.A}`;
    document.getElementById('countB').textContent = `Examples: ${counts.B}`;
    document.getElementById('countC').textContent = `Examples: ${counts.C}`;
}

function clearAll() {
    trainingData = { A: [], B: [], C: [] };
    counts = { A: 0, B: 0, C: 0 };
    updateCounts();
    document.getElementById('result').textContent = 'Make a hand pose...';
    document.getElementById('confidence').textContent = '';
    console.log('Cleared all examples');
}

function hasTrainingData() {
    return trainingData.A.length > 0 || trainingData.B.length > 0 || trainingData.C.length > 0;
}

function euclideanDistance(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        sum += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(sum);
}

function classifyPose() {
    if (currentLandmarks && frameCount % 10 === 0) { // Classify every 10 frames
        let distances = [];
        
        // Calculate distances to all training examples
        for (let label of ['A', 'B', 'C']) {
            for (let example of trainingData[label]) {
                let distance = euclideanDistance(currentLandmarks, example);
                distances.push({ label, distance });
            }
        }
        
        if (distances.length > 0) {
            // Sort by distance and get k nearest neighbors (k=3)
            distances.sort((a, b) => a.distance - b.distance);
            let k = Math.min(3, distances.length);
            let neighbors = distances.slice(0, k);
            
            // Count votes
            let votes = { A: 0, B: 0, C: 0 };
            for (let neighbor of neighbors) {
                votes[neighbor.label]++;
            }
            
            // Find the label with most votes
            let maxVotes = 0;
            let prediction = '';
            for (let label in votes) {
                if (votes[label] > maxVotes) {
                    maxVotes = votes[label];
                    prediction = label;
                }
            }
            
            // Calculate confidence as percentage of votes
            let confidence = (maxVotes / k * 100).toFixed(1);
            
            document.getElementById('result').textContent = `Pose ${prediction}`;
            document.getElementById('confidence').textContent = `Confidence: ${confidence}%`;
        }
    }
}