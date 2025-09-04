const User = require("../models/User");
const bcrypt = require('bcrypt');
const { generateToken } = require("../helpers/jwt");

const createUser = async(req, res) => {

    try {
        
        const { email, password } = req.body;
        let user = await User.findOne({email})

        if(user){
            return res.status(400).json({
                ok: false,
                msg: 'Ya existe un usuario con ese correo'
            })
        }

        user = new User(req.body);

        // Encrypt password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        user.password = hash;

        await user.save();

        // Generate token
        const token = await generateToken(user.id, user.name)

        res.json({
            ok: true,
            uid: user.id,
            name: user.name,
            email: user.email,
            token
        })

    } catch (error) {
        res.status(500).json({ 
            ok: false,
            msg: "Error al crear usuario"
         });
    }

}

const loginUser = async(req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({
                ok: false,
                msg: 'Usuario no registrado'
            })
        }

        const validPassword = await bcrypt.compare(password, user.password )
        if(!validPassword){
            return res.status(400).json({
                ok: false,
                msg: 'Contraseña incorrecta'
            })
        }

        const token = await generateToken( user.id, user.name );

        res.json({
            ok: true,
            uid: user.id,
            name: user.name,
            token
        })
    } catch (error) {
        res.status(500).json({ 
            ok: false,
            msg: "Error al iniciar sesión"
         });
    }
}

const revalidateToken = async(req, res) => {
    const {uid, name} = req;
    const token = await generateToken(uid, name);
    res.json({
        ok: true,
        uid,
        name,
        token
    })
}

module.exports = {
    createUser,
    loginUser,
    revalidateToken
}