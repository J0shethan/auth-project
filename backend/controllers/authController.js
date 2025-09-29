
// backend/controllers/authController.js
const { registerSchema, loginSchema } = require('../validators/authValidators');


const generateToken = (user) => {
return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
};


exports.register = async (req, res) => {
try {
const { error } = registerSchema.validate(req.body);
if (error) return res.status(400).json({ message: error.details[0].message });


const { name, email, password } = req.body;


const existing = await User.findOne({ email });
if (existing) return res.status(400).json({ message: 'Email already registered' });


const user = new User({ name, email, password });
await user.save();


const token = generateToken(user);
res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
} catch (err) {
console.error(err);
// handle Mongo duplicate key error gracefully
if (err.code === 11000) return res.status(400).json({ message: 'Email already registered' });
res.status(500).json({ message: 'Server error' });
}
};


exports.login = async (req, res) => {
try {
const { error } = loginSchema.validate(req.body);
if (error) return res.status(400).json({ message: error.details[0].message });


const { email, password } = req.body;
const user = await User.findOne({ email });
if (!user) return res.status(400).json({ message: 'Invalid credentials' });


const isMatch = await user.comparePassword(password);
if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });


const token = generateToken(user);
res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


exports.profile = async (req, res) => {
try {
const user = await User.findById(req.user.id).select('-password');
if (!user) return res.status(404).json({ message: 'User not found' });
res.json(user);
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};