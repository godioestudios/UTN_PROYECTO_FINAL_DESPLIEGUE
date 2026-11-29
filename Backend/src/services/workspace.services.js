/*
La capa de servicios concentra la LOGICA DE NEGOCIO de cada endpoint:
aqui decidimos que se puede hacer y que no (validaciones, reglas de membresia, etc).

El controller solo se encarga de HTTP (leer request, responder response)
y delega toda esta logica acá.
*/

import workspace_repository from "../repositories/workspace.repository.js"
import member_repository from "../repositories/member.repository.js"
import channel_repository from "../repositories/channel.repository.js"
import channel_message_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

/*
GET ALL WORKSPACES (lógica del endpoint GET /api/workspace)
1. busca todas las membresias del usuario (sus espacios de trabajo y su rol en cada uno)
2. para cada espacio de trabajo busca su lista de miembros (nombre y rol)
*/
export async function getAllWorkspacesByUserId(user_id) {
    const workspaces_obtenidos = await member_repository.getAllWorkspaceByUserId(user_id)

    //Buscamos los miembros de cada workspace en paralelo
    const workspaces_con_miembros = await Promise.all(
        workspaces_obtenidos.map(async workspace => {
            const members = await member_repository.getAllMembershipsByWorkspaceId(workspace.workspace_id)
            return {
                ...workspace,
                members: members
            }
        })
    )

    return workspaces_con_miembros
}

/*
CREATE WORKSPACE (lógica del endpoint POST /api/workspace)
1. valida los datos
2. crea el workspace
3. crea la membresia 'owner' para el usuario que lo creo
*/
export async function createWorkspaceWithOwner(name, description, user_id) {
    if (!name || typeof name !== 'string' || !name.trim()) {
        throw new ServerError("name es un campo requerido", 400)
    }

    const workspace_created = await workspace_repository.createWorkspace(
        name.trim(),
        typeof description === 'string' ? description.trim() : description
    )

    const owner_membership = await member_repository.create(
        user_id,
        workspace_created._id,
        'owner'
    )

    return {
        workspace_created,
        owner_membership
    }
}

/*
DELETE WORKSPACE (lógica del endpoint DELETE /api/workspace/:workspace_id)
1. elimina los mensajes de los canales del workspace
2. elimina los canales del workspace
3. elimina todas las membresias asociadas a ese workspace
4. elimina el workspace
*/
export async function deleteWorkspaceWithMemberships(workspace_id) {
    const channels = await channel_repository.getAllChannelsByWorkpaceId(workspace_id)
    const channel_ids = channels.map(channel => channel._id)

    await channel_message_repository.deleteAllByChannelIds(channel_ids)
    await channel_repository.deleteAllByWorkspaceId(workspace_id)
    await member_repository.deleteAllMembershipsByWorkspaceId(workspace_id)
    await workspace_repository.deleteById(workspace_id)
}

/*
UPDATE WORKSPACE (lógica del endpoint PUT /api/workspace/:workspace_id)
1. valida los datos
2. actualiza nombre/descripcion del workspace
*/
export async function updateWorkspace(workspace_id, name, description) {
    if (!name || typeof name !== 'string' || !name.trim() || !description || typeof description !== 'string' || !description.trim()) {
        throw new ServerError("name y description son campos requeridos", 400)
    }

    return await workspace_repository.updateById(
        workspace_id,
        { nombre: name.trim(), description: description.trim() }
    )
}
