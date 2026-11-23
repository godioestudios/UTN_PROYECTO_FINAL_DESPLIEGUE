import React, { createContext, useContext } from "react"
import { Outlet, useParams } from "react-router"
import useChannels from '../hooks/useChannels'

/*
Este contexto guarda a nivel de ruta los canales del workspace
determinado por el workspace_id de la url /workspace/:workspace_id

Consulta la api:
- /api/workspaces/:workspace_id/channels -> lista de canales

El canal seleccionado se deriva del channel_id de la url, sin pedir
un endpoint extra.
*/

const ChannelContext = createContext(null)

export function ChannelContextProvider() {

    const { workspace_id, channel_id } = useParams()

    const channels_state = useChannels(workspace_id, channel_id)

    return (
        <ChannelContext.Provider
            value={
                {
                    channel_id,
                    ...channels_state
                }
            }
        >
            <Outlet/>
        </ChannelContext.Provider>
    )
}

export function useChannelContext() {
    return useContext(ChannelContext)
}
