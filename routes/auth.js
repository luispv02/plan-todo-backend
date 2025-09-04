
const { Router } = require('express')
const { createUser, loginUser, revalidateToken } = require('../controllers/auth')
const { validateJwt } = require('../middleware/validateJwt')
const { validateFields } = require('../middleware/validateFields')
const { check } = require('express-validator');

const router = Router()



router.post(
    '/register', 
    [
        check('name', 'El nombre es obligatorio').not().isEmpty(),
        check('email', 'Correo no valido').isEmail(),
        check('password', 'La contraseña debe de ser minimo de 6 caracteres').isLength({min: 6}),
        validateFields
    ], 
    createUser
)
router.post(
    '/login', 
    [
        check('email', 'Correo no valido').isEmail(),
        check('password', 'La contraseña debe de ser minimo de 6 caracteres').isLength({min: 6}),
        validateFields
    ],
    loginUser)
router.post('/renew', validateJwt, revalidateToken)



module.exports = router