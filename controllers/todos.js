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
            data: {
                todos: allTodos
            }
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
        if(!dataValid){
            return res.status(400).json({
                ok: false,
                msg: "Campos a editar invalidos"
            });
        }
        
        const todoUpdated = await Todo.findOneAndUpdate( {_id: todoId, user: uid}, newData, { new: true } )
        if (!todoUpdated) {
            return res.status(404).json({
                ok: false,
                msg: "No se encontró el todo o no tiene permisos para editar"
            });
        }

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

const softDeleteAllTodos = async(req, res) => {
    try {
        const { uid } = req;

        const todosToSoftDelete = await Todo.find({ user: uid, deleted: false });
        if (!todosToSoftDelete.length) {
            return res.status(404).json({
                ok: false,
                msg: "No se encontrarón TODOs para marcar como eliminados"
            });
        }

        await Todo.updateMany({ user: uid, deleted: false },{ deleted: true });

        const updatedTodos = todosToSoftDelete.map(todo => {
            const { _id, __v, ...rest } = todo.toObject();
            return {
                id: _id,
                ...rest,
                deleted: true,
            }
        });
        return res.json({
            ok: true,
            msg: 'Todos marcado como eliminados',
            data: {
                todos: updatedTodos 
            }
        })
    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Error al eliminar todos'
        })
    }
}

const hardDeleteAllTodos = async(req, res) => {

    try {

        const { uid } = req;

        const todosToDeleted = await Todo.find({user: uid, deleted: true})
        
        if(!todosToDeleted.length){
            return res.status(404).json({
                ok: false,
                msg: "No se encontrarón TODOs para eliminar"
            })
        }

        await Todo.deleteMany({user: uid, deleted: true })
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


module.exports = {
    createTodo,
    getAllTodos,
    updatedTodo,
    softDeleteAllTodos,
    hardDeleteAllTodos,
    hardDeleteTodoById
}