import React, { createContext, useContext, useEffect } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getAllChannels } from "../services/channelService"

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

    const {
        loading: channels_loading,
        response: channels_response,
        error: channels_error,
        sendRequest: sendChannelsRequest
    } = useRequest()

    function reloadChannels() {
        sendChannelsRequest(
            () => getAllChannels(workspace_id)
        )
    }

    useEffect(
        () => {
            sendChannelsRequest(
                () => getAllChannels(workspace_id)
            )
        },
        [workspace_id]
    )

    const channels = channels_response?.data?.channels || []
    const selected_channel = channels.find(
        channel => channel._id === channel_id
    ) || null

    return (
        <ChannelContext.Provider
            value={
                {
                    channel_id,
                    channels,
                    selected_channel,
                    channels_loading,
                    channels_response,
                    channels_error,
                    reloadChannels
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
