const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');


const userSchema = new mongoose.Schema({
name: { type: String, required: [true, 'Name is required'] },
email: {
type: String,
required: [true, 'Email is required'],
unique: true,
lowercase: true,
validate: [validator.isEmail, 'Invalid email']
},
password: { type: String, required: [true, 'Password is required'], minlength: 6 }
}, { timestamps: true });

// Hash password before saving (only if changed)
userSchema.pre('save', async function (next) {
if (!this.isModified('password')) return next();
const salt = await bcrypt.genSalt(10);
this.password = await bcrypt.hash(this.password, salt);
next();
});


// Instance method to compare password
userSchema.methods.comparePassword = function (candidate) {
return bcrypt.compare(candidate, this.password);
};


module.exports = mongoose.model('User', userSchema);