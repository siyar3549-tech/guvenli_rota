const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" } // Render üzerinde bağlantı hatalarını önlemek için
});

// --- MONGODB BAĞLANTISI ---
const dbURI = 'mongodb+srv://siyar3549:ŞİFRENİ_BURAYA_YAZ@cluster0.xwwxtlf.mongodb.net/guvenli_rota?retryWrites=true&w=majority';

mongoose.connect(dbURI, { family: 4 })
    .then(() => console.log("Bulut Veritabanına Bağlanıldı! 🚀"))
    .catch(err => console.error("Bağlantı Hatası:", err.message));

const IsaretSchema = new mongoose.Schema({
    lat: Number,
    lng: Number,
    not: String,
    yazar: String,
    tarih: { type: Date, default: Date.now }
});
const Isaret = mongoose.model('Isaret', IsaretSchema);

app.use(express.static(__dirname)); // Dosyaları sunmak için

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

io.on('connection', async (socket) => {
    console.log('Bir kullanıcı bağlandı:', socket.id);
    
    try {
        const veriler = await Isaret.find().sort({ tarih: -1 });
        socket.emit('eski_verileri_yukle', veriler);
    } catch (e) { console.log(e); }

    socket.on('konum_bildir', async (data) => {
        try {
            const yeni = new Isaret(data);
            await yeni.save();
            io.emit('harita_guncelle', data); // Tüm kullanıcılara gönder
        } catch (err) {
            console.log("Veri kaydedilemedi:", err);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Sistem ${PORT} portunda aktif.`);
});