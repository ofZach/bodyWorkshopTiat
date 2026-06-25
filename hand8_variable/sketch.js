let video;
let hands;
let camera;
let isModelLoaded = false;
let fingerDistance = 0;
let textElement;

async function loadGoogleFontSet(url, p = window) {
  injectFontLink(url);
  await document.fonts.ready;
  let pfonts = Array.from(document.fonts).map(f => {
    let pf = new p5.Font(p, f);
    pf.path = pf.path || url;
  });
  return pfonts;
}

function injectFontLink(href) {
  const link = document.createElement('link');
  link.id = 'font';
  link.href = href;
  link.rel = 'stylesheet';
  document.head.appendChild(link);
}

async function setup() {
    // Make the canvas as big as the window allows, keeping the video's 4:3 shape
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    createCanvas(640 * scaleFactor, 480 * scaleFactor);
    
    // Load variable font with width axis
    await loadGoogleFontSet('https://fonts.googleapis.com/css2?family=Inconsolata:wdth,wght@50..200,200..900&display=swap');
    
    // Create DOM element for variable font text
    textElement = createDiv('how wide should I be?');
    textElement.style('position', 'absolute');
    textElement.style('left', '50%');
    textElement.style('top', '50%');
    textElement.style('transform', 'translate(-50%, -50%)');
    textElement.style('font-family', 'Inconsolata');
    textElement.style('font-size', '72px');
    textElement.style('color', 'white');
    textElement.style('pointer-events', 'none');
    textElement.style('z-index', '10');
    textElement.style('text-align', 'center');
    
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
    push(); // Save the current drawing state
    translate(width, 0); // Move the entire canvas to the right by its width
    scale(-1, 1); // Flip the canvas horizontally

    // Draw the mirrored video feed
    image(video, 0, 0, width, height);

    // Draw hand landmarks
    drawHandLandmarks();

    pop(); // Restore the original drawing state
    
    // Display variable font text (not mirrored)
    if (!isModelLoaded) {
        fill(255);
        noStroke();
        textSize(24);
        textAlign(CENTER, CENTER);
        text("Model loading...", width/2, 30);
    } else {
        // Drive BOTH variable-font axes from the finger distance so the change is dramatic:
        // pinched = thin + light + small, spread = super wide + heavy + big.
        let fontWidth = map(fingerDistance, 0, 400, 50, 200);   // wdth axis: 50..200
        fontWidth = constrain(fontWidth, 50, 200);

        let fontWeight = map(fingerDistance, 0, 400, 200, 900); // wght axis: 200..900
        fontWeight = constrain(fontWeight, 200, 900);

        let fontSize = map(fingerDistance, 0, 400, 40, 180);    // also grow the size
        fontSize = constrain(fontSize, 40, 180);

        // Update the DOM element's font variation and size
        textElement.style('font-variation-settings', `"wdth" ${fontWidth}, "wght" ${fontWeight}`);
        textElement.style('font-size', `${fontSize}px`);

        // Display distance info on canvas
        fill(255);
        noStroke();
        textSize(14);
        textFont('Arial');
        textAlign(CENTER, CENTER);
        text(`Distance: ${fingerDistance.toFixed(1)}px | Width: ${fontWidth.toFixed(0)} | Weight: ${fontWeight.toFixed(0)}`, width/2, height - 20);
    }
}

let handResults = [];

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
    
    // Calculate distance between landmarks 4 and 8 if hand is detected
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0];
        if (landmarks[4] && landmarks[8]) {
            const thumb = landmarks[4]; // Thumb tip
            const index = landmarks[8]; // Index finger tip
            
            // Calculate distance in pixel coordinates
            let x1 = thumb.x * width;
            let y1 = thumb.y * height;
            let x2 = index.x * width;
            let y2 = index.y * height;
            
            fingerDistance = dist(x1, y1, x2, y2);
        }
    }
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Draw only landmarks 4 (thumb) and 8 (index finger)
        const pointsToShow = [4, 8];
        
        for (let i of pointsToShow) {
            const landmark = landmarks[i];
            let x = landmark.x * width;
            let y = landmark.y * height;
            
            // Draw a filled circle at each landmark
            fill(255, 255, 0); // Yellow color
            stroke(0);
            strokeWeight(2);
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
        
        // Draw line between thumb and index finger
        if (landmarks[4] && landmarks[8]) {
            let x1 = landmarks[4].x * width;
            let y1 = landmarks[4].y * height;
            let x2 = landmarks[8].x * width;
            let y2 = landmarks[8].y * height;
            
            stroke(255, 255, 0); // Yellow line
            strokeWeight(3);
            line(x1, y1, x2, y2);
        }
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
