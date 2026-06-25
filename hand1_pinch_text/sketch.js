let video;
let hands;
let camera;
let isModelLoaded = false;
let modelLoadedTime = 0;

// Word list
const wordList = [
  "the", "of", "to", "and", "a", "in", "is", "it", "you", "that", "he", "was", "for", "on", "are", "with", "as", "I", "his", "they", "be", "at", "one", "have", "this", "from", "or", "had", "by", "not", "word", "but", "what", "some", "we", "can", "out", "other", "were", "all", "there", "when", "up", "use", "your", "how", "said", "an", "each", "she", "which", "do", "their", "time", "if", "will", "way", "about", "many", "then", "them", "write", "would", "like", "so", "these", "her", "long", "make", "thing", "see", "him", "two", "has", "look", "more", "day", "could", "go", "come", "did", "number", "sound", "no", "most", "people", "my", "over", "know", "water", "than", "call", "first", "who", "may", "down", "side", "been", "now", "find", "any", "new", "work", "part", "take", "get", "place", "made", "live", "where", "after", "back", "little", "only", "round", "man", "year", "came", "show", "every", "good", "me", "give", "our", "under", "name", "very", "through", "just", "form", "sentence", "great", "think", "say", "help", "low", "line", "differ", "turn", "cause", "much", "mean", "before", "move", "right", "boy", "old", "too", "same", "tell", "does", "set", "three", "want", "air", "well", "also", "play", "small", "end", "put", "home", "read", "hand", "port", "large", "spell", "add", "even", "land", "here", "must", "big", "high", "such", "follow", "act", "why", "ask", "men", "change", "went", "light", "kind", "off", "need", "house", "picture", "try", "us", "again", "animal", "point", "mother", "world", "near", "build", "self", "earth", "father", "head", "stand", "own", "page", "should", "country", "found", "answer", "school", "grow", "study", "still", "learn", "plant", "cover", "food", "sun", "four", "between", "state", "keep", "eye", "never", "last", "let", "thought", "city", "tree", "cross", "farm", "hard", "start", "might", "story", "saw", "far", "sea", "draw", "left", "late", "run", "don't", "while", "press", "close", "night", "real", "life", "few", "north", "open", "seem", "together", "next", "white", "children", "begin", "got", "walk", "example", "ease", "paper", "group", "always", "music", "those", "both", "mark", "often", "letter", "until", "mile", "river", "car", "feet", "care", "second", "book", "carry", "took", "science", "eat", "room", "friend", "began", "idea", "fish", "mountain", "stop", "once", "base", "hear", "horse", "cut", "sure", "watch", "color", "face", "wood", "main", "enough", "plain", "girl", "usual", "young", "ready", "above", "ever", "red", "list", "though", "feel", "talk", "bird", "soon", "body", "dog", "family", "direct", "pose", "leave", "song", "measure", "door", "product", "black", "short", "numeral", "class", "wind", "question", "happen", "complete", "ship", "area", "half", "rock", "order", "fire", "south", "problem", "piece", "told", "knew", "pass", "since", "top", "whole", "king", "space", "heard", "best", "hour", "better", "true", "during", "hundred", "five", "remember", "step", "early", "hold", "west", "ground", "interest", "reach", "fast", "verb", "sing", "listen", "six", "table", "travel", "less", "morning", "ten", "simple", "several", "vowel", "toward", "war", "lay", "against", "pattern", "slow", "center", "love", "person", "money", "serve", "appear", "road", "map", "rain", "rule", "govern", "pull", "cold", "notice", "voice", "unit", "power", "town", "fine", "certain", "fly", "fall", "lead", "cry", "dark", "machine", "note", "wait", "plan", "figure", "star", "box", "noun", "field", "rest", "correct", "able", "pound", "done", "beauty", "drive", "stood", "contain", "front", "teach", "week", "final", "gave", "green", "oh", "quick", "develop", "ocean", "warm", "free", "minute", "strong", "special", "mind", "behind", "clear", "tail", "produce", "fact", "street", "inch", "multiply", "nothing", "course", "stay", "wheel", "full", "force", "blue", "object", "decide", "surface", "deep", "moon", "island", "foot", "system", "busy", "test", "record", "boat", "common", "gold", "possible", "plane", "stead", "dry", "wonder", "laugh", "thousand", "ago", "ran", "check", "game", "shape", "equate", "hot", "miss", "brought", "heat", "snow", "tire", "bring", "yes", "distant", "fill", "east", "paint", "language", "among", "grand", "ball", "yet", "wave", "drop", "heart", "am", "present", "heavy", "dance", "engine", "position", "arm", "wide", "sail", "material", "size", "vary", "settle", "speak", "weight", "general", "ice", "matter", "circle", "pair", "include", "divide", "syllable", "felt", "perhaps", "pick", "sudden", "count", "square", "reason", "length", "represent", "art", "subject", "region", "energy", "hunt", "probable", "bed", "brother", "egg", "ride", "cell", "believe", "fraction", "forest", "sit", "race", "window", "store", "summer", "train", "sleep", "prove", "lone", "leg", "exercise", "wall", "catch", "mount", "wish", "sky", "board", "joy", "winter", "sat", "written", "wild", "instrument", "kept", "glass", "grass", "cow", "job", "edge", "sign", "visit", "past", "soft", "fun", "bright", "gas", "weather", "month", "million", "bear", "finish", "happy", "hope", "flower", "clothe", "strange", "gone", "jump", "baby", "eight", "village", "meet", "root", "buy", "raise", "solve", "metal", "whether", "push", "seven", "paragraph", "third", "shall", "held", "hair", "describe", "cook", "floor", "either", "result", "burn", "hill", "safe", "cat", "century", "consider", "type", "law", "bit", "coast", "copy", "phrase", "silent", "tall", "sand", "soil", "roll", "temperature", "finger", "industry", "value", "fight", "lie", "beat", "excite", "natural", "view", "sense", "ear", "else", "quite", "broke", "case", "middle", "kill", "son", "lake", "moment", "scale", "loud", "spring", "observe", "child", "straight", "consonant", "nation", "dictionary", "milk", "speed", "method", "organ", "pay", "age", "section", "dress", "cloud", "surprise", "quiet", "stone", "tiny", "climb", "cool", "design", "poor", "lot", "experiment", "bottom", "key", "iron", "single", "stick", "flat", "twenty", "skin", "smile", "crease", "hole", "trade", "melody", "trip", "office", "receive", "row", "mouth", "exact", "symbol", "die", "least", "trouble", "shout", "except", "wrote", "seed", "tone", "join", "suggest", "clean", "break", "lady", "yard", "rise", "bad", "blow", "oil", "blood", "touch", "grew", "cent", "mix", "team", "wire", "cost", "lost", "brown", "wear", "garden", "equal", "sent", "choose", "fell", "fit", "flow", "fair", "bank", "collect", "save", "control", "decimal", "gentle", "woman", "captain", "practice", "separate", "difficult", "doctor", "please", "protect", "noon", "whose", "locate", "ring", "character", "insect", "caught", "period", "indicate", "radio", "spoke", "atom", "human", "history", "effect", "electric", "expect", "crop", "modern", "element", "hit", "student", "corner", "party", "supply", "bone", "rail", "imagine", "provide", "agree", "thus", "capital", "won't", "chair", "danger", "fruit", "rich", "thick", "soldier", "process", "operate", "guess", "necessary", "sharp", "wing", "create", "neighbor", "wash", "bat", "rather", "crowd", "corn", "compare", "poem", "string", "bell", "depend", "meat", "rub", "tube", "famous", "dollar", "stream", "fear", "sight", "thin", "triangle", "planet", "hurry", "chief", "colony", "clock", "mine", "tie", "enter", "major", "fresh", "search", "send", "yellow", "gun", "allow", "print", "dead", "spot", "desert", "suit", "current", "lift", "rose", "continue", "block", "chart", "hat", "sell", "success", "company", "subtract", "event", "particular", "deal", "swim", "term", "opposite", "wife", "shoe", "shoulder", "spread", "arrange", "camp", "invent", "cotton", "born", "determine", "quart", "nine", "truck", "noise", "level", "chance", "gather", "shop", "stretch", "throw", "shine", "property", "column", "molecule", "select", "wrong", "gray", "repeat", "require", "broad", "prepare", "salt", "nose", "plural", "anger", "claim", "continent", "oxygen", "sugar", "death", "pretty", "skill", "women", "season", "solution", "magnet", "silver", "thank", "branch", "match", "suffix", "especially", "fig", "afraid", "huge", "sister", "steel", "discuss", "forward", "similar", "guide", "experience", "score", "apple", "bought", "led", "pitch", "coat", "mass", "card", "band", "rope", "slip", "win", "dream", "evening", "condition", "feed", "tool", "total", "basic", "smell", "valley", "nor", "double", "seat", "arrive", "master", "track", "parent", "shore", "division", "sheet", "substance", "favor", "connect", "post", "spend", "chord", "fat", "glad", "original", "share", "station", "dad", "bread", "charge", "proper", "bar", "offer", "segment", "slave", "duck", "instant", "market", "degree", "populate", "chick", "dear", "enemy", "reply", "drink", "occur", "support", "speech", "nature", "range", "steam", "motion", "path", "liquid", "log", "meant", "quotient", "teeth", "shell", "neck"
];

