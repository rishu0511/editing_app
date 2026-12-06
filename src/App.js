import './App.css';
import Mainimg from './mainimage';
import Adjust from './adjust';
import Cropimg from './cropimg';
import Filters from './filter';
import Stickers from './stickers';
import Mosaic from './mosaic';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { readFile, setNewBitmapSource } from "./features/auth/imageitem";;

const urll = state => state.newitem.entities
function App() {
  const imageSrc = useSelector(state => state.newitem.entities.imageUrl);
  const imageSrcUrl = useSelector(state => state.newitem.entities.imagesrcurl);
  const [hidecrop, setcrop] = useState(false)
  const [hidehome, sethome] = useState(true)
  const [adjust, setadjust] = useState(false)
  const [filters, setfilter] = useState(false)
  const [sticker, setstick] = useState(false)
  const [mosaic, setmo] = useState(false)
  const dispatch = useDispatch()
  const urlobj = useSelector(urll)
  const urlarr = Object.values(urlobj)
  const [v, setv] = useState(0)
  const [buttonclick, setclick] = useState("")
  const fileInput = document.getElementById('fileInput');
  const [togglebtn, settbtn] = useState(true)
  const [togglebtn2, settbtn2] = useState(true)

  const handlechange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Create a local memory pointer string safely supported by Redux
    const localBlobUrl = URL.createObjectURL(file);

    // Read details using an HTML Image object to determine baseline resolution
    const img = new Image();
    img.src = localBlobUrl;
    img.onload = () => {
      dispatch(setNewBitmapSource({
        url: localBlobUrl
      }));
    };
  };
  useEffect(() => {
    var width = window.innerWidth
    if (width < 900) {
      settbtn(false)
      settbtn2(true)
    }
    if (width > 900) {
      settbtn(true)
      settbtn2(false)
    }
    console.log(width)
  })
  const handleDownload = () => {
    if (!imageSrcUrl) return;

    // 1. Create a temporary anchor element
    const link = document.createElement('a');
    link.href = imageSrcUrl;

    // 2. Set the filename (forces download instead of opening in a new tab)
    link.download = 'home';

    // 3. Append to body, click, and clean up the DOM element
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  function handlebutton(event) {
    switch (event.target.value) {
      case "crop":
        setcrop(true)
        setadjust(false)
        setmo(false)
        sethome(false)
        setfilter(false)
        setstick(false)
        break
      case "adjust":
        setcrop(false)
        setadjust(true)
        sethome(false)
        setfilter(false)
        setmo(false)
        setstick(false)
        break
      case "home":
        setcrop(false)
        setadjust(false)
        sethome(true)
        setfilter(false)
        setmo(false)
        setstick(false)
        break
      case "filters":
        setcrop(false)
        setadjust(false)
        sethome(false)
        setmo(false)
        setfilter(true)
        setstick(false)
        break
      case "sticker":
        setcrop(false)
        setadjust(false)
        sethome(false)
        setfilter(false)
        setmo(false)
        setstick(true)
        break
      case "mosaic":
        setcrop(false)
        setadjust(false)
        sethome(false)
        setfilter(false)
        setstick(false)
        setmo(true)
        break
      default:
        setadjust(false)
        setcrop(false)

    }
  }
  return (
    <div className="App">
      <div class="title"><h1>Image Editor</h1></div>
      <div class="ebuttons">
        {togglebtn ? <div><button value={"home"} onClick={handlebutton}>Home</button>
          <button value={"crop"} onClick={handlebutton}>crops & cut</button>
          <button value={"adjust"} onClick={handlebutton} >Adjust</button>
          <button value={"filters"} onClick={handlebutton} >Filters</button>
          <button value={"sticker"} onClick={handlebutton} >Brush and Text</button>
          <button value={"mosaic"} onClick={handlebutton} >Mosaic and shapes</button> </div> : null}
        {togglebtn2 ? <select id="select" onChange={handlebutton}>
          <option value="home" >Home</option>
          <option value="crop" >crops & cut</option>
          <option value="adjust" >Adjust</option>
          <option value="filters" >Filters</option>
          <option value="sticker" >Brush and Text</option>
          <option value="mosaic" >Mosaic and shapes</option>
        </select> : null}

      </div>

      {hidehome ?
        <Mainimg /> : null}
      {hidehome ?
        <div class="canvas">
          <div>
            <input type="file" id="fileInput" accept="image/*" onChange={handlechange} />
          </div>
          <button id="download-btn" onClick={handleDownload}>Download</button>
        </div> :
        null}
      {adjust ? <Adjust /> : null}
      {hidecrop ? <Cropimg /> : null}
      {filters ? <Filters /> : null}
      {sticker ? <Stickers /> : null}
      {mosaic ? <Mosaic /> : null}
    </div>
  )
}
export default App;