import React, { createContext, useContext } from "react"
import { Outlet, useParams } from "react-router"
import useWorkspace from '../hooks/useWorkspace'

/*
Este contexto guarda a nivel de ruta los datos del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta la api:
- /api/workspaces/:workspace_id -> datos del workspace
*/

const WorkspaceContext = createContext(null)

export function WorkspaceProvider() {

    const { workspace_id } = useParams()

    const workspace_state = useWorkspace(workspace_id)

    return (
        <WorkspaceContext.Provider
            value={
                {
                    workspace_id,
                    ...workspace_state
                }
            }
        >
            <Outlet/>
        </WorkspaceContext.Provider>
    )
}

export function useWorkspaceContext() {
    return useContext(WorkspaceContext)
}
