
const { Schema, model } = require('mongoose');

const TodoSchema = Schema(
    {
        task: {
            type: String,
            required: true,
        },
        completed: {
            type: Boolean,
            default: false
        },
        deleted: {
            type: Boolean,
            default: false
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required:true
        }
    },
    {timestamps: true}
)

TodoSchema.method('toJSON', function(){
    const { __v, _id, ...object } = this.toObject();
    object.id = _id;
    return object
})


module.exports = model('Todo', TodoSchema);