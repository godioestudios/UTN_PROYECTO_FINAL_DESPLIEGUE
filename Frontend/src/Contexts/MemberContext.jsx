import React, { createContext, useContext } from "react"
import { Outlet, useParams } from "react-router"
import useMembers from '../hooks/useMembers'

/*
Este contexto guarda a nivel de ruta las membresias del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta la api:
- /api/workspaces/:workspace_id/members -> lista de membresias
*/

const MemberContext = createContext(null)

export function MemberProvider() {

    const { workspace_id } = useParams()

    const members_state = useMembers(workspace_id)

    return (
        <MemberContext.Provider
            value={
                {
                    ...members_state
                }
            }
        >
            <Outlet/>
        </MemberContext.Provider>
    )
}

export function useMemberContext() {
    return useContext(MemberContext)
}
