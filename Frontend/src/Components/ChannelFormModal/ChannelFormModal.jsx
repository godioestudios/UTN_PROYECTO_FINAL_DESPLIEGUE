import React, { useEffect } from 'react'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { createChannel, updateChannel } from '../../services/channelService'
import Modal from '../Modal/Modal'
import TextField from '../Form/TextField'
import TextArea from '../Form/TextArea'
import FormButton from '../Form/FormButton'
import Alert from '../Alert/Alert'

const NAME_MAX_LENGTH = 80
const DESCRIPTION_MAX_LENGTH = 1000

function ChannelFormModal({ workspace_id, channel, onClose, onSaved }) {

  const is_edit = Boolean(channel)

  const { formState, handleChangeInput } = useForm(
    {
      name: channel?.nombre || '',
      description: channel?.descripcion || ''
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
      () => is_edit
        ? updateChannel(workspace_id, channel._id, formState.name, formState.description)
        : createChannel(workspace_id, formState.name, formState.description)
    )
  }

  return (
    <Modal title={is_edit ? 'Editar canal' : 'Crear canal'} onClose={onClose}>
      <form className='form-stack' onSubmit={handleSubmit}>
        <TextField
          name='name'
          label='Nombre:'
          type='text'
          value={formState.name}
          onChange={handleChangeInput}
          maxLength={NAME_MAX_LENGTH}
          autoComplete='off'
          required
        />
        <TextArea
          name='description'
          label='Descripción:'
          value={formState.description}
          onChange={handleChangeInput}
          maxLength={DESCRIPTION_MAX_LENGTH}
          rows={3}
          required
        />
        {error && !loading && <Alert type='error'>{error}</Alert>}
        <FormButton loading={loading} loadingText={is_edit ? 'Guardando…' : 'Creando…'}>
          {is_edit ? 'Guardar cambios' : 'Crear canal'}
        </FormButton>
      </form>
    </Modal>
  )
}

export default ChannelFormModal
