import channel_message_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

const CONTENT_MAX_LENGTH = 4000

export async function getMessagesByChannelId(channel_id) {
    return await channel_message_repository.getAllMessagesByChannelId(channel_id)
}

export async function createChannelMessage(contenido, channel_id, user_id) {
    if (!contenido || typeof contenido !== 'string' || !contenido.trim()) {
        throw new ServerError("contenido es un campo requerido", 400)
    }

    if (contenido.trim().length > CONTENT_MAX_LENGTH) {
        throw new ServerError(
            `contenido no puede superar los ${CONTENT_MAX_LENGTH} caracteres`,
            400
        )
    }

    return await channel_message_repository.createMessage(
        contenido.trim(),
        channel_id,
        user_id
    )
}
