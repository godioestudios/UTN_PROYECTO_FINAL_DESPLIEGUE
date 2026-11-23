import { useEffect } from 'react'
import useRequest from './useRequest'
import { getAllChannels } from '../services/channelService'

function useChannels(workspace_id, channel_id) {
  const {
    loading: channels_loading,
    response: channels_response,
    error: channels_error,
    sendRequest
  } = useRequest()

  function reloadChannels() {
    sendRequest(() => getAllChannels(workspace_id))
  }

  useEffect(() => {
    reloadChannels()
  }, [workspace_id])

  const channels = channels_response?.data?.channels || []
  const selected_channel = channels.find(channel => channel._id === channel_id) || null

  return {
    channels,
    selected_channel,
    channels_loading,
    channels_response,
    channels_error,
    reloadChannels
  }
}

export default useChannels
