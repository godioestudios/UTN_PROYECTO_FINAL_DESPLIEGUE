import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useWorkspaceContext } from '../../Contexts/WorkspaceContext'
import { useMemberContext } from '../../Contexts/MemberContext'
import { useChannelContext } from '../../Contexts/ChannelContext'
import { getCurrentUser, logout } from '../../services/authService'
import { deleteChannel } from '../../services/channelService'
import { removeWorkspaceMember } from '../../services/memberService'
import { deleteWorkspace } from '../../services/workspaceService'
import { getMemberColor, getInitial } from '../../utils/avatarColor'
import Alert from '../../Components/Alert/Alert'
import ChannelFormModal from '../../Components/ChannelFormModal/ChannelFormModal'
import MemberInviteModal from '../../Components/MemberInviteModal/MemberInviteModal'
import ChannelMessages from '../../Components/ChannelMessages/ChannelMessages'
import WorkspaceFormModal from '../../Components/WorkspaceFormModal/WorkspaceFormModal'
import './WorkspaceScreen.css'

/*
Pantalla del workspace /workspace/:workspace_id estilo Slack.
Los datos vienen de tres contextos cargados a nivel de ruta:
WorkspaceContext, MemberContext y ChannelContext.
*/

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function WorkspaceScreen() {

  const navigate = useNavigate()

  const [channel_modal, setChannelModal] = useState(null)
  const [member_modal_open, setMemberModalOpen] = useState(false)
  const [workspace_modal_open, setWorkspaceModalOpen] = useState(false)
  const [action_error, setActionError] = useState(null)
  const [refresh_counter, setRefreshCounter] = useState(0)

  const {
    workspace_id,
    workspace_loading,
    workspace_response,
    workspace_error,
    reloadWorkspace
  } = useWorkspaceContext()

  const {
    members_loading,
    members_response,
    members_error,
    reloadMembers
  } = useMemberContext()

  const {
    channel_id,
    channels,
    selected_channel,
    channels_loading,
    channels_error,
    reloadChannels
  } = useChannelContext()

  const workspace = workspace_response?.data?.workspace_selected
  const members = members_response?.data?.members || []

  const current_user = getCurrentUser()
  const current_membership = members.find(
    member => String(member.member_user_id) === String(current_user?.id)
  )
  const can_manage = current_membership
    ? ['owner', 'admin'].includes(current_membership.member_rol)
    : false
  const can_assign_admin = current_membership?.member_rol === 'owner'
  const can_delete_workspace = current_membership?.member_rol === 'owner'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  async function handleDeleteChannel() {
    if (!selected_channel) return
    if (!window.confirm(`¿Eliminar el canal #${selected_channel.nombre}?`)) return

    try {
      setActionError(null)
      await deleteChannel(workspace_id, selected_channel._id)
      reloadChannels()
      navigate(`/workspace/${workspace_id}`)
    }
    catch (error) {
      setActionError(error.message)
    }
  }

  async function handleRemoveMember(member) {
    if (!window.confirm(`¿Eliminar a ${member.member_nombre} del espacio de trabajo?`)) return

    try {
      setActionError(null)
      await removeWorkspaceMember(workspace_id, member.member_id)
      reloadMembers()
    }
    catch (error) {
      setActionError(error.message)
    }
  }

  async function handleDeleteWorkspace() {
    if (!window.confirm(`¿Eliminar el espacio de trabajo ${workspace.nombre}? Esta acción no se puede deshacer.`)) return

    try {
      setActionError(null)
      await deleteWorkspace(workspace_id)
      navigate('/home')
    }
    catch (error) {
      setActionError(error.message)
    }
  }

  if (workspace_loading) {
    return <div className='workspace-state'>Cargando espacio de trabajo…</div>
  }

  if (workspace_error) {
    return (
      <div className='workspace-state'>
        <Alert type='error'>{workspace_error}</Alert>
      </div>
    )
  }

  if (!workspace) {
    return (
      <div className='workspace-state'>
        <Alert type='error'>No se pudo cargar el espacio de trabajo</Alert>
      </div>
    )
  }

  return (
    <div className='workspace-screen'>
      <aside className='workspace-sidebar'>
        <header className='workspace-sidebar__header'>
          <div className='workspace-sidebar__avatar'>{getInitial(workspace.nombre)}</div>
          <div className='workspace-sidebar__identity'>
            <span className='workspace-sidebar__name'>{workspace.nombre}</span>
            <span className='workspace-sidebar__subtitle'>Espacio de trabajo</span>
          </div>
        </header>

        <div className='workspace-sidebar__body'>
          <section className='workspace-sidebar__section'>
            <h2 className='workspace-sidebar__title'>
              <span>
                Canales
                <span className='workspace-sidebar__count'>{channels.length}</span>
              </span>
              {can_manage && (
                <button
                  type='button'
                  className='workspace-sidebar__add'
                  onClick={() => setChannelModal({ channel: null })}
                  aria-label='Crear canal'
                >
                  +
                </button>
              )}
            </h2>

            {channels_loading && <span className='workspace-sidebar__hint'>Cargando…</span>}
            {!channels_loading && channels_error && (
              <span className='workspace-sidebar__hint workspace-sidebar__hint--error'>{channels_error}</span>
            )}
            {!channels_loading && !channels_error && channels.length === 0 && (
              <span className='workspace-sidebar__hint'>Aún no hay canales</span>
            )}

            <ul className='workspace-sidebar__list'>
              {channels.map(channel => (
                <li key={channel._id}>
                  <Link
                    className={'workspace-sidebar__item' + (channel._id === channel_id ? ' is-active' : '')}
                    to={`/workspace/${workspace_id}/${channel._id}`}
                  >
                    <span className='workspace-sidebar__hash'>#</span>
                    <span className='workspace-sidebar__item-name'>{channel.nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className='workspace-sidebar__section'>
            <h2 className='workspace-sidebar__title'>
              <span>
                Miembros
                <span className='workspace-sidebar__count'>{members.length}</span>
              </span>
              {can_manage && (
                <button
                  type='button'
                  className='workspace-sidebar__add'
                  onClick={() => setMemberModalOpen(true)}
                  aria-label='Invitar miembro'
                >
                  +
                </button>
              )}
            </h2>

            {members_loading && <span className='workspace-sidebar__hint'>Cargando…</span>}
            {!members_loading && members_error && (
              <span className='workspace-sidebar__hint workspace-sidebar__hint--error'>{members_error}</span>
            )}

            <ul className='workspace-sidebar__list'>
              {members.map(member => (
                <li key={member.member_id} className='workspace-member'>
                  <span
                    className='workspace-member__initial'
                    style={{ backgroundColor: getMemberColor(member.member_nombre) }}
                  >
                    {getInitial(member.member_nombre)}
                  </span>
                  <span className='workspace-member__name'>{member.member_nombre}</span>
                  <span className='workspace-member__role'>{member.member_rol}</span>
                  {can_manage
                    && member.member_rol !== 'owner'
                    && !(current_membership?.member_rol === 'admin' && member.member_rol === 'admin')
                    && (
                    <button
                      type='button'
                      className='workspace-member__remove'
                      onClick={() => handleRemoveMember(member)}
                      aria-label={`Eliminar a ${member.member_nombre}`}
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className='workspace-sidebar__footer'>
          <Link to='/home'>Volver al inicio</Link>
          <button type='button' className='workspace-sidebar__logout' onClick={handleLogout}>
            Cerrar sesión
          </button>
        </footer>
      </aside>

      <main className='workspace-main'>
        <header className='workspace-main__header'>
          <div className='workspace-main__heading'>
            <h1 className='workspace-main__title'>
              {selected_channel ? `# ${selected_channel.nombre}` : workspace.nombre}
            </h1>
            <p className='workspace-main__subtitle'>
              {selected_channel
                ? (selected_channel.descripcion || 'Este canal todavía no tiene descripción.')
                : (workspace.description || 'Este espacio de trabajo todavía no tiene descripción.')}
            </p>
          </div>

          {selected_channel && (
            <div className='workspace-main__actions'>
              <button
                type='button'
                className='workspace-main__action'
                onClick={() => setRefreshCounter(n => n + 1)}
              >
                Actualizar
              </button>
              {can_manage && (
                <>
                  <button
                    type='button'
                    className='workspace-main__action'
                    onClick={() => setChannelModal({ channel: selected_channel })}
                  >
                    Editar
                  </button>
                  <button
                    type='button'
                    className='workspace-main__action workspace-main__action--danger'
                    onClick={handleDeleteChannel}
                  >
                    Eliminar
                  </button>
                </>
              )}
            </div>
          )}
          {!selected_channel && can_manage && (
            <div className='workspace-main__actions'>
              <button
                type='button'
                className='workspace-main__action'
                onClick={() => setWorkspaceModalOpen(true)}
              >
                Editar espacio
              </button>
              {can_delete_workspace && (
                <button
                  type='button'
                  className='workspace-main__action workspace-main__action--danger'
                  onClick={handleDeleteWorkspace}
                >
                  Eliminar espacio
                </button>
              )}
            </div>
          )}
        </header>

        {action_error && (
          <div className='workspace-main__alert'>
            <Alert type='error'>{action_error}</Alert>
          </div>
        )}

        {selected_channel ? (
          <ChannelMessages
            workspace_id={workspace_id}
            channel={selected_channel}
            refresh_counter={refresh_counter}
          />
        ) : (
          <div className='workspace-main__body'>
            <div className='workspace-welcome'>
              <div className='workspace-welcome__avatar'>{getInitial(workspace.nombre)}</div>
              <h2>Bienvenido a {workspace.nombre}</h2>
              <p>{workspace.description || 'Este espacio de trabajo todavía no tiene descripción.'}</p>
              <p className='workspace-welcome__meta'>
                Creado el {formatDate(workspace.fecha_creacion)} ·{' '}
                {members.length === 1 ? '1 miembro' : `${members.length} miembros`} ·{' '}
                {channels.length === 1 ? '1 canal' : `${channels.length} canales`}
              </p>
              <p className='workspace-welcome__hint'>Elegí un canal de la izquierda para empezar a chatear.</p>
            </div>
          </div>
        )}
      </main>

      {channel_modal && (
        <ChannelFormModal
          workspace_id={workspace_id}
          channel={channel_modal.channel}
          onClose={() => setChannelModal(null)}
          onSaved={reloadChannels}
        />
      )}

      {member_modal_open && (
        <MemberInviteModal
          workspace_id={workspace_id}
          can_assign_admin={can_assign_admin}
          onClose={() => setMemberModalOpen(false)}
          onSaved={reloadMembers}
        />
      )}

      {workspace_modal_open && (
        <WorkspaceFormModal
          workspace={workspace}
          onClose={() => setWorkspaceModalOpen(false)}
          onSaved={reloadWorkspace}
        />
      )}
    </div>
  )
}

export default WorkspaceScreen
