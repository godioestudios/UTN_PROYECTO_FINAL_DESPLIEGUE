import express from 'express'
import {
    getWorkspaceMembers,
    createWorkspaceMember,
    removeWorkspaceMember,
    inviteWorkspaceMember,
    acceptWorkspaceInvitation
} from '../controllers/member.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'

const member_router = express.Router({ mergeParams: true })

/*
(Autentified, todos) GET /api/workspaces/:workspace_id/members
    Traer la lista de miembros (membresias) asociadas a un espacio de trabajo
*/

/**
 * @openapi
 * /api/workspaces/{workspace_id}/members:
 *   get:
 *     summary: Lista los miembros del workspace
 *     description: |
 *       Devuelve la lista de membresias del workspace proyectada como
 *       (id del miembro, nombre del usuario y rol). Requiere ser miembro
 *       del workspace (cualquier rol).
 *     tags: [Workspaces]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId del workspace en MongoDB
 *         example: 6aabb222190ff6061955c002
 *     responses:
 *       200:
 *         description: Lista de miembros del workspace
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 status: { type: 'integer' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     members:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MemberListItem'
 *             example:
 *               ok: true
 *               message: Miembros obtenidos correctamente
 *               status: 200
 *               data:
 *                 members:
 *                   - member_id: 6aabb111190ff6061955c001
 *                     member_nombre: maria
 *                     member_rol: owner
 *                   - member_id: 6aabb333190ff6061955c003
 *                     member_nombre: pepe
 *                     member_rol: user
 *       400:
 *         description: Falta el header Authorization o esta malformado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 400
 *               message: Auth header is requered
 *       401:
 *         description: El token de sesion es invalido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 401
 *               message: Auth token is invalid!
 *       403:
 *         description: El usuario autenticado no es miembro del workspace
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 403
 *               message: No eres miembro de este espacio de trabajo
 *       404:
 *         description: No existe un workspace con ese id
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 404
 *               message: Workspace no encontrado
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable503'
 */
