import * as channel_message_services from "../services/channelMessage.services.js"

export async function getChannelMessages(request, response) {
    const messages = await channel_message_services.getMessagesByChannelId(request.channel._id)

    return response.status(200).send({
        ok: true,
        message: "Mensajes obtenidos correctamente",
        status: 200,
        data: {
            messages
        }
    })
}

export async function createChannelMessage(request, response) {
    const { contenido } = request.body

    const message = await channel_message_services.createChannelMessage(
        contenido,
        request.channel._id,
        request.user.id
    )

    return response.status(201).send({
        ok: true,
        message: "Mensaje enviado correctamente",
        status: 201,
        data: {
            message
        }
    })
}
