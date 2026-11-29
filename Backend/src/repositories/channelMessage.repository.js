import ChannelMessage from "../models/channelMessage.model.js"

function formatMessage(message) {
    return {
        message_id: message._id,
        message_contenido: message.contenido,
        message_fecha_creacion: message.fecha_creacion,
        message_autor_id: message.fk_id_usuario?._id,
        message_autor_nombre: message.fk_id_usuario?.nombre || 'Usuario eliminado'
    }
}

class ChannelMessageRepository {
    async createMessage(contenido, channel_id, user_id) {
        const message = await ChannelMessage.create({
            contenido,
            fk_id_canal: channel_id,
            fk_id_usuario: user_id
        })

        await message.populate('fk_id_usuario', 'nombre')

        return formatMessage(message)
    }

    async getAllMessagesByChannelId(channel_id) {
        const result = await ChannelMessage
            .find({ fk_id_canal: channel_id })
            .sort({ fecha_creacion: 1 })
            .populate('fk_id_usuario', 'nombre')

        return result.map(formatMessage)
    }

    async deleteAllByChannelId(channel_id) {
        return await ChannelMessage.deleteMany({ fk_id_canal: channel_id })
    }

    async deleteAllByChannelIds(channel_ids) {
        if (!channel_ids || channel_ids.length === 0) return
        return await ChannelMessage.deleteMany({ fk_id_canal: { $in: channel_ids } })
    }
}

const channel_message_repository = new ChannelMessageRepository()
export default channel_message_repository
