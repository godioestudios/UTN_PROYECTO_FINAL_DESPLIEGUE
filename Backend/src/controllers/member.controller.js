/*
El controller es la capa HTTP: lee lo que llega en el request,
delega la logica de negocio a la capa de servicios
y arma la response para el cliente.
*/

import * as member_services from "../services/member.services.js"

export async function getWorkspaceMembers (request, response) {
    //El servicio busca la lista de membresias del workspace
    const members_obtenidos = await member_services.getMembersByWorkspaceId(request.workspace._id)

    return response.status(200).send({
        ok: true,
        message: "Miembros obtenidos correctamente",
        status: 200,
        data: {
            members: members_obtenidos
        }
    })
}

export async function createWorkspaceMember (request, response){
    const { email, rol } = request.body

    //El servicio valida el rol permitido segun quien lo crea y que el usuario no sea ya miembro
    const member_created = await member_services.createWorkspaceMember(
        email,
        request.workspace._id,
        rol,
        request.membership.rol
    )

    return response.status(201).send({
        ok: true,
        message: "Miembro creado correctamente",
        status: 201,
        data: {
            member_created
        }
    })
}

export async function removeWorkspaceMember (request, response) {
    const { member_id } = request.params

    //El servicio valida el rol de quien elimina y protege owner/admin segun corresponda
    const member_deleted = await member_services.removeWorkspaceMember(
        request.workspace._id,
        member_id,
        request.membership.rol
    )

    return response.status(200).send({
        ok: true,
        message: "Miembro eliminado correctamente",
        status: 200,
        data: {
            member_deleted
        }
    })
}

export async function inviteWorkspaceMember (request, response) {
    const { email, rol } = request.body

    //El servicio valida el rol y los permisos, y envia el mail de invitacion
    const invitation = await member_services.inviteWorkspaceMember(
        email,
        rol,
        request.workspace._id,
        request.workspace.nombre,
        request.membership.rol
    )

    return response.status(201).send({
        ok: true,
        message: "Invitacion enviada correctamente",
        status: 201,
        data: {
            invitation
        }
    })
}
