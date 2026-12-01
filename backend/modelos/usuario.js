import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema(
    {
        dniusu: {type: String, required: true},
        mailusu: {type: String, required: true},
        passusu: {type: String, required: true, default: ''},
        rol: {
            type: String,
            enum: ['admin', 'doctor', 'paciente'],
            required: true,
            default: 'paciente'
        }
    },
    {
        collection: 'usuarios'
    }
);

export default mongoose.model('Usuario', usuarioSchema);