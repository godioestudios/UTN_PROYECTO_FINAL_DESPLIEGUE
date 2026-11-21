/*
La capa de servicios concentra la LOGICA DE NEGOCIO de los endpoints de membresias:
validaciones, reglas de membresia, tokens de invitacion y envio de mails.

El controller solo se encarga de HTTP (leer request, responder response)
y delega toda esta logica aca.
*/

import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import ENVIRONMENT from "../config/environment.config.js"
import mailer_transporter from "../config/mailer.config.js"
import member_repository from "../repositories/member.repository.js"
import user_repository from "../repositories/user.repository.js"
import ServerError from "../utils/error.util.js"
import { workspaceInvitationEmailTemplate } from "../utils/email-templates.js"

/*
Roles que cada rol de quien crea la membresia puede asignar.
- owner: puede crear 'admin' y 'user'
- admin: solo puede crear 'user'
El rol 'owner' no se asigna nunca desde este endpoint.
*/
const ASSIGNABLE_ROLES_BY_CALLER = {
    owner: ['admin', 'user'],
    admin: ['user']
}

/*
Roles que se pueden asignar al invitar a un miembro.
El rol 'owner' nunca se asigna mediante una invitacion.
*/
const INVITABLE_ROLES = ['admin', 'user']

/* El link de invitacion vence a los 7 dias */
const INVITATION_TOKEN_EXPIRATION = '7d'

/*
CREATE MEMBER (lógica del endpoint POST /api/workspaces/:workspace_id/members)
1. valida los datos
2. valida que quien crea la membresia pueda asignar ese rol (sino 403)
3. valida que exista un usuario con ese email
4. valida que el usuario no sea ya miembro del workspace
5. crea la membresia
*/
export async function createWorkspaceMember(email, workspace_id, rol, caller_role) {
    if (!email || !rol) {
        throw new ServerError("email y rol son campos requeridos", 400)
    }

    //owner puede asignar 'admin' o 'user'; admin solo 'user'. Cualquier otro rol se rechaza
    const assignable_roles = ASSIGNABLE_ROLES_BY_CALLER[caller_role] || []
    if (!assignable_roles.includes(rol)) {
        throw new ServerError(
            `No tienes permisos suficientes para crear un miembro con rol '${rol}'`,
            403
        )
    }

    const user_found = await user_repository.getByEmail(email)
    if (!user_found) {
        throw new ServerError("El usuario no existe", 404)
    }

    //Si ya tiene membresia en este workspace no se vuelve a agregar
    const existing_membership = await member_repository.getMembershipByUserAndWorkspace(user_found._id, workspace_id)
    if (existing_membership) {
        throw new ServerError("El usuario ya es miembro de este espacio de trabajo", 409)
    }

    return await member_repository.create(user_found._id, workspace_id, rol)
}

/*
INVITE MEMBER (lógica del endpoint POST /api/workspaces/:workspace_id/members/invite)
1. valida el email y el rol (admin o user)
2. valida que quien invita pueda asignar ese rol (sino 403)
3. valida que exista un usuario con ese email
4. valida que el usuario no sea ya miembro del workspace
5. crea la membresia con invitacion_aceptada en false
6. genera un token con expiracion y envia el mail con el link de aceptacion
*/
export async function inviteWorkspaceMember(
    email,
    rol = 'user',
    workspace_id,
    workspace_name,
    caller_role
) {
    if (!email || typeof email !== 'string') {
        throw new ServerError("email es un campo requerido", 400)
    }

    if (!INVITABLE_ROLES.includes(rol)) {
        throw new ServerError("El rol debe ser 'admin' o 'user'", 400)
    }

    //owner puede invitar 'admin' o 'user'; admin solo 'user'
    const assignable_roles = ASSIGNABLE_ROLES_BY_CALLER[caller_role] || []
    if (!assignable_roles.includes(rol)) {
        throw new ServerError(
            `No tienes permisos suficientes para invitar un miembro con rol '${rol}'`,
            403
        )
    }

    const user_found = await user_repository.getByEmail(email)
    if (!user_found) {
        throw new ServerError("El usuario no existe", 404)
    }

    //Si ya tiene membresia en este workspace no se vuelve a invitar
    const existing_membership = await member_repository.getMembershipByUserAndWorkspace(user_found._id, workspace_id)
    if (existing_membership) {
        throw new ServerError("El usuario ya es miembro de este espacio de trabajo", 409)
    }

    const member_created = await member_repository.create(
        user_found._id,
        workspace_id,
        rol,
        false
    )

    const invitation_token = jwt.sign(
        {
            member_id: member_created._id,
            workspace_id: workspace_id,
            email: email,
            purpose: 'workspace_invite'
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: INVITATION_TOKEN_EXPIRATION
        }
    )

    const invitation_url =
        ENVIRONMENT.URL_BACKEND
        + '/api/workspaces/'
        + workspace_id
        + '/members/accept-invite/'
        + invitation_token

    try {
        await mailer_transporter.sendMail(
            {
                to: email,
                from: ENVIRONMENT.GMAIL_USER,
                subject: `Invitacion a ${workspace_name}`,
                html: workspaceInvitationEmailTemplate(invitation_url, workspace_name)
            }
        )
    }
    catch (error) {
        //Si el mail no se pudo enviar, eliminamos la membresia para permitir reintentar
        await member_repository.deleteById(member_created._id)
        throw error
    }

    return member_created
}

