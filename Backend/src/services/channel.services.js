import mongoose from "mongoose"
import channel_repository from "../repositories/channel.repository.js"
import channel_message_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

export async function getChannelsByWorkspaceId(workspace_id) {
    return await channel_repository.getAllChannelsByWorkpaceId(workspace_id)
}

export async function createChannel(name, description, workspace_id) {
    if (!name || typeof name !== 'string' || !name.trim()) {
        throw new ServerError("name es un campo requerido", 400)
    }

    if (name.trim().length > 80) {
        throw new ServerError("name no puede superar los 80 caracteres", 400)
    }

    if (description !== undefined && typeof description !== 'string') {
        throw new ServerError("description debe ser un texto", 400)
    }

    if (description && description.length > 1000) {
        throw new ServerError("description no puede superar los 1000 caracteres", 400)
    }

    const existing = await channel_repository.findByNameAndWorkspace(name.trim(), workspace_id)
    if (existing) {
        throw new ServerError("Ya existe un canal con ese nombre en el espacio de trabajo", 409)
    }

    return await channel_repository.createChannel(name.trim(), description?.trim(), workspace_id)
}

export async function getChannelById(workspace_id, channel_id) {
    if (!mongoose.isValidObjectId(channel_id)) {
        throw new ServerError("channel_id invalido", 400)
    }

    const channel = await channel_repository.getByIdAndWorkspace(channel_id, workspace_id)
    if (!channel) {
        throw new ServerError("Canal no encontrado en este espacio de trabajo", 404)
    }

    return channel
}

export async function updateChannel(workspace_id, channel_id, name, description) {
    if (!mongoose.isValidObjectId(channel_id)) {
        throw new ServerError("channel_id invalido", 400)
    }

    if (!name || !name.trim()) {
        throw new ServerError("name es un campo requerido", 400)
    }

    if (name.trim().length > 80) {
        throw new ServerError("name no puede superar los 80 caracteres", 400)
    }

    if (description !== undefined && typeof description !== 'string') {
        throw new ServerError("description debe ser un texto", 400)
    }

    if (description && description.length > 1000) {
        throw new ServerError("description no puede superar los 1000 caracteres", 400)
    }

    const existing = await channel_repository.getByIdAndWorkspace(channel_id, workspace_id)
    if (!existing) {
        throw new ServerError("Canal no encontrado en este espacio de trabajo", 404)
    }

    const duplicate = await channel_repository.findByNameAndWorkspace(name.trim(), workspace_id)
    if (duplicate && duplicate._id.toString() !== channel_id) {
        throw new ServerError("Ya existe un canal con ese nombre en el espacio de trabajo", 409)
    }

    return await channel_repository.updateByIdAndWorkspace(
        channel_id,
        workspace_id,
        name.trim(),
        description?.trim()
    )
}

export async function deleteChannel(workspace_id, channel_id) {
    if (!mongoose.isValidObjectId(channel_id)) {
        throw new ServerError("channel_id invalido", 400)
    }

    const channel = await channel_repository.deleteByIdAndWorkspace(channel_id, workspace_id)
    if (!channel) {
        throw new ServerError("Canal no encontrado en este espacio de trabajo", 404)
    }

    await channel_message_repository.deleteAllByChannelId(channel_id)

    return channel
}
