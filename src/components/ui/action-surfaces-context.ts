import {createContext,useContext} from 'react'
export const ActionSurfaces=createContext(false)
export const useActionSurfaces=()=>useContext(ActionSurfaces)
