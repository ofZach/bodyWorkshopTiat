let video;
let bodySeg;            // ml5 body segmentation model
let segmentation;      // the latest result: { mask, maskImageData }
let isModelLoaded = false;
let modelLoadedTime = 0;

// The raw outline has a LOT of points, so only draw a dot every Nth one
let pointSpacing = 8;

function preload() {
    // ml5's body segmentation wraps MediaPipe's SelfieSegmentation.
    // maskType "body" => the person is solid, the background is transparent.
    bodySeg = ml5.bodySegmentation("SelfieSegmentation", { maskType: "body" });
}

function setup() {
    // Make the canvas as big as the window allows, keeping the video's 4:3 shape
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    createCanvas(640 * scaleFactor, 480 * scaleFactor);

    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();

    // Run segmentation on every video frame; keep the newest result
    bodySeg.detectStart(video, gotSegmentation);
}

// Called by ml5 each time a new segmentation mask is ready
function gotSegmentation(result) {
    segmentation = result;

    // The first result means the model is up and running
    if (!isModelLoaded) {
        isModelLoaded = true;
        modelLoadedTime = millis();
    }
}

function draw() {
    background(15);

    // Mirror the entire canvas (like the other examples)
    push(); // Save the current drawing state
    translate(width, 0); // Move the entire canvas to the right by its width
    scale(-1, 1); // Flip the canvas horizontally

    // Draw the mirrored video feed
    image(video, 0, 0, width, height);

    // Trace the body silhouette and draw it as a line + points
    drawBodyContour();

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

function drawBodyContour() {
    // Wait until we have a mask AND OpenCV has finished loading its WASM runtime
    if (!segmentation || !segmentation.maskImageData) return;
    if (typeof cv === 'undefined' || !cv.Mat) return;

    const id = segmentation.maskImageData;

    // The mask is usually lower resolution than the canvas, so scale points up
    const sx = width / id.width;
    const sy = height / id.height;

    // --- OpenCV: turn the mask into clean outline polygons ---
    // OpenCV uses manual memory management: every Mat we make must be .delete()'d below.
    let src = cv.matFromImageData(id);        // RGBA image of the mask
    let channels = new cv.MatVector();
    cv.split(src, channels);                  // split into R, G, B, A planes
    let alpha = channels.get(3);              // keep only the alpha channel (the body)

    let binary = new cv.Mat();
    cv.threshold(alpha, binary, 128, 255, cv.THRESH_BINARY);   // body = white, bg = black

    let contours = new cv.MatVector();
    let hierarchy = new cv.Mat();
    // CHAIN_APPROX_NONE = keep every point of the raw outline (no simplification)
    cv.findContours(binary, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_NONE);

    for (let i = 0; i < contours.size(); i++) {
        let cnt = contours.get(i);

        const pts = cnt.data32S;   // flat list of coordinates: [x0, y0, x1, y1, ...]
        const n = cnt.rows;        // number of points in this outline

        // Skip tiny specks; only draw real silhouettes
        if (n >= 3 && Math.abs(cv.contourArea(cnt)) > 500) {
            // 1) filled silhouette in transparent white (drawn first, so it sits below)
            noStroke();
            fill(255, 255, 255, 60);
            beginShape();
            for (let p = 0; p < n; p++) {
                vertex(pts[p * 2] * sx, pts[p * 2 + 1] * sy);
            }
            endShape(CLOSE);

            // 2) the contour outline as a line
            noFill();
            stroke(0, 255, 200);
            strokeWeight(3);
            beginShape();
            for (let p = 0; p < n; p++) {
                vertex(pts[p * 2] * sx, pts[p * 2 + 1] * sy);
            }
            endShape(CLOSE);

            // 3) a point every few vertices so the outline is easy to see
            noStroke();
            fill(255, 80, 80);
            for (let p = 0; p < n; p += pointSpacing) {
                circle(pts[p * 2] * sx, pts[p * 2 + 1] * sy, 5);
            }
        }

        cnt.delete();
    }

    // Free the OpenCV memory we allocated for this frame
    src.delete();
    channels.delete();
    alpha.delete();
    binary.delete();
    contours.delete();
    hierarchy.delete();
}

function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
