let video;
let bodySeg;            // ml5 body segmentation model
let segmentation;      // the latest result: { mask, maskImageData }
let isModelLoaded = false;
let modelLoadedTime = 0;

// We always want exactly this many points, tracked so they don't slide around
let numPoints = 100;
let tracker;
let normalLength = 45;     // how far the lines stick out from the body
let framesSinceBody = 0;   // used to reset the tracker if the body disappears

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

    // 100 points, smoothing 0.65 (0 = snappy, higher = calmer but laggier)
    tracker = new ContourTracker(numPoints, 0.65);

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

    // Find the body outline, track it, and draw the stable points
    trackAndDrawContour();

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

function trackAndDrawContour() {
    // Wait until we have a mask AND OpenCV has finished loading its WASM runtime
    if (!segmentation || !segmentation.maskImageData) return;
    if (typeof cv === 'undefined' || !cv.Mat) return;

    const id = segmentation.maskImageData;

    // The mask is usually lower resolution than the canvas, so scale points up
    const sx = width / id.width;
    const sy = height / id.height;

    // --- OpenCV: get the raw body outline ---
    // OpenCV uses manual memory management: every Mat we make must be .delete()'d below.
    let src = cv.matFromImageData(id);        // RGBA image of the mask
    let channels = new cv.MatVector();
    cv.split(src, channels);                  // split into R, G, B, A planes
    let alpha = channels.get(3);              // keep only the alpha channel (the body)

    let binary = new cv.Mat();
    cv.threshold(alpha, binary, 128, 255, cv.THRESH_BINARY);   // body = white, bg = black

    let contours = new cv.MatVector();
    let hierarchy = new cv.Mat();
    cv.findContours(binary, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_NONE);

    // Keep only the single LARGEST outline (the body), ignore small specks.
    // Convert it to canvas-space {x, y} points for the tracker.
    let rawPoints = null;
    let biggestArea = 500;   // minimum area to count as a real body
    for (let i = 0; i < contours.size(); i++) {
        let cnt = contours.get(i);
        const area = Math.abs(cv.contourArea(cnt));
        if (area > biggestArea) {
            biggestArea = area;
            const data = cnt.data32S;       // [x0, y0, x1, y1, ...] in mask pixels
            const pointsInCanvas = [];
            for (let p = 0; p < cnt.rows; p++) {
                pointsInCanvas.push({ x: data[p * 2] * sx, y: data[p * 2 + 1] * sy });
            }
            rawPoints = pointsInCanvas;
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

    // If no body this frame, count up; reset the tracker after a short gap so the
    // points don't try to match against a stale shape when you step back in.
    if (!rawPoints) {
        framesSinceBody++;
        if (framesSinceBody > 10) tracker.reset();
        return;
    }
    framesSinceBody = 0;

    // --- The important part: turn the raw outline into 100 stable points ---
    const points = tracker.track(rawPoints);
    if (points.length === 0) return;

    drawTrackedPoints(points);
}

function drawTrackedPoints(points) {
    const n = points.length;

    // 1) filled silhouette in transparent white (drawn first, so it sits below)
    noStroke();
    fill(255, 255, 255, 60);
    beginShape();
    for (const p of points) vertex(p.x, p.y);
    endShape(CLOSE);

    // 2) the outline as a line
    noFill();
    stroke(0, 255, 200);
    strokeWeight(2);
    beginShape();
    for (const p of points) vertex(p.x, p.y);
    endShape(CLOSE);

    // 3) a line sticking straight out from each point.
    //    Look at the point AHEAD and the point BEHIND to get the direction along
    //    the outline, then rotate that 90 degrees to get the perpendicular.
    stroke(0, 255, 200, 180);
    strokeWeight(1.5);
    for (let i = 0; i < n; i++) {
        const prev = points[(i - 1 + n) % n];
        const next = points[(i + 1) % n];

        // perpendicular to (next - prev): rotate the direction 90 degrees, normalized
        let nx = -(next.y - prev.y);
        let ny = (next.x - prev.x);
        const len = Math.hypot(nx, ny) || 1;
        nx /= len;
        ny /= len;

        line(points[i].x, points[i].y,
             points[i].x + nx * normalLength,
             points[i].y + ny * normalLength);
    }

    // 4) the 100 tracked points. The color shifts around the loop so you can SEE
    //    that point #0 stays on roughly the same part of the body each frame
    //    (the colors don't crawl around the outline if tracking is working).
    noStroke();
    for (let i = 0; i < n; i++) {
        const t = i / n;
        fill(lerpColor(color(255, 80, 80), color(80, 160, 255), t));
        circle(points[i].x, points[i].y, 7);
    }
}

function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
