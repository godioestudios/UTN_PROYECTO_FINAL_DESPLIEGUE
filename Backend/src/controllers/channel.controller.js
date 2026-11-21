import * as channel_services from "../services/channel.services.js"

export async function getAllChanelsByWorkspaceId(request,response) {
    const canales_obtenidos = await channel_services.getChannelsByWorkspaceId(request.workspace._id)
    return response.status(200).send({
        ok: true,
        message : "Canales obtenidos correctamente",
        status: 200,
        data:{
            channels: canales_obtenidos
        }
    })
}



export async function createChannel(request,response) {
    const { name, description } = request.body
    const canal_creado = await channel_services.createChannel(
        name,
        description,
        request.workspace._id
    )
    return response.status(201).send({
        ok: true,
        message : "Canal Creado",
        status: 201,
        data:{
            channel : canal_creado
        }
    })
}

export async function getChannelById(request, response) {
    return response.status(200).send({
        ok: true,
        message: "Canal obtenido correctamente",
        status: 200,
        data: {
            channel: request.channel
        }
    })
}

export async function updateChannelById(request, response) {
    const { channel_id } = request.params
    const { name, description } = request.body

    const canal_actualizado = await channel_services.updateChannel(
        request.workspace._id,
        channel_id,
        name,
        description
    )

    return response.status(200).send({
        ok: true,
        message: "Canal actualizado correctamente",
        status: 200,
        data: {
            channel: canal_actualizado
        }
    })
}

export async function deleteChannelById(request, response) {
    const { channel_id } = request.params
    const canal_eliminado = await channel_services.deleteChannel(
        request.workspace._id,
        channel_id
    )

    return response.status(200).send({
        ok: true,
        message: "Canal eliminado correctamente",
        status: 200,
        data: {
            channel_deleted: canal_eliminado
        }
    })
}





