import React, { createContext, useContext, useEffect } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getWorkspaceMembers } from "../services/memberService"

/*
Este contexto guarda a nivel de ruta las membresias del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta la api:
- /api/workspaces/:workspace_id/members -> lista de membresias
*/

const MemberContext = createContext(null)

export function MemberProvider() {

    const { workspace_id } = useParams()

    const {
        loading: members_loading,
        response: members_response,
        error: members_error,
        sendRequest: sendMembersRequest
    } = useRequest()

    function reloadMembers() {
        sendMembersRequest(
            () => getWorkspaceMembers(workspace_id)
        )
    }

    useEffect(
        () => {
            sendMembersRequest(
                () => getWorkspaceMembers(workspace_id)
            )
        },
        [workspace_id]
    )

    return (
        <MemberContext.Provider
            value={
                {
                    members_loading,
                    members_response,
                    members_error,
                    reloadMembers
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
