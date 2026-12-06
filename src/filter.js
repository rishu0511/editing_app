import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setNewBitmapSource } from "./features/auth/imageitem";
export default function Filters() {
    const canvasRef = useRef(null);
    const dispatch = useDispatch()
    const imageElement = useRef(null);
    const [imagee, setimge] = useState(null)
    const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
    const [height, setheight] = useState(0)
    const [width, setwidth] = useState(0)
    const [ratio, setratio] = useState(0)
    const heigh = useRef(0)
    const widt = useRef(0)

    useEffect(() => {
        let isCurrent = true;
        let activeBitmap = null;

        async function renderBitmap() {
            if (!imageSrcUrl || !canvasRef.current) return;

            try {
                // Fetch raw binary from the serializable URL
                const response = await fetch(imageSrcUrl);
                const blob = await response.blob();

                // Asynchronously decode the blob into a high-performance ImageBitmap
                // Ref: https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap
                const bitmap = await window.createImageBitmap(blob);

                if (!isCurrent) {
                    bitmap.close(); // Clean up unused graphics memory
                    return;
                }

                activeBitmap = bitmap;
                imageElement.current = bitmap
                setimge(bitmap)
                console.log(activeBitmap)

                const ctxx = canvasRef.current;
                const canvas = document.getElementById('ICC');
                const ctx = ctxx.getContext("2d")
                const ratio = activeBitmap.height / activeBitmap.width
                console.log(imageSrcUrl.width)
                var r1 = 1
                var r2 = 1;
                if (ratio > 1) {
                    r2 = 1
                    r1 = ratio
                } else if (ratio < 1) {
                    r1 = 1
                    r2 = ratio
                }
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(imageElement.current, 0, 0, canvas.width / r1, canvas.width * r2);
                setwidth(canvas.height / r1);
                setheight(canvas.height * r2)
                setratio(ratio)
                var rr1 = 0
                if (ratio < 1) {
                    rr1 = -3
                } else if (ratio > 1) {
                    rr1 = 3
                } else {
                    rr1 = 0
                }



            } catch (error) {
                console.error("Bitmap rendering failed:", error);
            }
        }

        renderBitmap();

        return () => {
            isCurrent = false;
            // MDN Best Practice: Explicitly close out the graphics hardware context
        };
        console.log(activeBitmap)
    }, [imageSrcUrl]);

    function channelColorBurn(cb, cs) {
        if (cs === 0) return 0;
        const normCb = cb / 255;
        const normCs = cs / 255;
        const burned = 1 - Math.min(1, (1 - normCb) / normCs);
        return Math.round(burned * 255);
    }

    function applyFilter(type) {
        if(!imageSrcUrl) return
        const canvas = document.getElementById("ICC")
        const ctx = canvas.getContext('2d');
        ctx.drawImage(imageElement.current, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];

            // 1. Convert RGB to HSL

            // 2. Apply "Punch" Formula
            if (type === "F1") {
                let newR = Math.min(255, Math.max(0, r * 1.25 + 15));
                let newG = Math.min(255, Math.max(0, g * 1.10 + 10));
                let newB = Math.min(255, Math.max(0, b * 0.75 - 10));
                data[i] = Math.round(newR)
                data[i + 1] = Math.round(newG)
                data[i + 2] = Math.round(newB)
            } else if (type === "F2") {
                let newR = (r * 0.393) + (g * 0.769) + (b * 0.189);
                let newG = (r * 0.349) + (g * 0.686) + (b * 0.168);
                let newB = (r * 0.272) + (g * 0.534) + (b * 0.131);

                // 2. Add a slight warm fade (boost red/green channels slightly more)
                data[i] = Math.min(255, newR * 1.05);
                data[i + 1] = Math.min(255, newG * 0.98);
                data[i + 2] = Math.min(255, newB * 0.90);
            } else if (type === "F4") {
                r = Math.min(255, r * 1.08 + 10);
                g = Math.min(255, g * 1.05 + 5);
                b = Math.min(255, b * 1.02);

                // 2. High Contrast Transformation
                // Standard contrast adjustment centered at the midpoint (128)
                const factor = (259 * (20 + 255)) / (255 * (259 - 20));
                r = factor * (r - 128) + 128;
                g = factor * (g - 128) + 128;
                b = factor * (b - 128) + 128;

                // 3. Amp Warm Tones (Red/Yellow saturation booster)
                if (r > g && r > b) {
                    r = r * 1.10;
                    g = g * 1.05;
                }

                // 4. Subtle Tinting (Warm up shadows, push cool tones slightly toward greenish-turquoise)
                g = g * 1.02;
                b = b * 0.95;

                // 5. Hard boundaries containment [0, 255]
                data[i] = Math.max(0, Math.min(255, r));
                data[i + 1] = Math.max(0, Math.min(255, g));
                data[i + 2] = Math.max(0, Math.min(255, b));
                // Warmth visually benefits from slightly higher saturation
            } else if (type === "F3") {
                const sepiaR = (r * 0.393) + (g * 0.769) + (b * 0.189);
                const sepiaG = (r * 0.349) + (g * 0.686) + (b * 0.168);
                const sepiaB = (r * 0.272) + (g * 0.534) + (b * 0.131);

                // 4. Clamp values to 255 maximum and update the array
                data[i] = sepiaR > 255 ? 255 : sepiaR; // Red
                data[i + 1] = sepiaG > 255 ? 255 : sepiaG; // Green
                data[i + 2] = sepiaB > 255 ? 255 : sepiaB;
            } else if (type === "F5") {
                r = r * 1.15 + 10;
                g = g * 1.08 + 5;
                b = b * 0.90 + 2;

                // 2. Vintage Contrast Softening (Boost shadows, flatten highlights)
                r = r < 128 ? r + (128 - r) * 0.15 : r - (r - 128) * 0.05;
                g = g < 128 ? g + (128 - g) * 0.15 : g - (g - 128) * 0.05;
                b = b < 128 ? b + (128 - b) * 0.20 : b - (b - 128) * 0.05;

                // 3. Clamp values to keep them in the valid 0-255 RGB range
                data[i] = Math.min(255, Math.max(0, r));
                data[i + 1] = Math.min(255, Math.max(0, g));
                data[i + 2] = Math.min(255, Math.max(0, b));
            } else if (type === "F6") {
                r *= 0.95;
                g *= 0.95;
                b *= 0.95;

                // 2. Sepia Tint (0.3 mix)
                const sr = (r * 0.393 + g * 0.769 + b * 0.189);
                const sg = (r * 0.349 + g * 0.686 + b * 0.168);
                const sb = (r * 0.272 + g * 0.534 + b * 0.131);

                r = r * 0.7 + sr * 0.3;
                g = g * 0.7 + sg * 0.3;
                b = b * 0.7 + sb * 0.3;

                // 3. Saturation (1.3 multiplier)
                const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                r = gray + (r - gray) * 1.3;
                g = gray + (g - gray) * 1.3;
                b = gray + (b - gray) * 1.3;

                // 4. Contrast (1.3 factor around the midpoint 128)
                const contrastFactor = 1.3;
                r = 128 + (r - 128) * contrastFactor;
                g = 128 + (g - 128) * contrastFactor;
                b = 128 + (b - 128) * contrastFactor;

                // 5. Hue Rotate (-10 degrees)
                // Approximated color matrix for a slight -10deg shift (warms greens and shifts blues)
                const hr = 0.984 * r + 0.095 * g + 0.065 * b;
                const hg = -0.026 * r + 0.950 * g + 0.076 * b;
                const hb = 0.042 * r - 0.101 * g + 1.059 * b;

                // Clamp values between 0 and 255 and assign back
                data[i] = Math.min(255, Math.max(0, hr));
                data[i + 1] = Math.min(255, Math.max(0, hg));
                data[i + 2] = Math.min(255, Math.max(0, hb));
            } else if (type === "F7") {
                let gray = (r * 0.7 + g * 0.2 + b * 0.1);

                // 2. High Contrast Curve (Boost contrast using a sigmoidal shape)
                // Normalizes to 0-1 for mathematical ease, applies curve, maps back to 0-255
                let v = gray / 255;
                if (v < 0.5) {
                    v = 2 * v * v;
                } else {
                    v = 1 - 2 * (1 - v) * (1 - v);
                }
                gray = v * 255;

                // 3. Lower Gamma (Deepens the dark midtones and shadows)
                gray = Math.pow(gray / 255, 1.4) * 255;

                // 4. Colorization & Toning
                // Add a signature dark midnight-blue/cyan tint to the shadows (#222b6d style)
                // Keep highlights mostly neutral/desaturated
                let finalR = gray;
                let finalG = gray;
                let finalB = gray;

                if (gray < 128) {
                    // Shadows receive a subtle blue/cyan boost and slight red reduction
                    finalR = gray * 0.9;
                    finalG = gray * 0.95;
                    finalB = gray + (128 - gray) * 0.22;
                } else {
                    // Highlights stay stark and bright
                    finalB = gray * 1.05;
                }

                // Clamp the values to ensure they stay within the 0-255 boundary
                data[i] = Math.min(255, Math.max(0, finalR));     // Red
                data[i + 1] = Math.min(255, Math.max(0, finalG));     // Green
                data[i + 2] = Math.min(255, Math.max(0, finalB));
            } else if (type === "F8") {
                let newR = r * 1.5;
                let newG = g * 0.7;
                let newB = b * 1.2;

                // Ensure values stay within the valid 0-255 RGB range
                data[i] = Math.min(255, Math.max(0, newR));
                data[i + 1] = Math.min(255, Math.max(0, newG));
                data[i + 2] = Math.min(255, Math.max(0, newB));

            } else if (type === "F9") {
                data[i] = r * 1.2; // Increase Red
                data[i + 1] = g * 1.0; // Keep Green normal
                data[i + 2] = b * 0.7; // Reduce Blue
            } else if (type === "F10") {
                // 1. Slightly reduce red (warmer tones down)
                r = r * 0.90;

                // 2. Neutralize or slightly boost green/blue for icy tint
                g = g * 0.95;
                b = Math.min(255, b * 1.10);

                // 3. Optional contrast bump
                const factor = 1.1;
                r = factor * (r - 128) + 128;
                g = factor * (g - 128) + 128;
                b = factor * (b - 128) + 128;

                data[i] = clamp(r);
                data[i + 1] = clamp(g);
                data[i + 2] = clamp(b);
            }


            // 3. Convert HSL back to RGB

        }

        // Overwrite original image with updated pixels
        ctx.putImageData(imageData, 0, 0);
    }
    function clamp(value) {
        return Math.max(0, Math.min(255, value));
    }
    function handleF(event) {
        applyFilter("F5")
        if (event.target.value === "hefe") {
            applyFilter("F6")
        } else if (event.target.value === "gotham") {
            applyFilter("F7")
        } else if (event.target.value === "rose") {
            applyFilter("F8")
        } else if (event.target.value === "retro") {
            applyFilter("F9")
        } else if (event.target.value === "nordic") {
            applyFilter("F10")
        } else if (event.target.value === "golden") {
            applyFilter("F1")
        } else if (event.target.value === "vintage") {
            applyFilter("F2")
        } else if (event.target.value === "grayscale") {
            applyFilter("F3")
        } else if (event.target.value === "juno") {
            applyFilter("F4")
        }
    }
    function Save() {
        if(!imageSrcUrl) return
        const image = new Image();
        const canvas = canvasRef.current
        const ctx = canvas.getContext("2d")
        var imgw = (imageElement.current).width
        var imgh = (imageElement.current).height
        const ratios = imgw / imgh
        if (imgw > imgh) {
            if (imgw < 1000) {
                imgw = 1000
                imgh = 1000 / ratios
            }
        } else if (imgw < imgh) {
            if (imgh < 1000) {
                imgw = 1000 * ratios
                imgh = 1000
            }
        }
        // Wait for the sprite sheet to load
        getCanvasRectBlob(
            canvas,
            0, 0, imgw, imgh, imgw, imgh, // sx, sy, sw, sh (crop rectangle starting at x:50, y:50 with width:200, height:150)
            (blob) => {
                console.log("Extracted Blob:", blob);
                // You can now upload the blob, create an object URL, etc.
                const imgUrl = URL.createObjectURL(blob);
                const image = new Image();

                // Wait for the sprite sheet to load
                image.onload = () => {

                    Promise.all([
                        // Cut out two sprites from the sprite sheet

                        createImageBitmap(image, 0, 0, imgw, imgh),
                    ]).then((sprites) => {
                        // Draw each sprite onto the canvas
                        const Canvas = document.createElement('canvas');
                        const ctxx = Canvas.getContext("2d")
                        Canvas.width = width
                        Canvas.height = height
                        imgh=imgh
                        ctxx.drawImage(sprites[0], 0, 0, imgw, imgh);
                        Canvas.toBlob((blob) => {
                            // Create an object URL from the canvas blob
                            const objectUrl = URL.createObjectURL(blob);

                            // Example: assign it to a new image element
                            const img = document.createElement("img");
                            img.src = objectUrl;
                            console.log(img)
                            const imge = new Image();
                            imge.src = objectUrl;
                            imge.onload = () => {
                                dispatch(setNewBitmapSource({
                                    url: objectUrl
                                }));
                            };
                            // Optional: Release the object URL when finished to free memory
                            // URL.revokeObjectURL(objectUrl);
                        }, "image/jpeg");
                    });
                };
                image.src = imgUrl;
            },
            'image/jpeg',
            0.9 // Optional quality parameter for jpeg/webp
        );
    }
    function getCanvasRectBlob(sourceCanvas, sx, sy, sw, sh, dw, dh, callback, mimeType = 'image/jpeg', quality) {
        // 1. Create a temporary canvas with the dimensions of the rectangular portion
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = sw;
        tempCanvas.height = sh;

        const tempCtx = tempCanvas.getContext('2d');
        heigh.current = tempCanvas.height
        widt.current = tempCanvas.width
        // 2. Draw the specific rectangular portion from the source canvas
        tempCtx.drawImage(
            sourceCanvas,
            sx, sy, sw, sh,   // Source rectangle (x, y, width, height)
            0, 0, sw, sh     // Destination rectangle on temp canvas
        );

        // 3. Convert the temporary canvas to a Blob
        tempCanvas.toBlob((blob) => {
            callback(blob);
        }, mimeType, quality);
    }

    return (
        <div class="cropdiv" >
            <div class="sidediv">
                <button value={"golden"} onClick={handleF}>Golden</button>
                <button value={"vintage"} onClick={handleF} >vintage</button>
                <button value={"grayscale"} onClick={handleF} >Grescale</button>
                <button value={"juno"} onClick={handleF} >juno</button>
                <button value={"rise"} onClick={handleF} >Rise</button>
                <button value={"hefe"} onClick={handleF}>Hefe</button>
                <button value={"gotham"} onClick={handleF}>Gotham</button>
                <button value={"rose"} onClick={handleF}>Rose</button>
                <button value={"retro"} onClick={handleF}>Retro</button>
                <button value={"nordic"} onClick={handleF}>Nordic</button>
                <button onClick={Save}>Save</button>
            </div>
            <canvas id="ICC" ref={canvasRef} width={1000} height={1000} />
        </div>
    )
}