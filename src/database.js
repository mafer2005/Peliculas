//CONEXION A LA DB

const mongoose = require('mongoose');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongo:27017/moviesdb';

mongoose
    .connect(MONGO_URL)
    .then(() => console.log('Conexion exitosa a MONGODB'))
    .catch(err => console.log('Error de conexion a MONGODB:', err));

module.exports = mongoose;
