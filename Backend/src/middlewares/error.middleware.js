
//Middleware de errores (Oficina de errores)
//Si bien llamamos a next en este caso NO nos interesa usarlo PORQUE no hay oficina sig a la de errores

//Conclusion simple: Con este middleware de errores centralizas cualquier error de tu API, todos los errores terminaran aqui y se manejaran desde aqui
function errorHandlerMiddleware(error, request, response, next) {

    //Si la respuesta ya se envio, delegamos al handler por defecto de Express
    if (response.headersSent) {
        return next(error)
    }

    //Error esperable del sistema
    if (error.status) {
        return response.status(error.status).send(
            {
                ok: false,
                status: error.status,
                message: error.message
            }
        )
    }

    //Indice unico de MongoDB (por ejemplo, email duplicado)
    if (error.code === 11000) {
        return response.status(409).send(
            {
                ok: false,
                status: 409,
                message: 'El recurso ya existe'
            }
        )
    }

    //Error de validacion de Mongoose
    if (error.name === 'ValidationError') {
        const message = Object.values(error.errors || {})
            .map(field_error => field_error.message)
            .join(', ')

        return response.status(400).send(
            {
                ok: false,
                status: 400,
                message: message || 'Datos invalidos'
            }
        )
    }

    //Error de casteo de Mongoose (ObjectId invalido, por ejemplo)
    if (error.name === 'CastError') {
        return response.status(400).send(
            {
                ok: false,
                status: 400,
                message: 'Identificador invalido'
            }
        )
    }

    //Es un error inesperado
    console.log('[Middleware de Error]:', error)
    //Error generico
    return response.status(500).send(
        {
            ok: false,
            status: 500,
            message: 'Internal server error'
        }
    )
}

export default errorHandlerMiddleware