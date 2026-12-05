 useEffect(() => {
    if (imageSrc) {
      const img = new Image();
      img.onload = () => {
        console.log(img.src)
        setImageElement(img);
      };
      img.src = imageSrc;
      setObjectUrl(imageSrc);
      console.log(imageElement)
      console.log(imageSrc)
    }
    return () => {
      if (objectUrl && ! (typeof imageSrc === 'string')) {
        URL.revokeObjectURL(objectUrl)
      }
    };
  },[imageSrc]); 

  useEffect(() => {
    if (imageElement && canvasRef.current) {
      const ctxx = canvasRef.current;
      const canvas = document.getElementById('ICC');
      const ctx=ctxx.getContext("2d")
      const ratio= imageElement.height/imageElement.width
      console.log(imageElement.width)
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
      ctx.drawImage(imageElement, 5, 5, canvas.height/r1, canvas.height*r2);
      cropphoto(ctx,canvas.height/r1, canvas.height*r2,ratio);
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
      let y1=3
    let y2=3
    let y3 =canvas.height*r2-rr1
    let y4 = canvas.height*r2-rr1
    let x1=3
    let x2=canvas.height/r1+rr1
    let x3=canvas.height/r1+rr1
    let x4=3
    setrect({
    x1:x1,
    x2:x2,
    x3:x3,
    x4:x4,
    y1:y1,
    y2:y2,
    y3:y3,
    y4:y4
    })
    }
  }, [imageElement,imageSrc])



   const wid=imageElement.width/500
   const heigh=imageElement.height/500
   const imgw=imageElement.width - wid*(recline.X1)
   const imgh=imageElement.height - heigh*(recline.Y2)
    const myPics = document.getElementById("ICC");
   const canvas = document.getElementById("ICC"),
   
  ctx = imag.getContext("2d"),
  image = new Image();

// Wait for the sprite sheet to load
image.onload = () => {
  Promise.all([
    // Cut out two sprites from the sprite sheet
    
    createImageBitmap(image, recline.X1*wid, recline.Y1*heigh,imgw ,imgh),
  ]).then((sprites) => {
    console.log(recline.X2-recline.X1)
    console.log(imgw)
    // Draw each sprite onto the canvas
    ctx.drawImage(sprites[0], 0, 0,500,500);
  });
};

// Load the sprite sheet from an image file
image.src = imageSrcUrl;
