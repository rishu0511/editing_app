import {createSlice} from "@reduxjs/toolkit";
import { createAsyncThunk } from '@reduxjs/toolkit';
const initialState = {status:"idle",entities:{
    imageUrl:null,imagesrcurl:null
}}
const changeitem = createSlice({
    name:"items",
    initialState,
    reducers:{
        setNewBitmapSource(state,action){
          state.entities.imagesrcurl=action.payload.url
          console.log(action.payload)
        },
        setbufferurl(state,action){
                state.entities.imageUrl=action.payload.url                   
        }
    }
})

export const{setNewBitmapSource,setbufferurl} =changeitem.actions

export default changeitem.reducer