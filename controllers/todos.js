const Todo = require("../models/Todo");


const createTodo = async(req, res) => {
    const todo = new Todo(req.body)

    try {
        todo.user = req.uid
        const todoCreated = await todo.save()

        return res.json({
            ok: true,
            msg: 'Todo creado',
            data: {
                todo: todoCreated
            }
        })
        
    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: "Error al crear todo"
        })
    }

}

const getAllTodos = async(req, res) => {

    try {
        const { uid } = req;
        const allTodos = await Todo.find({user: uid})
        
        return res.json({
            ok: true,
            todos: allTodos
        })

    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Error al obtener todos'
        })
    }
}

const updatedTodo = async(req, res) => {

    try {
        const todoId = req.params.id;
        const uid = req.uid;
        const newData = req.body;

        const dataToEdit = ["task", "completed", "deleted"]
        const updatesArr = Object.keys(newData);

        const dataValid = updatesArr.every(update => dataToEdit.includes(update));

        const todo = await Todo.findById(todoId);
        if (!todo) {
            return res.status(404).json({
                ok: false,
                msg: "No se encontró el todo"
            });
        }
        if(!dataValid){
            return res.status(400).json({
                ok: false,
                msg: "Campos a editar invalidos"
            });
        }

        if (todo.user.toString() !== uid) {
            return res.status(401).json({
                ok: false,
                msg: "No tienes permisos para actualizar este TODO"
            });
        }

        const todoUpdated = await Todo.findByIdAndUpdate(todoId, newData, { new: true })

        res.json({
            ok: true,
            msg: 'Todo actualizado',
            data: {
                todo: todoUpdated
            }
        })

    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: "Error al actualizar todo"
        })
    }
}

const hardDeleteTodoById = async(req, res) => {

    try {

        const todoId = req.params.id;
        const todo = await Todo.findById(todoId);
        const uid = req.uid;

        if(!todo){
            return res.status(404).json({
                ok: false,
                msg: "No se encontró el todo"
            })
        }

        if (todo.user.toString() !== uid) {
            return res.status(403).json({
                ok: false,
                msg: "No tienes permisos para eliminar este TODO"
            });
        }

        const todoDeleted = await Todo.findByIdAndDelete(todoId)
        

        return res.json({
            ok: true,
            msg: 'Todo eliminado',
            data: {
                todo: todoDeleted
            },
        })
    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Error al eliminar todo'
        })
    }

}

const hardDeleteAllTodos = async(req, res) => {

    try {
        const { uid } = req;

        const todosToDeleted = await Todo.find({user: uid})
        if(!todosToDeleted.length){
            return res.status(404).json({
                ok: false,
                msg: "No se encontrarón todos"
            })
        }

        await Todo.deleteMany({user: uid })
        return res.json({
            ok: true,
            msg: 'Todos eliminados',
            data: {
                todos: todosToDeleted
            },
        })

    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Error al eliminar todos'
        })
    }
}


module.exports = {
    createTodo,
    getAllTodos,
    updatedTodo,
    hardDeleteTodoById,
    hardDeleteAllTodos
}