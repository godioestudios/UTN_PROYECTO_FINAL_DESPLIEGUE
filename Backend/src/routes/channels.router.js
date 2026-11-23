import express from 'express'
import {
    getAllChanelsByWorkspaceId,
    createChannel,
    getChannelById,
    updateChannelById,
    deleteChannelById
} from '../controllers/channel.controller.js'
import {
    getChannelMessages,
    createChannelMessage
} from '../controllers/channelMessage.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'
import channelMiddleware from '../middlewares/channel.middleware.js'
import { validateBody } from '../middlewares/validation.middleware.js'

const channel_router = express.Router({ mergeParams: true })

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels:
 *   get:
 *     summary: Lista los canales del workspace
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lista de canales
 *       403:
 *         description: El usuario no pertenece al workspace
 *       404:
 *         description: Workspace no encontrado
 */
channel_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    getAllChanelsByWorkspaceId
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels:
 *   post:
 *     summary: Crea un canal en el workspace
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, maxLength: 80 }
 *               description: { type: string, maxLength: 1000 }
 *     responses:
 *       201:
 *         description: Canal creado
 *       400:
 *         description: Datos invalidos
 *       409:
 *         description: Ya existe un canal con ese nombre
 */
channel_router.post(
    '/',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    validateBody([
        { name: 'name', required: true, type: 'string', maxLength: 80 },
        { name: 'description', type: 'string', maxLength: 1000 }
    ]),
    createChannel
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}:
 *   get:
 *     summary: Obtiene un canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Canal obtenido correctamente }
 *       404: { description: Workspace o canal no encontrado }
 */
channel_router.get(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware([]),
    channelMiddleware(),
    getChannelById
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}:
 *   put:
 *     summary: Actualiza un canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description]
 *             properties:
 *               name: { type: string, maxLength: 80 }
 *               description: { type: string, maxLength: 1000 }
 *     responses:
 *       200: { description: Canal actualizado correctamente }
 *       400: { description: Datos invalidos }
 *       404: { description: Canal no encontrado }
 *       409: { description: Nombre duplicado }
 */
channel_router.put(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    channelMiddleware(),
    validateBody([
        { name: 'name', required: true, type: 'string', maxLength: 80 },
        { name: 'description', type: 'string', maxLength: 1000 }
    ]),
    updateChannelById
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}:
 *   delete:
 *     summary: Elimina un canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Canal eliminado correctamente }
 *       404: { description: Canal no encontrado }
 */
channel_router.delete(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    channelMiddleware(),
    deleteChannelById
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}/messages:
 *   get:
 *     summary: Lista los mensajes del canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Mensajes del canal ordenados por fecha
 *       403:
 *         description: El usuario no pertenece al workspace
 *       404:
 *         description: Workspace o canal no encontrado
 */
channel_router.get(
    '/:channel_id/messages',
    authMiddleware,
    workspaceMiddleware([]),
    channelMiddleware(),
    getChannelMessages
)

/**
 * @openapi
 * /api/workspaces/{workspace_id}/channels/{channel_id}/messages:
 *   post:
 *     summary: Envia un mensaje al canal
 *     tags: [Channels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: channel_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [contenido]
 *             properties:
 *               contenido: { type: string, maxLength: 4000 }
 *     responses:
 *       201:
 *         description: Mensaje enviado
 *       400:
 *         description: Contenido vacio o demasiado largo
 *       403:
 *         description: El usuario no pertenece al workspace
 *       404:
 *         description: Workspace o canal no encontrado
 */
channel_router.post(
    '/:channel_id/messages',
    authMiddleware,
    workspaceMiddleware([]),
    channelMiddleware(),
    createChannelMessage
)

export default channel_router
