import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setNewBitmapSource } from "./features/auth/imageitem";
export default function Adjust() {
  const canvasRef = useRef(null);
  const dispatch = useDispatch()
  const imageElement = useRef(null);
  const [imagee, setimge] = useState(null)
  const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
  const [height, setheight] = useState(0)
  const [width, setwidth] = useState(0)
  const [ratio, setratio] = useState(0)
  const [sat, setsat] = useState(100)
  const [con, setcon] = useState(100)
  const [br, setbr] = useState(100)
  const heigh = useRef(0)
  const widt = useRef(0)
  const [thermal, setthermal] = useState(100)
  const satref = useRef(0)
  const [rectobj, setrect] = useState({
    x1: 0,
    x2: 0,
    x3: 0,
    x4: 0,
    y1: 0,
    y2: 0,
    y3: 0,
    y4: 0
  })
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
  function handleloop(value, checkname) {
    if(!imageSrcUrl) return
    const canvas = document.getElementById("ICC")
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imageElement.current, 0, 0, width, height);

    // Draw original image onto canvas

    // Extract pixel array [R, G, B, A, R, G, B, A...]
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // 1. RGB -> HSL
      let [h, s, l] = rgbToHsl(r, g, b);

      // 2. Adjust Saturation (and clamp between 0 and 1)
      if (checkname === "saturate") {
        s = Math.min(1, Math.max(0, s * (1 - (value - 100) / 100)));

      } else if (checkname === "contrast") {
        l = 0.5 + (1 - ((value - 100) / 100)) * (l - 0.5);

        // Clamp Lightness strictly between 0 and 1
        l = Math.max(0, Math.min(1, l));
      } else if (checkname === "brightness") {
        l = Math.min(1, Math.max(0, l + ((value - 100) / 100)))
      }
      else if (checkname === "thermal") {
        const factor = Math.max(-100, Math.min(100, (value - 100) / 100)) / 100;

        // Loop through pixels 4 bytes at a time (R, G, B, A)

        // 2. Apply Temperature adjustments via HSL
        if (factor > 0) {
          // Warm adjustment: Shift hue toward Orange (30 degrees)
          let targetHue = 30;
          h = h + (targetHue - h) * factor * 0.15;

          // Warmth visually benefits from slightly higher saturation
          s = Math.min(100, s + (factor * 10));
        } else {
          // Cool adjustment: Shift hue toward Blue (220 degrees)
          let targetHue = 220;
          h = h + (targetHue - h) * Math.abs(factor) * 0.15;

          // Coolness often looks better with slightly lower saturation
          s = Math.max(0, s - (Math.abs(factor) * 5));
        }  // 3. HSL -> RGB
      }
      const [newR, newG, newB] = hslToRgb(h, s, l);

      // 4. Update the pixel array
      data[i] = newR;
      data[i + 1] = newG;
      data[i + 2] = newB;
      // data[i+3] is Alpha (opacity), left unchanged
    }
    ctx.putImageData(imageData, 0, 0);

    // Write altered pixel array back to canvas
    // 2. Convert to ImageBitmap asynchronously

  }

  const handlerange1 = (event) => {
    setsat(Number(event.target.value));
    const value = sat
    const canvas = canvasRef.current
    // Loop through pixels step by 4 (R, G, B, A)
    const prevValue = satref.current;
    handleloop(event.target.value, "saturate")
  }
  const handlerange2 = (event) => {
    setcon(Number(event.target.value))
    const value = con;
    handleloop(event.target.value, "contrast")
  }
  const handlerange3 = (event) => {
    setbr(Number(event.target.value));
    const value = br;
    handleloop(event.target.value, "brightness")
  }
  const handlerange4 = (event) => {
    setthermal(Number(event.target.value));
    const value = thermal;
    handleloop(event.target.value, "thermal")
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0; // achromatic (gray)
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h, s, l];
  }

  // Converts HSL [0-1, 0-1, 0-1] back to RGB [0, 255]
  function hslToRgb(h, s, l) {
    let r, g, b;

    if (s === 0) {
      r = g = b = l; // achromatic
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    // Clamp values to [0, 255] to mitigate occasional precision variations
    return [
      Math.min(255, Math.max(0, Math.round(r * 255))),
      Math.min(255, Math.max(0, Math.round(g * 255))),
      Math.min(255, Math.max(0, Math.round(b * 255)))
    ];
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

  // --- Usage Example ---
  // Assuming 'myCanvas' is your existing HTMLCanvasElement

  // saturationFactor: 0 = Grayscale, 1 = Original, >1 = Oversaturated

  return (
    <div class="cropdiv">
      <div class="sidediv">
        <div ><label id="label">Saturation</label><button onClick={Save}>save</button></div>
        <input type="range" class="slider" min="1" max="200" value={sat} onChange={handlerange1} step="1"></input>
        <div ><label id="label">Contrast</label><button onClick={Save}>save</button></div>
        <input type="range" class="slider" min="1" max="200" value={con} onChange={handlerange2} step="1"></input>
        <div ><label id="label">Brightness</label><button onClick={Save}>save</button></div>
        <input type="range" class="slider" min="1" max="200" value={br} onChange={handlerange3} step="1"></input>
        <div ><label id="label">Temperature</label><button onClick={Save}>save</button></div>
        <input type="range" class="slider" min="1" max="200" value={thermal} onChange={handlerange4} step="1"></input>
      </div>
      <canvas id="ICC" ref={canvasRef} width={1000} height={1000} />
    </div>
  )
}