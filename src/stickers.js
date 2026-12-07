
import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setNewBitmapSource } from "./features/auth/imageitem";;
export default function Stickers() {
    const canvasRef = useRef(null);
    const dispatch = useDispatch()
    const imageSrc = useSelector(state => state.newitem.entities.imageUrl);
    const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
    const imageElement = useRef(null);
    const [height, setheight] = useState(0)
    const [width, setwidth] = useState(0)
    const [ratio, setratio] = useState(0)
    const [brush, setbrush] = useState(15)
    const [brushclr, setcolor] = useState('')
    const [inputr, setinputr] = useState(35)
    const [inputdeg, setideg] = useState(180)
    const deg = useRef(180)
    const [inputclr, seticolor] = useState('')
    const [inputtext, setitext] = useState('')
    const textwidth = useRef(0)
    const textheight = useRef(0)
    const textx = useRef(100)
    const texty = useRef(100)
    const mover = useRef(15)
    const movet = useRef(0)
    const stopb = useRef(false)
    const stopt = useRef(false)
    const textarr = useRef([])
    const chline = useRef({
        x: 0,
        y: 0
    })
    const chline1 = useRef({
        x: 0,
        y: 0
    })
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
    }, [imageSrcUrl]);
    function handlebrush(brwidth, color) {
        const canvas = document.getElementById('ICC');
        const ctx = canvas.getContext('2d');
        canvas.style.cursor = 'crosshair'
        // State variables to track the mouse
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;
        stopb.current = true
        // Configure the brush style
        if (color) {
            ctx.strokeStyle = color;
        } else {
            ctx.strokeStyle = "black";
        }
        if (brwidth) {
            ctx.lineWidth = brwidth;
        } else {
            ctx.lineWidth = brush;
        }       // Line thickness
        ctx.lineCap = 'round';       // Makes the strokes smooth and rounded
        ctx.lineJoin = 'round';      // Smoothes corners where lines meet
        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)
        // 1. When mouse button is pressed down
        canvas.addEventListener('pointerdown', (e) => {
            isDrawing = true;

            // Set the starting coordinates from the offset of the canvas
            lastX = e.offsetX * ratix;
            lastY = e.offsetY * ratiy;
        });

        // 2. When mouse is moving
        canvas.addEventListener('pointermove', (e) => {
            if (!isDrawing) return; // Stop the function if the user isn't clicking
            if (e.offsetX < width && e.offsetY < height) {
                if (stopb.current === true) {
                    ctx.beginPath();
                    ctx.moveTo(lastX, lastY);       // Start the path from the last recorded point
                    ctx.lineTo(e.offsetX * ratix, e.offsetY * ratiy); // Draw a line to the current mouse position
                    ctx.stroke();
                    lastX = e.offsetX * ratix;
                    lastY = e.offsetY * ratiy
                };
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
    function handlerangeb(event) {
        setbrush(Number(event.target.value))
        handlebrush(Number(event.target.value))
    }
    function handleinputclr(event) {
        const selectedColor = event.target.value
        setcolor(selectedColor)
        handlebrush(brush, event.target.value)

    }
    function filltext(color, size, text, tx, ty, rotate) {
        stopb.current = false
        const canvas = document.getElementById("ICC")
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.font = `${size}px arial`;

        ctx.clearRect(0, 0, 500, 500)
        const ctxx = canvasRef.current;
        const ratio = (imageElement.current).height / (imageElement.current).width
        console.log(imageSrcUrl.width)
        var r1 = 1
        var r2 = 1
        if (ratio > 1) {
            r2 = 1
            r1 = ratio
        } else if (ratio < 1) {
            r1 = 1
            r2 = ratio
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(imageElement.current, 0, 0, canvas.height / r1, canvas.height * r2)
        const chl = chline.current
        chl.x = textx.current
        chl.y = texty.current
        const inputtarr = textarr.current
        const textMetric = ctx.measureText(text);
        const textratio = (textMetric.width) / (text.length);
        const texx = textx.current
        inputtarr.forEach((element) => {
            if (tx && ty) {
                if (rotate) {
                    ctx.fillText("", chl.x, chl.y);
                } else {
                    ctx.fillText(element, chl.x, chl.y);
                }
                textx.current = tx
                texty.current = ty
            } else {

                ctx.fillText(element, chl.x, chl.y);


            }
            if (rotate) {
                ctx.save()
                ctx.translate(textx.current, texty.current)
                ctx.rotate(rotate)
                ctx.fillText(element, chl.x, chl.y);
                ctx.restore()
            }

            chl.x += ((element).length + 2) * textratio

            if (chl.x + (((element).length) * textratio) > width) {
                chl.y += textheight.current

                chl.x = texx
            }

        })
        const textMetrics = ctx.measureText(text);
        const textWidth = textMetrics.width;
        textwidth.current = textWidth
        const font = `${size}px Arial`;
        var h = textMetrics.fontBoundingBoxAscent + textMetrics.fontBoundingBoxDescent
        textheight.current = h
    }
    function filltextinput(event) {
        setitext(event.target.value)

        movet.current = event.target.value
        console.log(textwidth)
        const textt = event.target.value
        const textarrr = textt.split(" ")
        textarr.current = textarrr
        filltext(inputclr, inputr, event.target.value)
        const input = document.getElementById("canvasInput")
        input.addEventListener("keypress", function (event) {
            const chl = chline.current
            if (event.key === "Enter") {
                console.log(event.key)
                chl.y += textheight.current
                chl.x = textx.current
            }
        })
    }
    function handlerangei(event) {
        if (!imageSrcUrl) return
        setinputr(event.target.value)
        filltext(inputclr, event.target.value, inputtext)
        mover.current = event.target.value

    }
    function handleinputiclr(event) {
        seticolor(event.target.value)
        filltext(event.target.value, inputr, inputtext)
    }
    function handleimove() {
        const canvas = document.getElementById("ICC")
        const ctx = canvas.getContext("2d")
        ctx.fillRect(textx.current, texty.current, 35, 35);
        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)
        canvas.addEventListener('pointerdown', function (event) {
            console.log(textheight.current)
            // Calculate click coordinates relative to the canvas bounding box
            const rect = canvas.getBoundingClientRect();
            const clickX = (event.clientX - rect.left);
            const clickY = (event.clientY - rect.top);

            // 3. Hit testing: Check if the click is inside the shape bound
            if (clickX * ratix > textx.current && clickX * ratix < textx.current + 35) {
                if (clickY * ratiy > texty.current && clickY * ratiy < texty.current + 35) {
                    const canvas = document.getElementById('ICC');
                    const ctx = canvas.getContext('2d');
                    canvas.style.cursor = 'crosshair'
                    // State variables to track the mouse
                    let isDrawing = false;
                    let lastX = 0;
                    let lastY = 0
                    stopt.current = true
                    // 1. When mouse button is pressed down
                    canvas.addEventListener('pointerdown', (e) => {
                        isDrawing = true;
                        // Set the starting coordinates from the offset of the canvas
                        lastX = e.offsetX * ratix;
                        lastY = e.offsetY * ratiy;
                    });

                    // 2. When mouse is moving
                    canvas.addEventListener('pointermove', (e) => {
                        if (!isDrawing) return; // Stop the function if the user isn't clicking
                        const inputtarr = textarr.current
                        const textMetric = ctx.measureText(inputtext);
                        const textratio = (textMetric.width) / (inputtext.length);

                        if (stopt.current === true) {
                            filltext(inputclr, inputr, movet.current, lastX, lastY)     // Start the path from the last recorded point
                            filltext(inputclr, inputr, movet.current, e.offsetX * ratix, e.offsetY * ratiy)
                            lastX = e.offsetX * ratix;
                            lastY = e.offsetY * ratiy;
                        }




                    })

                    // 3. When mouse button is released
                    window.addEventListener('pointerup', () => {
                        ctx.lineWidth = 0

                        isDrawing = false;
                        stopt.current = false
                    });

                    // 4. Stop drawing if mouse leaves the canvas area entirely
                    canvas.addEventListener('pointerleave', () => {
                        isDrawing = false;
                    });
                }
            }
            // Execute your logic here

        });
    }
    function handlerangedeg(event) {
        if (!imageSrcUrl) return
        setideg(event.target.value)
        stopb.current = false
        const canvas = document.getElementById("ICC")
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = inputclr;
        ctx.font = `${inputr}px arial`;

        ctx.clearRect(0, 0, 500, 500)
        const ctxx = canvasRef.current;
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
        ctx.save()
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(imageElement.current, 0, 0, canvas.height / r1, canvas.height * r2);
        ctx.restore()
        ctx.save()
        ctx.translate(textx.current, texty.current)
        ctx.rotate((event.target.value - 180) * Math.PI / 180)
        deg.current = (event.target.value - 180) * Math.PI / 180
        const chl = chline1.current
        chl.x = 0
        chl.y = 0
        const inputtarr = textarr.current
        const textMetric = ctx.measureText(inputtext);
        const textratio = (textMetric.width) / (inputtext.length);
        const texx = textx.current
        inputtarr.forEach((element) => {
            ctx.fillText(element, chl.x, chl.y);
            chl.x += ((element).length + 2) * textratio
            if (chl.x + (((element).length) * textratio) > width - textx.current) {
                chl.y += textheight.current
                chl.x = 0
            }
        })
        ctx.restore()

        const textMetrics = ctx.measureText(inputtext);
        const textWidth = textMetrics.width;
        textwidth.current = textWidth
        const font = `${inputr}px Arial`;
        var h = textMetrics.fontBoundingBoxAscent + textMetrics.fontBoundingBoxDescent
        textheight.current = h
    }
    function Save() {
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
                        imgh = height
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
        <div class={"cropdiv"}>
            <div class="sidediv">
                <div id="seconddiv">
                    <button onClick={handlebrush}>Brush</button>
                    <div>
                        <label class="brushlabel">Colorpicker</label>
                        <input type="color" id="colorPicker" value={brushclr} onChange={handleinputclr} />
                    </div>
                    <div>
                        <label class="brushlabel">Brush size</label>
                        <input type="range" id="slider" min="5" max="30" value={brush} onChange={handlerangeb} step="1"></input>
                    </div>
                </div>
                <div id="seconddiv">
                    <button onClick={handleimove} >Dragtext</button>
                    <div>
                        <label class="brushlabel">Colorpicker</label>
                        <input type="color" id="colorPicker" value={inputclr} onChange={handleinputiclr} />
                    </div>
                    <div>
                        <label class="brushlabel">Text size</label>
                        <input type="range" id="slider" min="10" max="100" value={inputr} onChange={handlerangei} step="1"></input>
                    </div>
                    <input
                        type="text"
                        id="canvasInput"
                        placeholder="Type here..."
                        onChange={filltextinput}
                    />
                    <div>
                        <label class="brushlabel">Rotate</label>
                        <input type="range" id="slider" min="0" max="360" value={inputdeg} onChange={handlerangedeg} step="1"></input>
                    </div>
                    <button onClick={Save}>Save</button>
                </div>
            </div>
            <canvas id="ICC" ref={canvasRef} width={1000} height={1000} />
        </div>
    )
}