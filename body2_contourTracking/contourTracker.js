// contourTracker.js
// -----------------------------------------------------------------------------
// Takes a raw contour (a list of {x, y} points that changes shape AND point-count
// every frame) and turns it into a FIXED number of points that stay in a stable
// order from frame to frame, so they don't slide/jitter around the outline.
//
// Three steps, ported from openFrameworks' contourTracker:
//   1. resampleByCount   -> always get exactly `count` evenly-spaced points
//   2. bestRotationMatch -> the outline is a loop, so its "start" point can be
//      anywhere. Try every rotation and keep the one closest to the previous
//      frame. This is what stops the points from sliding around the body.
//   3. smoothing (lerp)  -> ease each point toward its new spot so it's calm.
// -----------------------------------------------------------------------------

class ContourTracker {
    constructor(count = 100, smoothing = 0.4) {
        this.count = count;          // how many points we always want (e.g. 100)
        this.smoothing = smoothing;  // 0 = snappy, 0.9 = very smooth/laggy
        this.prevFrame = null;       // last frame's matched points (used for ordering)
        this.smoothed = null;        // the eased points we actually draw
        this.center = { x: 0, y: 0 };
    }

    // Forget history (e.g. when the body disappears and comes back)
    reset() {
        this.prevFrame = null;
        this.smoothed = null;
    }

    // Resample a closed polyline to exactly `count` points, evenly spaced by
    // distance along the outline. (Like ofPolyline::getResampledByCount.)
    resampleByCount(points, count) {
        const n = points.length;
        if (n < 2) return [];

        // cum[i] = distance walked from point 0 up to point i (closed loop)
        const cum = new Float32Array(n + 1);
        for (let i = 0; i < n; i++) {
            const a = points[i];
            const b = points[(i + 1) % n];
            cum[i + 1] = cum[i] + Math.hypot(b.x - a.x, b.y - a.y);
        }
        const perimeter = cum[n];
        if (perimeter === 0) return [];

        const spacing = perimeter / count;
        const result = [];
        let seg = 0;
        for (let i = 0; i < count; i++) {
            const target = i * spacing;
            // advance to the segment that contains `target` (seg only moves forward)
            while (seg < n - 1 && cum[seg + 1] <= target) seg++;
            const segLen = cum[seg + 1] - cum[seg];
            const t = segLen > 0 ? (target - cum[seg]) / segLen : 0;
            const a = points[seg];
            const b = points[(seg + 1) % n];
            result.push({
                x: a.x + (b.x - a.x) * t,
                y: a.y + (b.y - a.y) * t,
            });
        }
        return result;
    }

    // The main entry point: pass the raw contour, get back `count` stable points.
    track(rawPoints) {
        if (!rawPoints || rawPoints.length < 3) return this.smoothed || [];

        // 1) always the same number of points
        let resampled = this.resampleByCount(rawPoints, this.count);
        if (resampled.length < this.count) return this.smoothed || [];

        // 2) rotate the loop so point i lines up with last frame's point i
        if (this.prevFrame) {
            resampled = this._bestRotationMatch(resampled, this.prevFrame);
        }

        // 3) ease toward the new positions (temporal smoothing)
        if (!this.smoothed) {
            this.smoothed = resampled.map(p => ({ x: p.x, y: p.y }));
        } else {
            const s = this.smoothing;
            for (let i = 0; i < this.count; i++) {
                this.smoothed[i].x = s * this.smoothed[i].x + (1 - s) * resampled[i].x;
                this.smoothed[i].y = s * this.smoothed[i].y + (1 - s) * resampled[i].y;
            }
        }

        this.prevFrame = resampled;

        // handy: the average position (centroid) of the tracked points
        let cx = 0, cy = 0;
        for (const p of this.smoothed) { cx += p.x; cy += p.y; }
        this.center.x = cx / this.count;
        this.center.y = cy / this.count;

        return this.smoothed;
    }

    // Try every cyclic shift of `pts` and keep the one whose points are, on
    // average, closest to `prev`. Uses squared distance (no sqrt) to stay fast.
    _bestRotationMatch(pts, prev) {
        const n = this.count;
        let bestStart = 0;
        let bestScore = Infinity;

        for (let offset = 0; offset < n; offset++) {
            let score = 0;
            for (let j = 0; j < n; j++) {
                const a = pts[(j + offset) % n];
                const b = prev[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                score += dx * dx + dy * dy;
                if (score >= bestScore) break; // early out: this offset is already worse
            }
            if (score < bestScore) {
                bestScore = score;
                bestStart = offset;
            }
        }

        const rotated = new Array(n);
        for (let i = 0; i < n; i++) rotated[i] = pts[(i + bestStart) % n];
        return rotated;
    }
}
