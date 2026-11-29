import ServerError from '../utils/error.util.js'

/*
Validador reutilizable para los bodies JSON. Las reglas de negocio mas
especificas permanecen en los services; este middleware rechaza requests
malformadas antes de que lleguen a los controllers.
*/
export function validateBody(rules) {
    return (request, response, next) => {
        for (const rule of rules) {
            const value = request.body?.[rule.name]

            if (rule.required && (value === undefined || value === null || value === '')) {
                return next(new ServerError(`${rule.name} es un campo requerido`, 400))
            }

            if (value === undefined || value === null || value === '') continue

            if (rule.type && typeof value !== rule.type) {
                return next(new ServerError(`${rule.name} debe ser de tipo ${rule.type}`, 400))
            }

            if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
                return next(new ServerError(`${rule.name} debe tener al menos ${rule.minLength} caracteres`, 400))
            }

            if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
                return next(new ServerError(`${rule.name} no puede superar los ${rule.maxLength} caracteres`, 400))
            }
        }

        next()
    }
}