/*
ACCEPT INVITATION (lógica del endpoint GET /api/workspaces/:workspace_id/members/accept-invite/:invitation_token)
1. valida que llegue el token
2. decodifica/valida el JWT (aca el vencimiento hace su trabajo)
3. valida que sea un token de invitacion y que corresponda al workspace
4. busca la membresia y la marca como aceptada
*/
export async function acceptWorkspaceInvitation(workspace_id, invitation_token) {
    if (!invitation_token || typeof invitation_token !== 'string') {
        throw new ServerError('Token de invitacion requerido', 400)
    }

    let token_payload
    try {
        token_payload = jwt.verify(
            invitation_token,
            ENVIRONMENT.JWT_SECRET_KEY
        )
    }
    catch (error) {
        throw new ServerError('El token de invitacion es invalido o expiro', 400)
    }

    if (token_payload.purpose !== 'workspace_invite') {
        throw new ServerError('El token de invitacion es invalido', 400)
    }

    if (String(token_payload.workspace_id) !== String(workspace_id)) {
        throw new ServerError('El token no corresponde a este espacio de trabajo', 400)
    }

    if (!mongoose.isValidObjectId(token_payload.member_id)) {
        throw new ServerError('El token de invitacion es invalido', 400)
    }

    const membership = await member_repository.getMembershipByIdAndWorkspace(
        token_payload.member_id,
        workspace_id
    )

    if (!membership) {
        throw new ServerError('Invitacion no encontrada', 404)
    }

    //Si ya fue aceptada, respondemos de forma idempotente
    if (membership.invitacion_aceptada) {
        return membership
    }

    return await member_repository.markInvitationAccepted(membership._id)
}

/*
DELETE MEMBER (lógica del endpoint DELETE /api/workspaces/:workspace_id/members/:member_id)
1. valida el id del miembro
2. busca la membresia dentro del workspace
3. evita eliminar al owner del workspace
4. elimina la membresia
*/
export async function removeWorkspaceMember(workspace_id, member_id) {
    if (!mongoose.isValidObjectId(member_id)) {
        throw new ServerError('member_id invalido', 400)
    }

    const membership = await member_repository.getMembershipByIdAndWorkspace(member_id, workspace_id)

    if (!membership) {
        throw new ServerError('Miembro no encontrado en este espacio de trabajo', 404)
    }

    if (membership.rol === 'owner') {
        throw new ServerError('No se puede eliminar al owner del espacio de trabajo', 403)
    }

    return await member_repository.deleteById(membership._id)
}

/*
GET MEMBERS (lógica del endpoint GET /api/workspaces/:workspace_id/members)
trae la lista de miembros (membresias) asociadas a un espacio de trabajo
*/
export async function getMembersByWorkspaceId(workspace_id) {
    return await member_repository.getAllMembershipsByWorkspaceId(workspace_id)
}
