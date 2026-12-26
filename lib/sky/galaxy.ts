/**
 * Paints the Milky Way once: a soft band of light with dark dust in front of it
 * and thousands of stars too faint to tell apart. It is only repainted when the
 * window changes size, so it costs nothing while the sky is moving.
 */

function hash(ix: number, iy: number): number {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function clouds(x: number, y: number, octaves: number): number {
    let sum = 0;
    let size = 0.5;
    for (let i = 0; i < octaves; i++) {
        sum += noise(x, y) * size;
        x = x * 2.03 + 17.1;
        y = y * 2.03 + 9.2;
        size *= 0.5;
    }
    return sum / (1 - Math.pow(0.5, octaves));
}

const smooth = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

export function paintGalaxy(
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
    dpr: number,
    random: () => number
): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // The band runs from the lower left to the upper right
    const slope = Math.min(1.15, Math.max(0.42, (height / width) * 0.85));
    const tilt = -Math.atan(slope);
    const ax = Math.cos(tilt);
    const ay = Math.sin(tilt);
    const unit = Math.max(420, Math.min(width, height));
    const centreX = width * 0.5;
    const centreY = height * 0.52;

    const light = (x: number, y: number) => {
        const dx = (x - centreX) / unit;
        const dy = (y - centreY) / unit;
        const along = dx * ax + dy * ay;
        const across = -dx * ay + dy * ax;
        const bend = across + 0.05 * Math.sin(along * 2.4 + 0.6);
        const wide = 0.2 + 0.05 * Math.sin(along * 1.7);
        // The bright heart of the galaxy sits on the lower left part
        const heart = Math.exp(-Math.pow((along + 0.55) / 0.5, 2));
        const band = Math.exp(-Math.pow(bend / (wide * (1 + heart * 0.4)), 2));
        return { along, bend, band, heart };
    };

    // ---- Glow and dust, painted small and enlarged softly ----
    const scale = Math.max(3, Math.sqrt((width * height) / 90_000));
    const w = Math.ceil(width / scale);
    const h = Math.ceil(height / scale);
    const small = document.createElement("canvas");
    small.width = w;
    small.height = h;
    const sctx = small.getContext("2d");
    if (!sctx) return;
    const image = sctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const { along, bend, band, heart } = light(x * scale, y * scale);
            if (band < 0.015) continue;
            const nx = along * 3.1 + 40;
            const ny = bend * 5.2 + 40;
            const glow = 0.45 + 0.85 * clouds(nx, ny, 4);
            const dust =
                smooth(0.46, 0.66, clouds(nx * 1.5 + 11, ny * 1.9 + 5, 5)) *
                Math.exp(-Math.pow(bend / 0.11, 2));
            const value =
                band * glow * (1 - 0.82 * dust) * (0.62 + heart * 0.6);
            const rose = smooth(0.62, 0.8, clouds(nx * 2.2 + 70, ny * 2.2, 3));
            const i = (y * w + x) * 4;
            image.data[i] = 128 + heart * 66 + rose * 46;
            image.data[i + 1] = 142 + heart * 26 - rose * 18;
            image.data[i + 2] = 186 - heart * 34 + rose * 4;
            image.data[i + 3] = Math.min(255, value * 40);
        }
    }
    sctx.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, w * scale, h * scale);

    // ---- Star dust, thickest where the band is bright and clear of dust ----
    const tries = Math.round(Math.min(9000, (width * height) / 150));
    for (let i = 0; i < tries; i++) {
        const x = random() * width;
        const y = random() * height;
        const { along, bend, band } = light(x, y);
        const dust = smooth(
            0.46,
            0.66,
            clouds(
                (along * 3.1 + 40) * 1.5 + 11,
                (bend * 5.2 + 40) * 1.9 + 5,
                3
            )
        );
        if (random() > 0.1 + band * 0.9 * (1 - dust * 0.8)) continue;
        // Many faint stars, very few bright ones
        const bright = Math.pow(random(), 5);
        const tint = random();
        ctx.fillStyle =
            tint < 0.3 ? "#ffe2bd" : tint < 0.72 ? "#f2f4ff" : "#c4d6ff";
        ctx.globalAlpha = 0.1 + bright * 0.42 + random() * 0.1;
        const size = 0.55 + bright * 0.65;
        ctx.fillRect(x, y, size, size);
    }

    // ---- One far-away neighbour galaxy ----
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(width * 0.36, height * 0.12);
    ctx.rotate(-0.55);
    ctx.scale(1, 0.32);
    const far = Math.min(30, 12 + width * 0.012);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, far);
    g.addColorStop(0, "rgba(255, 238, 214, 0.42)");
    g.addColorStop(0.16, "rgba(226, 212, 206, 0.17)");
    g.addColorStop(0.55, "rgba(166, 182, 224, 0.06)");
    g.addColorStop(1, "rgba(140, 164, 220, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, far, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