// Sort words by length (shortest to longest)
let sortedWords = [];
// Text to display
let displayText = "Hello p5.js";
// Font object
let systemFont = 'Arial';
// Smoothing for angle
let smoothedAngle = 45;
let smoothingFactor = 0.06;
// Debug toggle
let showDebug = false;

// Reference for MediaPipe hand landmarks:
// 0: Wrist
// 1-4: Thumb (1 is closest to wrist, 4 is tip)
// 5-8: Index finger (5 is closest to wrist, 8 is tip)
// 9-12: Middle finger (9 is closest to wrist, 12 is tip)
// 13-16: Ring finger (13 is closest to wrist, 16 is tip)
// 17-20: Pinky finger (17 is closest to wrist, 20 is tip)

// Landmarks for palm calculation
const PALM_LANDMARKS = [0, 1, 5, 9, 13, 17]; // Wrist and base of each finger
const THUMB_TIP = 4;
const INDEX_TIP = 8;

function setup() {
    // Make the canvas as big as the window allows, keeping the video's 4:3 shape
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    createCanvas(640 * scaleFactor, 480 * scaleFactor);
    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();
    
    textFont(systemFont);
    textAlign(LEFT, BASELINE);
    
    // Sort words by length (shortest to longest)
    sortedWords = [...wordList].sort((a, b) => a.length - b.length);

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

    // Draw hand landmarks and angle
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

function onHandResults(results) {
    handResults = results.multiHandLandmarks;
}

function calculatePalmCenter(landmarks) {
    let xSum = 0;
    let ySum = 0;
    let zSum = 0;
    
    // Calculate average of palm landmarks
    for (let i = 0; i < PALM_LANDMARKS.length; i++) {
        const idx = PALM_LANDMARKS[i];
        xSum += landmarks[idx].x;
        ySum += landmarks[idx].y;
        zSum += landmarks[idx].z;
    }
    
    return {
        x: xSum / PALM_LANDMARKS.length,
        y: ySum / PALM_LANDMARKS.length,
        z: zSum / PALM_LANDMARKS.length
    };
}

function calculateAngle(a, b, c) {
    // Calculate angle between three points (in degrees)
    // a = point 1, b = vertex point, c = point 3
    
    // Calculate vectors
    const v1 = {
        x: a.x - b.x,
        y: a.y - b.y
    };
    
    const v2 = {
        x: c.x - b.x,
        y: c.y - b.y
    };
    
    // Calculate dot product
    const dotProduct = v1.x * v2.x + v1.y * v2.y;
    
    // Calculate magnitudes
    const v1Mag = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const v2Mag = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
    
    // Calculate angle in radians
    const angle = Math.acos(dotProduct / (v1Mag * v2Mag));
    
    // Convert to degrees
    return angle * (180 / Math.PI);
}

function drawHandLandmarks() {
    if (handResults && handResults.length > 0) {
        const landmarks = handResults[0]; // Get the first detected hand
        
        // Calculate palm center
        const palmCenter = calculatePalmCenter(landmarks);
        const palmCenterX = palmCenter.x * width;
        const palmCenterY = palmCenter.y * height;
        
        // Get thumb tip coordinates
        const thumbTip = landmarks[THUMB_TIP];
        const thumbTipX = thumbTip.x * width;
        const thumbTipY = thumbTip.y * height;
        
        // Get index finger tip coordinates
        const indexTip = landmarks[INDEX_TIP];
        const indexTipX = indexTip.x * width;
        const indexTipY = indexTip.y * height;
        
        // Calculate angle between thumb tip, palm center, and index tip
        const angle = calculateAngle(
            { x: thumbTipX, y: thumbTipY },
            { x: palmCenterX, y: palmCenterY },
            { x: indexTipX, y: indexTipY }
        );
        
        if (showDebug) {
            // Draw lines connecting the points
            stroke(0, 255, 0); // Green lines
            strokeWeight(3);
            line(thumbTipX, thumbTipY, palmCenterX, palmCenterY);
            line(palmCenterX, palmCenterY, indexTipX, indexTipY);
            
            // Draw the three key points
            
            // 1. Palm center (red)
            fill(255, 0, 0); // Red
            stroke(0);
            strokeWeight(2);
            ellipse(palmCenterX, palmCenterY, 30, 30);
            
            // 2. Thumb tip (cyan)
            fill(0, 255, 255); // Cyan
            ellipse(thumbTipX, thumbTipY, 25, 25);
            
            // 3. Index tip (magenta)
            fill(255, 0, 255); // Magenta
            ellipse(indexTipX, indexTipY, 25, 25);
            
            // Draw angle text (not mirrored)
            push();
            translate(width, 0);
            scale(-1, 1);
            fill(255, 255, 0); // Yellow
            stroke(0);
            strokeWeight(3);
            textSize(32);
            textAlign(CENTER, CENTER);
            text(angle.toFixed(1) + "°", width - palmCenterX, palmCenterY - 50);
            pop();
            
            // Draw labels for each point (not mirrored)
            push();
            translate(width, 0);
            scale(-1, 1);
            fill(255);
            stroke(0);
            strokeWeight(2);
            textSize(16);
            textAlign(CENTER, CENTER);
            text("Palm", width - palmCenterX, palmCenterY + 40);
            text("Thumb", width - thumbTipX, thumbTipY + 30);
            text("Index", width - indexTipX, indexTipY + 30);
            pop();
        }
        
        // Draw text along the line between thumb and index finger (not mirrored)
        push();
        translate(width, 0);
        scale(-1, 1);
        drawTextAlongThumbIndexLine(width - thumbTipX, thumbTipY, width - indexTipX, indexTipY, thumbTipX, thumbTipY, indexTipX, indexTipY);
        pop();
    }
}

function calculateFontSize(txt, lineLength) {
    // Use a base font size to measure text width
    let baseFontSize = 20;
    textSize(baseFontSize);
    let baseTextWidth = textWidth(txt);
    
    // Calculate the exact scale factor needed to make text width = line length
    let exactFontSize = (lineLength / baseTextWidth) * baseFontSize;
    
    // Verify the calculation by testing the actual width
    textSize(exactFontSize);
    let actualWidth = textWidth(txt);
    
    // If there's still a difference, apply a correction factor
    if (actualWidth > 0) {
        exactFontSize = exactFontSize * (lineLength / actualWidth);
    }
    
    // Constrain to reasonable bounds
    return constrain(exactFontSize, 6, 100);
}

function drawTextAlongLine(txt, x, y, angle, lineLength) {
    push(); // Save the current drawing state
    
    translate(x, y); // Move to the first point
    rotate(angle); // Rotate to match the angle of the line
    
    // Use a fixed font size
    let fixedFontSize = 24;
    textSize(fixedFontSize);
    textAlign(LEFT, BASELINE); // Ensure left alignment
    
    // Measure the text width at fixed size
    let textWidthAtFixedSize = textWidth(txt);
    
    // Calculate scale factor to make text fit the line
    let scaleFactor = lineLength / textWidthAtFixedSize;
    
    // Apply the scaling to both X and Y
    scale(scaleFactor, scaleFactor);
    
    fill(255);
    noStroke();
    
    // Draw the text at (0, 0) - it will be scaled to fit
    text(txt, 0, 0);
    
    pop(); // Restore the original state
}

function isLeftHand(landmarks) {
    // Simple heuristic: since camera is mirrored, if thumb is to the left of index finger, it's likely a left hand
    const thumbTip = landmarks[THUMB_TIP];
    const indexTip = landmarks[INDEX_TIP];
    return thumbTip.x < indexTip.x; // Flipped logic due to mirrored camera
}

function getWordByAngle(angle) {
    // Map angle from 8-90 degrees to word list index (0 to sortedWords.length-1)
    // Clamp angle to 8-90 range
    angle = constrain(angle, 8, 90);
    
    // Normalize to 0-1 range
    let normalizedAngle = (angle - 8) / (90 - 8);
    
    // Map to word index
    let wordIndex = Math.floor(normalizedAngle * (sortedWords.length - 1));
    
    return sortedWords[wordIndex];
}

function drawTextAlongThumbIndexLine(thumbX, thumbY, indexX, indexY, originalThumbX, originalThumbY, originalIndexX, originalIndexY) {
    // Calculate distance using original coordinates (before mirroring transformation)
    let distance = dist(originalThumbX, originalThumbY, originalIndexX, originalIndexY);
    
    // Determine if it's a left hand to decide text direction
    const landmarks = handResults[0];
    const leftHand = isLeftHand(landmarks);
    
    // Calculate the current pinch angle using original coordinates
    const palmCenter = calculatePalmCenter(landmarks);
    const palmCenterX = palmCenter.x * width;
    const palmCenterY = palmCenter.y * height;
    const currentAngle = calculateAngle(
        { x: originalThumbX, y: originalThumbY },
        { x: palmCenterX, y: palmCenterY },
        { x: originalIndexX, y: originalIndexY }
    );
    
    // Smooth the angle to prevent jumping
    smoothedAngle = lerp(smoothedAngle, currentAngle, smoothingFactor);
    
    // Get the word based on smoothed angle
    const currentWord = getWordByAngle(smoothedAngle);
    
    let startX, startY, endX, endY;
    
    if (leftHand) {
        // For left hand, draw from index to thumb
        startX = indexX;
        startY = indexY;
        endX = thumbX;
        endY = thumbY;
    } else {
        // For right hand, draw from thumb to index
        startX = thumbX;
        startY = thumbY;
        endX = indexX;
        endY = indexY;
    }
    
    // Calculate angle between points
    let angle = atan2(endY - startY, endX - startX);
    
    // Draw the text with baseline aligned to the line (pass distance for scaling)
    drawTextAlongLine(currentWord, startX, startY, angle, distance);
}

function keyPressed() {
    if (key === 'd' || key === 'D') {
        showDebug = !showDebug;
    }
}
function windowResized() {
    let scaleFactor = min(windowWidth / 640, windowHeight / 480);
    resizeCanvas(640 * scaleFactor, 480 * scaleFactor);
}
