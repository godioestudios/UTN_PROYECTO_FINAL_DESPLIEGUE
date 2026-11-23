import mongoose from "mongoose"
import { CHANNEL_COLLECTION_NAME } from "./channel.model.js"
import { USER_COLLECTION_NAME } from "./user.model.js"

const channel_message_schema = new mongoose.Schema(
    {
        fk_id_canal: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: CHANNEL_COLLECTION_NAME
        },
        fk_id_usuario: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        contenido: {
            type: String,
            required: true,
            maxlength: 4000,
            trim: true
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        }
    }
)

export const CHANNEL_MESSAGE_COLLECTION_NAME = 'MensajeCanal'
const ChannelMessage = mongoose.model(CHANNEL_MESSAGE_COLLECTION_NAME, channel_message_schema)
export default ChannelMessage
