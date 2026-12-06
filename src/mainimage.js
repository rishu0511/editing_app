import{ useRef, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const Mainimg = (props) => {
  const canvasRef = useRef(null);
  const imageSrc = useSelector(state => state.newitem.entities.imageUrl);
  const [imageElement, setImageElement] = useState(null);
  const [objectUrl, setObjectUrl] = useState(null);
  const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
    const [height,setheight]= useState(0)
  const [width,setwidth]= useState(0)
  const [ratio,setratio]= useState(0)
   const [rectobj,setrect]=useState({
    x1:0,
    x2:0,
    x3:0,
    x4:0,
    y1:0,
    y2:0,
    y3:0,
    y4:0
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
        setImageElement(bitmap)
        console.log(activeBitmap)
      const ctxx = canvasRef.current;
      const canvas = document.getElementById('ICC');
      const ctx=ctxx.getContext("2d")
      const ratio= activeBitmap.height/activeBitmap.width
      console.log(imageSrcUrl.width)
      var r1 =1
      var r2=1;
      if(ratio>1){
        r2=1
        r1=ratio
      }else if(ratio <1){
        r1=1
        r2=ratio
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(activeBitmap, 5, 5, canvas.height/r1, canvas.height*r2);
     
      setwidth(canvas.height/r1);
      setheight(canvas.height*r2)
      setratio(ratio)
      var rr1=0
    if(ratio<1){
      rr1=-3
    }else if(ratio>1){
      rr1=3
    }else{
      rr1=0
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
  function cropphoto(ctx,imgw,imgh,ratio){
    var r1=0
    if(ratio<1){
      r1=-3
    }else{
      r1=3
    }
    ctx.lineWidth=4;
    ctx.beginPath()
    ctx.moveTo(3,3)
    ctx.lineTo(imgw+r1, 3);
    ctx.lineTo(imgw+r1,imgh-r1)
    ctx.lineTo(0+3,imgh-r1)
    ctx.closePath()
    ctx.stroke()
  }; 
  return <div class="cropdiv">
    <canvas id="ICC" ref={canvasRef} width={1000} height={1000} />
  </div>
}
export default Mainimg;