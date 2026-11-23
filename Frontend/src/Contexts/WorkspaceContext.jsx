import React, { createContext, useContext, useEffect } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getWorkspaceById } from "../services/workspaceService"

/*
Este contexto guarda a nivel de ruta los datos del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta la api:
- /api/workspaces/:workspace_id -> datos del workspace
*/

const WorkspaceContext = createContext(null)

export function WorkspaceProvider() {

    const { workspace_id } = useParams()

    const {
        loading: workspace_loading,
        response: workspace_response,
        error: workspace_error,
        sendRequest: sendWorkspaceRequest
    } = useRequest()

    function reloadWorkspace() {
        sendWorkspaceRequest(
            () => getWorkspaceById(workspace_id)
        )
    }

    useEffect(
        () => {
            sendWorkspaceRequest(
                () => getWorkspaceById(workspace_id)
            )
        },
        [workspace_id]
    )

    return (
        <WorkspaceContext.Provider
            value={
                {
                    workspace_id,
                    workspace_loading,
                    workspace_response,
                    workspace_error,
                    reloadWorkspace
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
