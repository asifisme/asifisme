import { withRuntimeBasePath } from "@/lib/utils";

/** Fetches one of the pictures in `public/` and returns its RGBA pixels. */
export async function loadPixels(path: string): Promise<Uint8ClampedArray> {
    const image = new Image();
    image.src = withRuntimeBasePath(path);
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("No canvas");
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}
