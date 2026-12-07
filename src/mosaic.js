
import { useRef, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setNewBitmapSource } from "./features/auth/imageitem";
import { setbufferurl } from "./features/auth/imageitem";;

export default function Mosaic() {
    const canvasRef = useRef(null);
    const dispatch = useDispatch()
    const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
    const imageUrl = useSelector(state => state.newitem.entities.imageUrl);
    const imageElement = useRef(null);
    const [height, setheight] = useState(0)
    const [width, setwidth] = useState(0)
    const [ratio, setratio] = useState(0)
    const [erase, seterase] = useState(0)
    const erasecor = useRef({
        x: 0,
        y: 0
    })
    const [inputesize, setesize] = useState(20)
    const [inputmsize, setmsize] = useState(20)
    const [inputblur, setblur] = useState(20)
    const stope = useRef(false)
    const stopm = useRef(false)
    const stops = useRef(false)
    const [inputsline, setsline] = useState(10)
    const [inputclr, setclr] = useState('black')
    const stcolor = useRef("black")
    const linewid = useRef(1)
    const heights = useRef(0)
    const widths = useRef(0)
    const [R1, setr1] = useState(0)
    const [R2, setr2] = useState(0)

    useEffect(() => {
        if (!imageSrcUrl) return;
        const canvas = document.getElementById('ICC');
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
        }, { passive: false });
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });
    })
    useEffect(() => {
        const imge = new Image();
        imge.src = imageSrcUrl;
        imge.onload = () => {
            dispatch(setbufferurl({
                url: imageSrcUrl
            }));
        };
    }, [])
    useEffect(() => {
        let isCurrent = true;
        let activeBitmap = null;

        async function renderBitmap() {
            if (!imageUrl || !canvasRef.current) return;

            try {
                // Fetch raw binary from the serializable URL
                const response = await fetch(imageUrl);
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
                console.log(activeBitmap)
                const ctxx = canvasRef.current;
                const canvas = document.getElementById('ICC');
                const ctx = ctxx.getContext("2d")
                const ratio = (imageElement.current).height / (imageElement.current).width
                console.log(imageUrl.width)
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
                ctx.drawImage(imageElement.current, 0, 0, canvas.height / r1, canvas.height * r2);
                setwidth(canvas.height / r1);
                setheight(canvas.height * r2)
                setr1(r1)
                setr2(r2)
                setratio(ratio)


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
    }, [imageUrl]);


    function handlebrush(linewidth) {
        const canvas = document.getElementById('ICC');
        const ctx = canvas.getContext('2d');
        canvas.style.cursor = 'crosshair'
        // State variables to track the mouse
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;

        // Configure the brush style
        ctx.strokeStyle = "black";
        if (linewidth) {
            ctx.lineWidth = linewidth;
        } else {
            ctx.lineWidth = 10;
        }
        stopm.current = false
        stope.current = true
        stops.current = false
        // Line thickness
        ctx.lineCap = 'round';       // Makes the strokes smooth and rounded
        ctx.lineJoin = 'round';      // Smoothes corners where lines meet
        const ecor = erasecor.current
        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)
        // 1. When mouse button is pressed down
        canvas.addEventListener('pointerdown', (e) => {
            isDrawing = true;
            // Set the starting coordinates from the offset of the canvas
            lastX = e.offsetX * ratix;
            lastY = e.offsetY * ratiy;
            const bounding = canvas.getBoundingClientRect();
            const X = e.clientX - bounding.left;
            const Y = e.clientY - bounding.top;
            ecor.x = X * ratix
            ecor.y = Y * ratiy
        });

        // 2. When mouse is moving
        canvas.addEventListener('pointermove', (e) => {
            if (!isDrawing) return; // Stop the function if the user isn't clicking

            if (e.offsetX * ratix < width && e.offsetY * ratiy < height) {
                if (stope.current === true) {
                    const pixel = ctx.getImageData(ecor.x, ecor.y, 1, 1);
                    const data = pixel.data;

                    const rgbColor = `rgb(${data[0]} ${data[1]} ${data[2]} / ${data[3] / 255})`;
                    ctx.strokeStyle = rgbColor;
                    ctx.beginPath();
                    ctx.moveTo(lastX, lastY);       // Start the path from the last recorded point
                    ctx.lineTo(e.offsetX * ratix, e.offsetY * ratiy); // Draw a line to the current mouse position
                    ctx.stroke();
                    lastX = e.offsetX * ratix;
                    lastY = e.offsetY * ratiy

                }

            }
        })

        // 3. When mouse button is released
        window.addEventListener('pointerup', () => {
            ctx.lineWidth = 0
            isDrawing = false;
        });

        // 4. Stop drawing if mouse leaves the canvas area entirely
        canvas.addEventListener('pointerleave', () => {
            isDrawing = false;

        });
    }
    function handlemosiac(size, amount) {
        const canvas = document.getElementById('ICC');
        const ctx = canvas.getContext('2d');
        canvas.style.cursor = 'crosshair'
        // State variables to track the mouse
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;

        ctx.strokeStyle = "black";
        stopm.current = true
        stope.current = false
        stops.current = false
        // Line thickness
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const ecor = erasecor.current
        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)


        canvas.addEventListener('pointerdown', (e) => {
            isDrawing = true;
            // Set the starting coordinates from the offset of the canvas
            lastX = e.offsetX * ratix;
            lastY = e.offsetY * ratiy;
            const bounding = canvas.getBoundingClientRect();
            const X = e.clientX - bounding.left;
            const Y = e.clientY - bounding.top;
            ecor.x = X * ratix
            ecor.y = Y * ratiy
        });

        // 2. When mouse is moving
        canvas.addEventListener('pointermove', (e) => {
            if (!isDrawing) return; // Stop the function if the user isn't clicking

            if (e.offsetX * ratix < width && e.offsetY * ratiy < height) {
                if (stopm.current === true) {
                    lastX = e.offsetX * ratix;
                    lastY = e.offsetY * ratiy
                    ctx.save();
                    ctx.beginPath();
                    if (size) {
                        ctx.arc(e.offsetX * ratix, e.offsetY * ratiy, size, 0, Math.PI * 2);
                    }
                    ctx.clip();
                    var blurAmoun = "10px"
                    if (amount) {
                        blurAmoun = `${amount}px`
                    } else {
                        blurAmoun = "10px"
                    }

                    // 3. Apply blur filter and redraw the image inside the clipped region
                    ctx.filter = `blur(${blurAmoun})`;
                    const ratio = (imageElement.current).height / (imageElement.current).width
                    var r1 = 1
                    var r2 = 1;
                    if (ratio > 1) {
                        r2 = 1
                        r1 = ratio
                    } else if (ratio < 1) {
                        r1 = 1
                        r2 = ratio
                    }

                    ctx.drawImage(imageElement.current, 0, 0, canvas.height / r1, canvas.height * r2);
                    // 4. Restore canvas state so subsequent drawings aren't clipped or blurred
                    ctx.restore();
                }




            }
        })

        // 3. When mouse button is released
        window.addEventListener('mouseup', () => {
            ctx.lineWidth = 0
            isDrawing = false;
        });

        // 4. Stop drawing if mouse leaves the canvas area entirely
        canvas.addEventListener('pointerleave', () => {
            isDrawing = false;

        });
    }
    function drawShape(x, y, radius, sides, ctx) {
        var points = sides || 5;
        ctx.beginPath();
        ctx.moveTo(x, y + radius);
        for (let i = 0; i < points + 1; i++) {
            var a = (2 * Math.PI) * i / points;
            ctx.lineTo(x + radius * Math.sin(a), y + radius * Math.cos(a));
        }
        ctx.closePath();

    }
    function drawcircle(shape) {

        const canvas = document.getElementById('ICC');
        const ctx = canvas.getContext('2d');
        canvas.style.cursor = 'crosshair'
        // State variables to track the mouse
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;

        // Configure the brush style
        stope.current = false
        stopm.current = false
        stops.current = true
        ctx.lineWidth = linewid.current;


        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)

        // Line thickness
        ctx.lineCap = 'round';       // Makes the strokes smooth and rounded
        ctx.lineJoin = 'round';      // Smoothes corners where lines meet
        let dx = 0
        let dy = 0
        // 1. When mouse button is pressed down
        canvas.addEventListener('pointerdown', (e) => {
            isDrawing = true;
            // Set the starting coordinates from the offset of the canvas
            lastX = e.offsetX;
            lastY = e.offsetY;
            const bounding = canvas.getBoundingClientRect();
            const X = e.clientX - bounding.left;
            const Y = e.clientY - bounding.top;
            dx = X * ratix
            dy = Y * ratiy

        });

        // 2. When mouse is moving
        canvas.addEventListener('pointermove', (e) => {
            if (!isDrawing) return; // Stop the function if the user isn't clicking

            if (e.offsetX * ratix < width && e.offsetY * ratiy < height) {
                if (stops.current === true) {
                    let cx = (dx + e.offsetX * ratix) / 2
                    let cy = (dy + e.offsetY * ratiy) / 2
                    let xp = Math.pow(e.offsetX * ratix - dx, 2)
                    let yp = Math.pow(e.offsetY * ratiy - dy, 2)
                    let sqt = Math.sqrt(xp + yp)
                    ctx.beginPath();

                    if (shape === "circle") {
                        if (cx + sqt / 2 < width - 5) {
                            if (cy + sqt / 2 < height - 5) {
                                ctx.arc(cx, cy, sqt / 2, 0, 2 * Math.PI);
                            }
                        }
                    } else if (shape === "box") {
                        ctx.rect(dx, dy, e.offsetX * ratix - dx - 5, e.offsetY * ratiy - dy - 5)
                    } else if (shape === "pentagon") {
                        if (cx + sqt / 2 < width - 5) {
                            if (cy + sqt / 2 < height - 5) {
                                drawShape(cx, cy, sqt / 2, 5, ctx)
                            }
                        }

                    } else if (shape === "hexagon") {
                        if (cx + sqt / 2 < width - 5) {
                            if (cy + sqt / 2 < height - 5) {
                                drawShape(cx, cy, sqt / 2, 6, ctx)
                            }
                        }

                    } else if (shape === "line") {
                        if (e.offsetX < width - 5) {
                            if (e.offsetY < height - 5) {
                                ctx.moveTo(dx, dy)
                                ctx.lineTo(e.offsetX * ratix, e.offsetY * ratiy)
                            }
                        }

                    }
                    var adjh = 0
                    var adjw = 0
                    if (width > height) {
                        adjh = 1 / 2
                        adjw = 0
                    } else if (width <= height) {
                        adjh = 0
                        adjw = 1 / 2
                    }
                    ctx.drawImage(imageElement.current, 0, 0, width - adjw, height - adjh);
                    ctx.strokeStyle = stcolor.current
                    ctx.lineWidth = linewid.current
                    ctx.stroke();
                }
            }
        })

        // 3. When mouse button is released
        window.addEventListener('pointerup', () => {
            ctx.lineWidth = 0
            isDrawing = false;
            if (imageUrl) {
                Save("buffurl")
            }

        });

        // 4. Stop drawing if mouse leaves the canvas area entirely
        canvas.addEventListener('pointerleave', () => {
            isDrawing = false;


        });

    }
    function handlemos() {
        handlemosiac(inputmsize, inputblur)
    }
    function handleerase() {
        handlebrush(inputesize)
    }
    function handleeraserange(event) {
        setesize(event.target.value)
        handlebrush(event.target.value)
    }
    function handlemosrange(event) {
        setmsize(event.target.value)
        handlemosiac(event.target.value, inputblur)
    }
    function handleblurrange(event) {
        setblur(event.target.value)
        handlemosiac(inputmsize, event.target.value)
    }
    function handlecircle() {
        drawcircle("circle")
    }
    function handlebox() {
        drawcircle("box")
    }
    function handlepent(event) {
        if (event.target.value === "pent") {
            drawcircle("pentagon")
        } else if (event.target.value === "hex") {
            drawcircle("hexagon")
        } else if (event.target.value === "line") {
            drawcircle("line")
        }

    }
    function handleslinerange(event) {
        setsline(event.target.value)
        linewid.current = event.target.value
    }
    function handleinputsclr(event) {
        setclr(event.target.value)
        stcolor.current = event.target.value
    }
    function Save(distype) {
        if (!canvasRef.current || !imageUrl) return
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
                                if (distype === "buffurl") {
                                    dispatch(setbufferurl({
                                        url: objectUrl
                                    }));
                                } else if (distype === "savemain") {
                                    dispatch(setNewBitmapSource({
                                        url: objectUrl
                                    }));
                                }

                            };
                            // Optional: Release the object URL when finished to free memory
                            // URL.revokeObjectURL(objectUrl);
                        }, "image/jpeg");
                    });
                };
                image.src = imgUrl;
            },
            'image/jpeg',
            1 // Optional quality parameter for jpeg/webp
        );
    }
    function getCanvasRectBlob(sourceCanvas, sx, sy, sw, sh, dw, dh, callback, mimeType = 'image/jpeg', quality) {
        // 1. Create a temporary canvas with the dimensions of the rectangular portion
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = sw;
        tempCanvas.height = sh;
        heights.current = tempCanvas.height
        widths.current = tempCanvas.width
        const tempCtx = tempCanvas.getContext('2d');
        // 2. Draw the specific rectangular portion from the source canvas
        tempCtx.drawImage(
            sourceCanvas,
            sx, sy, sw, sh,   // Source rectangle (x, y, width, height)
            0, 0, sw, sh     // Destination rectangle on temp canvas
        );

        // 3. Convert the temporary canvas to a Blob
        tempCanvas.toBlob((blob) => {
            callback(blob);
        }, mimeType, quality)
    }
    function handleSave() {
        Save("savemain")
    }
    return (
        <div class="cropdiv">
            <div class="sidediv">
                <div id="seconddivv">
                    <button onClick={handleerase}>Erase</button>
                    <div>
                        <label class="brushlabel">Erase Size</label>
                        <input type="range" id="slider" min="0" max="40" value={inputesize} onChange={handleeraserange} step="1"></input>
                    </div>
                    <button onClick={handleSave}>Save</button>
                </div>
                <div id="seconddivv1">
                    <button onClick={handlemos}>Mosaic</button>
                    <div>
                        <label class="brushlabel">Brush Size</label>
                        <input type="range" id="slider" min="0" max="40" value={inputmsize} onChange={handlemosrange} step="1"></input>
                    </div>
                    <div>
                        <label class="brushlabel">Blur amount</label>
                        <input type="range" id="slider" min="0" max="20" value={inputblur} onChange={handleblurrange} step="1"></input>
                    </div>
                    <button onClick={handleSave}>Save</button>
                </div>
                <div id="seconddivv2">
                    <button>shapes</button>
                    <div>
                        <button onClick={handlecircle}>Circle</button>
                        <button onClick={handlebox}>Box</button>
                        <button value={"line"} onClick={handlepent}>line</button>
                        <button value={"pent"} onClick={handlepent}>Pentagon</button>
                        <button value={"hex"} onClick={handlepent}>hexagon</button>
                    </div>
                    <div>
                        <label class="brushlabel">Line width</label>
                        <input type="range" id="slider" min="1" max="40" value={inputsline} onChange={handleslinerange} step="1"></input>
                    </div>
                    <div>
                        <label class="brushlabel">Colorpicker</label>
                        <input type="color" id="colorPicker" value={inputclr} onChange={handleinputsclr} />
                    </div>
                    <button onClick={handleSave}>Save</button>

                </div>

            </div>
            <canvas id="ICC" ref={canvasRef} width={1000} height={1000} />

        </div>
    )
}