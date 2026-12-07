import { useRef, useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setNewBitmapSource } from "./features/auth/imageitem";
export default function Cropimg(props) {
    const canvasRef = useRef(null);
    const imageSrc = useSelector(state => state.newitem.entities.imageUrl);
    const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
    const imageElement = useRef(null);
    const [croptoggle, settoggle] = useState(false)
    const imagee = useState()
    const [height, setheight] = useState(0)
    const [width, setwidth] = useState(0)
    const [ratio, setratio] = useState(0)
    const dispatch = useDispatch()
    const Y2 = useRef(0)
    const Y1 = useRef(0)
    const topline = useRef({})
    const [objectUrl, setObjectUrl] = useState(null);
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
    const [R1, setr1] = useState(0)
    const [R2, setr2] = useState(0)
    useEffect(() => {
        if (!imageSrcUrl ) return;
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
                ctx.drawImage(imageElement.current, 5, 5, canvas.height / r1, canvas.height * r2);
                cropphoto(ctx, canvas.height / r1, canvas.height * r2, ratio);
                setwidth(canvas.height / r1);
                setheight(canvas.height * r2)
                setr1(r1)
                setr2(r2)
                setratio(ratio)
                var rr1 = 0
                if (ratio < 1) {
                    rr1 = -3
                } else if (ratio > 1) {
                    rr1 = 3
                } else {
                    rr1 = 0
                }
                let y1 = 8
                let y2 = 8

                let y3 = canvas.height * r2 - rr1
                let y4 = canvas.height * r2 - rr1
                let x1 = 15
                let x2 = canvas.height / r1 + rr1-5
                let x3 = canvas.height / r1 + rr1-5
                let x4 = 15             
                setrect({
                    x1: x1,
                    x2: x2,
                    x3: x3,
                    x4: x4,
                    y1: y1,
                    y2: y2,
                    y3: y3,
                    y4: y4
                })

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

    function cropphoto(ctx, ratio, ch1, chline) {
        const reccor = rectobj
        if (chline === "H1") {
            reccor.y1 = ch1
            reccor.y2 = ch1
        }
        if (chline === "H2") {
            reccor.y3 = ch1
            reccor.y4 = ch1
        }
        if (chline === "nullH1") {
            if (reccor.y1 > 3) {
                reccor.y1 = reccor.y1 - 2
                reccor.y2 = reccor.y2 - 2
            }
        }
        if (chline === "nullH2") {
            reccor.y3 = reccor.y3 + 2
            reccor.y4 = reccor.y4 + 2
        }
        if (chline === "V1") {
            reccor.x1 = ch1
            reccor.x4 = ch1
        }
        if (chline === "V2") {
            reccor.x2 = ch1
            reccor.x3 = ch1
        }
        if (chline === "nullV1") {
            if (reccor.x1 > 3) {
                reccor.x1 = reccor.x1 - 2
                reccor.x4 = reccor.x4 - 2
            }
        }
        if (chline === "nullV2") {
            if (reccor.x2 < width - 6) {
                reccor.x2 = reccor.x2 + 2
                reccor.x3 = reccor.x3 + 2
            }
        }
        let toplineobj = { X1: reccor.x1, X2: reccor.x2, Y1: reccor.y1, Y2: reccor.y2, X3: reccor.x3, X4: reccor.x4, Y3: reccor.y3, Y4: reccor.y4 }
        topline.current = toplineobj
        ctx.lineWidth = 20;
        ctx.beginPath()
        ctx.moveTo(reccor.x1, reccor.y1)
        ctx.lineTo(reccor.x2, reccor.y2);
        ctx.lineTo(reccor.x3, reccor.y3)
        ctx.lineTo(reccor.x4, reccor.y4)
        ctx.closePath()
        ctx.stroke()
    };

    function handlecrop() {
        const myPics = document.getElementById("ICC");
        const ctx = myPics.getContext("2d");
        cropphoto(ctx, ratio)
    }
    function cropLines(event, x1, x2, y1, y2, chline) {
        let istoprectline = false;
        const myPics = document.getElementById(event.target.id);
        const ctx = myPics.getContext("2d");
        const ratix = width / (350 / R1)
        const ratiy = height / (350 * R2)
        myPics.addEventListener("pointerdown", (e) => {
            // Get mouse position relative to contextcanvas
            const rect = myPics.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            // Re-draw the path (important for isPointInStroke)
            ctx.beginPath();

            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineWidth = 20;
            if (ctx.isPointInStroke(mouseX * ratix, mouseY * ratiy)) {
                istoprectline = true;
            }
        });
        myPics.addEventListener("pointermove", (e) => {
            const y1 = Y1.current
            if (istoprectline) {
                const lines = topline.current
                ctx.clearRect(0, 0, 1000, 1000)
                let y = 0
                if (topline.current.Y2 < height - 5) {
                    if (chline === "H1" || chline === "H2") {
                        if (Math.abs(lines.Y1 - lines.Y4) > 40) {
                            y = e.offsetY * ratiy
                        } else {
                            chline = "null" + chline
                        }
                    }
                    if (chline === "V1" || chline === "V2") {
                        if (Math.abs(lines.X1 - lines.X2) > 40) {
                            y = e.offsetX * ratix
                        } else {
                            chline = "null" + chline
                        }
                    }
                    ctx.drawImage(imageElement.current, 5, 5, width, height);
                    cropphoto(ctx, ratio, y, chline)
                } else {
                    rectobj.y1 = height - 10
                    rectobj.y2 = height - 10
                    ctx.drawImage(imageElement.current, 5, 5, width, height);
                    cropphoto(ctx, ratio, y)
                    istoprectline = false
                }
            }
        });
        window.addEventListener("pointerup", (e) => {
            if (istoprectline) {
                istoprectline = false;
            }
        });
    }
    function Handleclick(event) {
        const line = topline.current
        cropLines(event, line.X1, line.X2, line.Y1, line.Y2, "H1")
        cropLines(event, line.X3, line.X4, line.Y3, line.Y4, "H2")
        cropLines(event, line.X1, line.X4, line.Y1, line.Y4, "V1")
        cropLines(event, line.X2, line.X3, line.Y2, line.Y3, "V2")
    }

    const handlecut = useCallback(() => {
        if (!imageSrcUrl) return
        setrect({
            x1: 0,
            x2: 0,
            x3: 0,
            x4: 0,
            y1: 0,
            y2: 0,
            y3: 0,
            y4: 0
        })
        const imag = canvasRef.current
        if (!imag) return
        const recline = topline.current
        const myPics = document.getElementById("ICC");
        const ctx = myPics.getContext("2d");
        // Parameters: sourceImage, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeigh
        let unitmlt = 0
        if ((imageElement.current).width >= (imageElement.current).height) {
            unitmlt = (imageElement.current).width / 1000
        } else if ((imageElement.current).width < (imageElement.current).height) {
            unitmlt = (imageElement.current).height / 1000
        }
        const wid = (imageElement.current).width / 1000
        const heigh = (imageElement.current).height / 1000
        const imgw = unitmlt * (recline.X2) - unitmlt * (recline.X1)
        const imgh = unitmlt * (recline.Y3) - unitmlt * (recline.Y2)
        const canvas = document.getElementById("ICC"),
            image = new Image();

        // Wait for the sprite sheet to load
        image.onload = () => {
            Promise.all([
                // Cut out two sprites from the sprite sheet

                createImageBitmap(image, recline.X1 * unitmlt, recline.Y1 * unitmlt, imgw, imgh),
            ]).then((sprites) => {
                const Canvas = document.createElement('canvas');
                const ctxx = Canvas.getContext("2d")
                let wi = sprites[0].width
                let hi = sprites[0].height
                let rati = wi / hi
                if (wi > hi) {
                    wi = 1000
                    hi = 1000 / rati
                } else if (hi > wi) {
                    hi = 1000
                    wi = 1000 * rati
                }
                Canvas.width = wi
                Canvas.height = hi
                // Draw each sprite onto the canvas
                ctxx.drawImage(sprites[0], 0, 0, wi, hi);
                settoggle(true)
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
        }
        image.src = imageSrcUrl;
        // Load the sprite sheet from an image file
    })

    return <div class="cropdiv">
        <div class="sidediv">
            <button onClick={handlecrop}>Crop</button>
            <button onClick={handlecut}>Cut</button>
        </div>
        <canvas id="ICC" onClick={Handleclick} ref={canvasRef} width={1000} height={1000} />
    </div>
}