import type {ReactNode} from 'react'
import {ActionSurfaces} from './action-surfaces-context'
/** Opt-in untuk alur yang memakai persetujuan permukaan tindakan terbaru, termasuk portal. */
export function ActionSurfacesProvider({children}:{children:ReactNode}){return <ActionSurfaces.Provider value>{children}</ActionSurfaces.Provider>}
