import { configureStore } from "@reduxjs/toolkit";
import changeitem from "../feachers/auth/mainstore.js";


const store = configureStore({
  reducer:{
    newitem:changeitem
  }
})

export default store;