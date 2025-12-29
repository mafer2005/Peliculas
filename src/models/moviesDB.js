const mongoose = require('../database');
const bcrypt = require('bcrypt');


const usuarioSchema = new mongoose.Schema({
    Nombre: String,
    Apellidos: String,
    Edad: Number,
    Celular: String,
    Correo: String,
    Password: String,

    resetToken: String,
    resetTokenExpira: Date
}, { timestamps: true });

//hacer la contraseña hash antes de guadar
usuarioSchema.pre('save',async function(){
    //si el password no fue modificado,no vuelvas a hasherlo
    if (!this.isModified('Password')) return ;

    
        const salt = await bcrypt.genSalt(10);
        this.Password= await bcrypt.hash(this.Password,salt);
})

//comprar password en login
usuarioSchema.methods.comparePassword=function(passwordPlano){
    return bcrypt.compare(passwordPlano,this.Password);
};


const movieSchema = new mongoose.Schema({
    movieIdTMDB: Number,
    titulo: String,
    poster: String,
    precio: Number
}, { timestamps: true });

const ventaSchema = new mongoose.Schema({
    idUsuario: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Usuario', 
        required: true 
    },
    FechaCompra: Date,
    Total: Number,
    NombreTitular: String,
    NumeroTarjeta: String,
    FechaExpiracion: String,
    CVV: String,
    estado:String,
}, { timestamps: true });


const detalleVentaSchema = new mongoose.Schema({
    idVenta: { type: mongoose.Schema.Types.ObjectId, ref: "Venta" ,default:null},
    movieIdTMDB: Number,
    titulo: String,
    poster: String,
    Cantidad: Number,
    PrecioUnitario: Number,
    idUsuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
}, { timestamps: true });



const FormularioShema=new mongoose.Schema({
    idUsuario:{type:mongoose.Schema.Types.ObjectId,ref:"Usuario"},
    Comentario:String,
},{timestamps: true});

const Usuario = mongoose.model('Usuario', usuarioSchema);
const Movie = mongoose.model('Movie', movieSchema);
const Venta = mongoose.model('Venta', ventaSchema);
const DetalleVenta = mongoose.model('DetalleVenta', detalleVentaSchema);
const Formulario=mongoose.model('Formulario',FormularioShema)

module.exports = { Usuario, Movie, Venta, DetalleVenta,Formulario };
