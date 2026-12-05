import { configureStore } from "@reduxjs/toolkit";
import changeitem from "../features/auth/imageitem.js";


const store = configureStore({
  reducer:{
    newitem:changeitem
  }
})

export default store;