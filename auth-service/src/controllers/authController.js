const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hash');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await hashPassword(password);
    user = new User({ name, email, password: hashedPassword });
    await user.save();

    res.status(201).json({ status : "Success", message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ status : "Failed",message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ status : "Success",messgae :"Logged in successfully", token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
