const express = require('express');
const { dbConnection } = require('./database/config');
const cors = require('cors')
require('dotenv').config(); 

const todos = require('./routes/todos')
const auth = require('./routes/auth')


const app = express();

dbConnection()

app.use(cors())

app.use(express.json());

app.use('/api/todos', todos)
app.use('/api/auth', auth)


app.use('/{*splat}', (req, res) => {
    res.status(404).json({
        ok: false,
        msg: `No se encontró la ruta: ${req.originalUrl}`,
    });
});


app.listen(process.env.PORT, () => {
    console.log(`Servidor corriendo en el puerto: ${process.env.PORT}`)
});

module.exports = app;
