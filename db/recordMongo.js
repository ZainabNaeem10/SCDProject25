
const mongoose = require('./mongo');

const recordSchema = new mongoose.Schema({
    id: Number,
    name: String,
    value: String,
    created: String,
    modified: String
}, { versionKey: false });

module.exports = mongoose.model('Record', recordSchema);