member_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    getWorkspaceMembers
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/members/{member_id}:
 *   delete:
 *     summary: Elimina un miembro del workspace
 *     description: |
 *       Elimina la membresia indicada del workspace. Requiere rol `owner` o
 *       `admin`. No se puede eliminar a un miembro con rol `owner`.
 *     tags: [Workspaces]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId del workspace en MongoDB
 *         example: 6aabb222190ff6061955c002
 *       - in: path
 *         name: member_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId de la membresia a eliminar
 *         example: 6aabb333190ff6061955c003
 *     responses:
 *       200:
 *         description: Membresia eliminada (devuelve el documento eliminado)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 status: { type: 'integer' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     member_deleted:
 *                       $ref: '#/components/schemas/Membership'
 *             example:
 *               ok: true
 *               message: Miembro eliminado correctamente
 *               status: 200
 *               data:
 *                 member_deleted:
 *                   _id: 6aabb333190ff6061955c003
 *                   fk_id_usuario: 6aabff9a190ff6061955c889
 *                   fk_id_espacio_trabajo: 6aabb222190ff6061955c002
 *                   rol: user
 *                   fecha_creacion: '2026-09-17T14:56:26.249Z'
 *                   activo: true
 *                   invitacion_aceptada: true
 *       400:
 *         description: Header de auth faltante/malformado o member_id invalido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               member_id_invalido:
 *                 summary: El member_id no es un ObjectId valido
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: member_id invalido
 *               auth_header_faltante:
 *                 summary: Header Authorization ausente
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: Auth header is requered
 *       401:
 *         description: El token de sesion es invalido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 401
 *               message: Auth token is invalid!
 *       403:
 *         description: No es miembro, no tiene rol owner/admin o intenta eliminar un owner
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               sin_membresia:
 *                 summary: No es miembro
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No eres miembro de este espacio de trabajo
 *               rol_insuficiente:
 *                 summary: Es miembro pero sin owner/admin
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No tienes permisos suficientes para hacer esta operacion
 *               owner_protegido:
 *                 summary: Intenta eliminar a un owner
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No se puede eliminar al owner del espacio de trabajo
 *       404:
 *         description: No existe el workspace o la membresia en ese workspace
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               workspace_inexistente:
 *                 summary: Workspace inexistente
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: Workspace no encontrado
 *               miembro_inexistente:
 *                 summary: Membresia inexistente en el workspace
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: Miembro no encontrado en este espacio de trabajo
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable503'
 */
member_router.delete(
    '/:member_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    removeWorkspaceMember
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/members/invite:
 *   post:
 *     summary: Invita a un usuario a un workspace
 *     description: |
 *       Verifica que el usuario exista y que no tenga ya una membresia en el
 *       workspace, crea la membresia con `invitacion_aceptada: false` y envia
 *       un mail con un token de invitacion que vence en 7 dias. Requiere rol
 *       `owner` o `admin`. El rol invitado solo puede ser `admin` o `user`;
 *       si se omite, se usa `user`.
 *     tags: [Workspaces]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId del workspace en MongoDB
 *         example: 6aabb222190ff6061955c002
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: pepe@mail.com
 *                 description: Email del usuario a invitar
 *               rol:
 *                 type: string
 *                 enum: [admin, user]
 *                 default: user
 *                 example: user
 *                 description: Rol con el que se crea la membresia
 *     responses:
 *       201:
 *         description: Membresia creada y mail de invitacion enviado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 status: { type: 'integer' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     member_invited:
 *                       $ref: '#/components/schemas/Membership'
 *             example:
 *               ok: true
 *               message: Invitacion enviada correctamente
 *               status: 201
 *               data:
 *                 member_invited:
 *                   _id: 6aabb333190ff6061955c003
 *                   fk_id_usuario: 6aabff9a190ff6061955c889
 *                   fk_id_espacio_trabajo: 6aabb222190ff6061955c002
 *                   rol: user
 *                   fecha_creacion: '2026-09-17T14:56:26.249Z'
 *                   activo: true
 *                   invitacion_aceptada: false
 *       400:
 *         description: Header invalido, email faltante o rol no permitido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               email_requerido:
 *                 summary: Falta el email
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: email es un campo requerido
 *               rol_invalido:
 *                 summary: Rol distinto de admin/user
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El rol debe ser 'admin' o 'user'
 *       401:
 *         description: El token de sesion es invalido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 401
 *               message: Auth token is invalid!
 *       403:
 *         description: No es miembro, no tiene rol owner/admin o no puede asignar ese rol
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               sin_membresia:
 *                 summary: No es miembro
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No eres miembro de este espacio de trabajo
 *               rol_insuficiente:
 *                 summary: No puede asignar el rol solicitado
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No tienes permisos suficientes para invitar un miembro con rol 'admin'
 *       404:
 *         description: No existe el workspace o el usuario a invitar
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               workspace_inexistente:
 *                 summary: Workspace inexistente
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: Workspace no encontrado
 *               usuario_inexistente:
 *                 summary: Usuario inexistente
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: El usuario no existe
 *       409:
 *         description: El usuario ya tiene una membresia en el workspace
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 409
 *               message: El usuario ya es miembro de este espacio de trabajo
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable503'
 */
member_router.post(
    '/invite',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    inviteWorkspaceMember
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/members/accept-invite/{invitation_token}:
 *   get:
 *     summary: Acepta una invitacion a un workspace (publico)
 *     description: |
 *       Valida el token de invitacion recibido por mail y marca la membresia
 *       como aceptada (`invitacion_aceptada: true`). No requiere autenticacion.
 *       El token vence a los 7 dias. Si la invitacion ya fue aceptada, responde
 *       200 de forma idempotente.
 *     tags: [Workspaces]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId del workspace en MongoDB
 *         example: 6aabb222190ff6061955c002
 *       - in: path
 *         name: invitation_token
 *         required: true
 *         schema:
 *           type: string
 *         description: JWT de invitacion enviado por mail
 *     responses:
 *       200:
 *         description: Invitacion aceptada (o ya aceptada previamente)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 status: { type: 'integer' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     member_accepted:
 *                       $ref: '#/components/schemas/Membership'
 *             example:
 *               ok: true
 *               message: Invitacion aceptada correctamente
 *               status: 200
 *               data:
 *                 member_accepted:
 *                   _id: 6aabb333190ff6061955c003
 *                   fk_id_usuario: 6aabff9a190ff6061955c889
 *                   fk_id_espacio_trabajo: 6aabb222190ff6061955c002
 *                   rol: user
 *                   fecha_creacion: '2026-09-17T14:56:26.249Z'
 *                   activo: true
 *                   invitacion_aceptada: true
 *       400:
 *         description: Token faltante, invalido, expirado o de otro workspace
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               token_invalido:
 *                 summary: Token invalido o expirado
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El token de invitacion es invalido o expiro
 *               token_otro_workspace:
 *                 summary: El token no corresponde al workspace del path
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El token no corresponde a este espacio de trabajo
 *       404:
 *         description: No existe una membresia asociada al token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 404
 *               message: Invitacion no encontrada
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable503'
 */
member_router.get(
    '/accept-invite/:invitation_token',
    acceptWorkspaceInvitation
)

member_router.post(
    '/',
    authMiddleware,
    workspaceMiddleware(['admin', 'owner']),
    createWorkspaceMember
)

export default member_router
