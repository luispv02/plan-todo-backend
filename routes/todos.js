
const { Router } = require('express')
const { getAllTodos, hardDeleteAllTodos, createTodo, updatedTodo, hardDeleteTodoById } = require('../controllers/todos')
const { validateJwt } = require('../middleware/validateJwt')
const { validateFields } = require('../middleware/validateFields')
const { check } = require('express-validator')
const router = Router()

router.use(validateJwt)

router.get('/',  getAllTodos)
router.post(
    '/', 
    [
        check('task', 'La tarea es obligatoria').not().isEmpty(),
        check('completed', 'completed no valido').isBoolean(),
        check('deleted', 'deleted no valido').isBoolean(),
        validateFields
    ],

    createTodo
)
router.patch(
    '/:id', 
    [
        check('task').optional().not().isEmpty(),
        check('completed').optional().isBoolean(),
        check('deleted').optional().isBoolean(),
        validateFields
    ],
    updatedTodo
)
router.delete('/:id', hardDeleteTodoById)
router.delete('/', hardDeleteAllTodos)



module.exports = router