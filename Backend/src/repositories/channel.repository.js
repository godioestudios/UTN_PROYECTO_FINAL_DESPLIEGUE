import Channel from "../models/channel.model.js"

class ChannelRepository {
    async createChannel(name, description, workspace_id) {
        return await Channel.create({
            nombre: name,
            descripcion: description,
            fk_id_espacio_trabajo: workspace_id
        })
    }

    async deleteById(channel_id) {
        return await Channel.findByIdAndDelete(channel_id)
    }

    async updateById(channel_id, name, description) {
        return await Channel.findByIdAndUpdate(
            channel_id,
            {
                nombre: name,
                descripcion: description
            },
            { new: true, runValidators: true }
        )
    }

    async getAllChannelsByWorkpaceId(workspace_id) {
        return await Channel.find({ fk_id_espacio_trabajo: workspace_id }).sort({ fecha_creacion: 1 })
    }

    async getByIdAndWorkspace(channel_id, workspace_id) {
        return await Channel.findOne({
            _id: channel_id,
            fk_id_espacio_trabajo: workspace_id
        })
    }

    async deleteByIdAndWorkspace(channel_id, workspace_id) {
        return await Channel.findOneAndDelete({
            _id: channel_id,
            fk_id_espacio_trabajo: workspace_id
        })
    }

    async updateByIdAndWorkspace(channel_id, workspace_id, name, description) {
        const update_data = { nombre: name }
        if (description !== undefined) {
            update_data.descripcion = description
        }

        return await Channel.findOneAndUpdate(
            {
                _id: channel_id,
                fk_id_espacio_trabajo: workspace_id
            },
            update_data,
            { new: true, runValidators: true }
        )
    }

    async findByNameAndWorkspace(name, workspace_id) {
        return await Channel.findOne({
            nombre: name,
            fk_id_espacio_trabajo: workspace_id
        })
    }

    async deleteAllByWorkspaceId(workspace_id) {
        return await Channel.deleteMany({ fk_id_espacio_trabajo: workspace_id })
    }
}
const channel_repository = new ChannelRepository()
export default channel_repository