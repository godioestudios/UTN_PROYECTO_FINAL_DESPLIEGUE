import Member from "../models/member.model.js"

class MemberRepository {
    async create(userId, workspaceId, role, invitacion_aceptada = true) {
        return await Member.create({
            fk_id_usuario: userId,
            fk_id_espacio_trabajo: workspaceId,
            rol: role,
            activo: true,
            invitacion_aceptada: invitacion_aceptada
        })
    }

    async deleteById(memberId) {
        return await Member.findByIdAndDelete(memberId)
    }

    async getMembershipByIdAndWorkspace(memberId, workspaceId) {
        return await Member.findOne({
            _id: memberId,
            fk_id_espacio_trabajo: workspaceId
        })
    }

    async markInvitationAccepted(memberId) {
        return await Member.findByIdAndUpdate(
            memberId,
            { invitacion_aceptada: true },
            { new: true }
        )
    }

    //Acepta todas las invitaciones pendientes de un usuario (se usa al verificar el email)
    async acceptPendingInvitationsByUserId(userId) {
        return await Member.updateMany(
            {
                fk_id_usuario: userId,
                invitacion_aceptada: false,
                activo: true
            },
            { invitacion_aceptada: true }
        )
    }

    async updateRoleById(memberId, role) {
        const result = await Member.findByIdAndUpdate(memberId, { rol: role })
        console.log(result)
    }


    /* 
    formato: 
        {
            member_id,
            member_role,
            workspace_id,
            workspace_name
            workspace_fecha_creacion
        }

    */
    async getAllWorkspaceByUserId (user_id){
        //Traer todas las membresias de un usuario
        const result = await Member
        .find({ fk_id_usuario: user_id, activo: true, invitacion_aceptada: true })
        .select('rol fecha_creacion fk_id_espacio_trabajo')
        .populate(
            'fk_id_espacio_trabajo',
            'nombre fecha_creacion'
        )

        return result.flatMap(membership => {
            const workspace = membership.fk_id_espacio_trabajo

            if (!workspace) {
                console.warn(
                    '[MemberRepository] Membresia sin workspace asociado:',
                    membership._id
                )
                return []
            }

            return [{
                member_id: membership._id,
                member_rol: membership.rol,
                workspace_id: workspace._id,
                workspace_nombre: workspace.nombre,
                workspace_fecha_creacion: workspace.fecha_creacion
            }]
        })
    }

    /*
    formato:
        {
            member_id,
            member_nombre,
            member_rol
        }
    */
    //Traer todos miembros de un espacio de trabajo
    async getAllMembershipsByWorkspaceId(workspace_id){
        const result = await Member
        .find({ fk_id_espacio_trabajo: workspace_id, activo: true, invitacion_aceptada: true })
        .populate('fk_id_usuario', 'nombre')

        return result.flatMap(membership => {
            const user = membership.fk_id_usuario

            if (!user) {
                console.warn(
                    '[MemberRepository] Membresia sin usuario asociado:',
                    membership._id
                )
                return []
            }

            return [{
                member_id: membership._id,
                member_user_id: user._id,
                member_nombre: user.nombre,
                member_rol: membership.rol
            }]
        })
    }

    async getMembershipByUserAndWorkspace (user_id, workspace_id){
        return await Member.findOne({fk_id_usuario:user_id, fk_id_espacio_trabajo: workspace_id })
    }

    async getActiveMembershipByUserAndWorkspace(user_id, workspace_id) {
        return await Member.findOne({
            fk_id_usuario: user_id,
            fk_id_espacio_trabajo: workspace_id,
            activo: true,
            invitacion_aceptada: true
        })
    }


    //Borrar las membresias de un espacio de trabajo
    async deleteAllMembershipsByWorkspaceId(workspace_id){
        await Member.deleteMany({fk_id_espacio_trabajo: workspace_id})
    }
}
const member_repository = new MemberRepository()
export default member_repository
