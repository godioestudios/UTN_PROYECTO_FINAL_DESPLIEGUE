import React, { useEffect } from 'react'
import './Modal.css'

function Modal({ title, onClose, children }) {

  useEffect(
    () => {
      function handleKeyDown(event) {
        if (event.key === 'Escape') onClose()
      }
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    },
    [onClose]
  )

  return (
    <div className='modal-backdrop' onClick={onClose}>
      <div
        className='modal-card'
        role='dialog'
        aria-modal='true'
        aria-label={title}
        onClick={event => event.stopPropagation()}
      >
        <div className='modal-header'>
          <h2 className='modal-title'>{title}</h2>
          <button type='button' className='modal-close' onClick={onClose} aria-label='Cerrar'>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal
