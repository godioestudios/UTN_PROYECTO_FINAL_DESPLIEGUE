import React, { useEffect } from 'react'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { inviteWorkspaceMember } from '../../services/memberService'
import Modal from '../Modal/Modal'
import TextField from '../Form/TextField'
import FormButton from '../Form/FormButton'
import Alert from '../Alert/Alert'

function MemberInviteModal({ workspace_id, can_assign_admin, onClose, onSaved }) {

  const { formState, handleChangeInput } = useForm(
    {
      email: '',
      rol: 'user'
    }
  )

  const { loading, response, error, sendRequest } = useRequest()

  useEffect(
    () => {
      if (response) {
        onSaved()
        onClose()
      }
    },
    [response]
  )

  function handleSubmit(event) {
    event.preventDefault()
    sendRequest(
      () => inviteWorkspaceMember(workspace_id, formState.email, formState.rol)
    )
  }

  return (
    <Modal title='Invitar miembro' onClose={onClose}>
      <form className='form-stack' onSubmit={handleSubmit}>
        <TextField
          name='email'
          label='Email:'
          type='email'
          value={formState.email}
          onChange={handleChangeInput}
          autoComplete='email'
          required
        />
        <div className='form-field'>
          <label className='form-field__label' htmlFor='rol'>Rol:</label>
          <select
            className='modal-select'
            id='rol'
            name='rol'
            value={formState.rol}
            onChange={handleChangeInput}
          >
            <option value='user'>Usuario</option>
            {can_assign_admin && <option value='admin'>Administrador</option>}
          </select>
        </div>
        {error && !loading && <Alert type='error'>{error}</Alert>}
        <FormButton loading={loading} loadingText='Invitando…'>Enviar invitación</FormButton>
      </form>
    </Modal>
  )
}

export default MemberInviteModal
