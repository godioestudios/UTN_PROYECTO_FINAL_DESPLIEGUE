import React, { useEffect } from 'react'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { updateWorkspace } from '../../services/workspaceService'
import Modal from '../Modal/Modal'
import TextField from '../Form/TextField'
import TextArea from '../Form/TextArea'
import FormButton from '../Form/FormButton'
import Alert from '../Alert/Alert'

const NAME_MAX_LENGTH = 30
const DESCRIPTION_MAX_LENGTH = 200

function WorkspaceFormModal({ workspace, onClose, onSaved }) {
  const { formState, handleChangeInput } = useForm({
    name: workspace.nombre || '',
    description: workspace.description || ''
  })
  const { loading, response, error, sendRequest } = useRequest()

  useEffect(() => {
    if (response) {
      onSaved()
      onClose()
    }
  }, [response])

  function handleSubmit(event) {
    event.preventDefault()
    sendRequest(() => updateWorkspace(workspace._id, formState.name, formState.description))
  }

  return (
    <Modal title='Editar espacio de trabajo' onClose={onClose}>
      <form className='form-stack' onSubmit={handleSubmit}>
        <TextField
          name='name'
          label='Nombre:'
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
          rows={4}
          required
        />
        {error && !loading && <Alert type='error'>{error}</Alert>}
        <FormButton loading={loading} loadingText='Guardando…'>Guardar cambios</FormButton>
      </form>
    </Modal>
  )
}

export default WorkspaceFormModal
