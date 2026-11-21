import mongoose from "mongoose"
import channel_repository from "../repositories/channel.repository.js"
import ServerError from "../utils/error.util.js"

function channelMiddleware() {
    return async function (request, response, next) {
        const { channel_id } = request.params

        if (!mongoose.isValidObjectId(channel_id)) {
            throw new ServerError("channel_id invalido", 400)
        }

        const channel = await channel_repository.getByIdAndWorkspace(
            channel_id,
            request.workspace._id
        )

        if (!channel) {
            throw new ServerError("Canal no encontrado en este espacio de trabajo", 404)
        }

        request.channel = channel
        next()
    }
}

export default channelMiddleware