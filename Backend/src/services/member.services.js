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
import workspace_repository from "../repositories/workspace.repository.js"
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
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
3. si el usuario ya es miembro aceptado del workspace, rechaza (409)
4. genera un token con expiracion y envia el mail:
   - sin cuenta -> el link abre el registro del frontend
   - con cuenta -> el link abre el login del frontend
No se crea la membresia todavia: se crea recien cuando el invitado se registra o acepta.
*/
export async function inviteWorkspaceMember(
    email,
    rol = 'user',
    workspace_id,
    workspace_name,
    caller_role
) {
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new ServerError("email es invalido", 400)
    }

    const normalized_email = email.trim().toLowerCase()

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

    const user_found = await user_repository.getByEmail(normalized_email)

    //Si ya tiene una membresia aceptada en este workspace no se vuelve a invitar
    if (user_found) {
        const existing_membership = await member_repository.getMembershipByUserAndWorkspace(user_found._id, workspace_id)
        if (existing_membership && existing_membership.invitacion_aceptada) {
            throw new ServerError("El usuario ya es miembro de este espacio de trabajo", 409)
        }
    }

    if (!ENVIRONMENT.URL_FRONTEND) {
        throw new ServerError('URL_FRONTEND no esta configurada', 500)
    }

    const invitation_token = jwt.sign(
        {
            email: normalized_email,
            workspace_id: workspace_id,
            rol: rol,
            purpose: 'workspace_invite'
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: INVITATION_TOKEN_EXPIRATION
        }
    )

    // Si el usuario ya existe (aunque no este verificado aun), debe ir a /login para no chocar con email duplicado en /register
    const frontend_path = user_found ? '/login' : '/register'
    const invitation_url =
        ENVIRONMENT.URL_FRONTEND
        + frontend_path
        + '?invitation_token='
        + invitation_token

    await mailer_transporter.sendMail(
        {
            to: normalized_email,
            from: ENVIRONMENT.GMAIL_USER,
            subject: `Invitacion a ${workspace_name}`,
            html: workspaceInvitationEmailTemplate(invitation_url, workspace_name)
        }
    )

    return { email: normalized_email, rol }
}

/*
Valida un token de invitacion y devuelve su payload.
No requiere que el usuario exista (sirve tambien para el registro).
*/
export async function validateWorkspaceInvitationToken(invitation_token) {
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

    if (!INVITABLE_ROLES.includes(token_payload.rol)) {
        throw new ServerError('El token de invitacion es invalido', 400)
    }

    if (!mongoose.isValidObjectId(token_payload.workspace_id)) {
        throw new ServerError('El token de invitacion es invalido', 400)
    }

    const workspace_found = await workspace_repository.getById(token_payload.workspace_id)
    if (!workspace_found) {
        throw new ServerError('Workspace no encontrado', 404)
    }

    return token_payload
}

/*
CREATE PENDING MEMBERSHIP (para el registro desde una invitacion)
1. usa el payload ya validado del token de invitacion
2. crea la membresia con invitacion_aceptada=false
   (se acepta recien cuando el usuario verifica su email)
*/
export async function createPendingMembershipForUser(invitation_payload, user) {
    return await member_repository.create(
        user._id,
        invitation_payload.workspace_id,
        invitation_payload.rol,
        false
    )
}

/*
ACCEPT PENDING INVITATIONS (lógica usada al verificar el email)
1. busca todas las membresias pendientes del usuario
2. las marca como aceptadas para que aparezcan en el home
*/
export async function acceptPendingInvitationsForUser(user_id) {
    return await member_repository.acceptPendingInvitationsByUserId(user_id)
}

/*
ACCEPT INVITATION (para un usuario ya registrado/autenticado)
1. valida el token de invitacion
2. exige que el email del usuario este verificado
3. exige que el email del usuario coincida con el de la invitacion
4. crea la membresia o, si ya existia pendiente, la marca como aceptada
*/
export async function acceptWorkspaceInvitationForUser(invitation_token, user) {
    const token_payload = await validateWorkspaceInvitationToken(invitation_token)

    if (!user.email_verificado) {
        throw new ServerError('Email no verificado', 403)
    }

    if (String(token_payload.email).toLowerCase() !== String(user.email).toLowerCase()) {
        throw new ServerError('El email no coincide con la invitacion', 403)
    }

    const existing_membership = await member_repository.getMembershipByUserAndWorkspace(
        user._id,
        token_payload.workspace_id
    )

    //Si ya era miembro aceptado, respondemos de forma idempotente
    if (existing_membership) {
        if (existing_membership.invitacion_aceptada) {
            return existing_membership
        }
        return await member_repository.markInvitationAccepted(existing_membership._id)
    }

    return await member_repository.create(
        user._id,
        token_payload.workspace_id,
        token_payload.rol,
        true
    )
}

/*
DELETE MEMBER (lógica del endpoint DELETE /api/workspaces/:workspace_id/members/:member_id)
1. valida el id del miembro
2. busca la membresia dentro del workspace
3. evita eliminar al owner del workspace y que un admin elimine a otro admin
4. elimina la membresia
*/
export async function removeWorkspaceMember(workspace_id, member_id, caller_role) {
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

    if (caller_role === 'admin' && membership.rol === 'admin') {
        throw new ServerError('Un admin no puede eliminar a otro admin', 403)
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
